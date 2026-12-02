import mongoose, { ClientSession, HydratedDocument, Types } from "mongoose";
import { BorrowModel, IBorrow } from "../models/Borrow.model";
import { IUser, userModel } from "../models/users.model";
import { IBookCopy, BookCopyModel } from "../models/bookCopies.model";
import { StudentRegistry } from "../models/studentRegistry.model";
import { StaffRegistry } from "../models/staffRegistry.model";
import { AppError } from "../utils/AppError";
import { BookModel } from "../models/books.model";
import { createFine, overdueFine } from "./fine.service";
import { BorrowQuery, BorrowFilter, PopulatedBorrow } from "../types/borrow.types";
import { PopulatedBookCopy } from "../types/bookCopy.types";
import { BorrowedBookCard, LibrarianBorrowCard } from "../types/Dashboard.types";

export async function issueBook(
    userId: string,
    copyId: string,
    issuedBy: Types.ObjectId,
    session?: ClientSession
): Promise<HydratedDocument<IBorrow>> {
    const ownSession = !session;

    if (!session) {
        session = await mongoose.startSession();
        session.startTransaction();
    }

    try {
        await validateUserId(userId, session);
        await validateCopyId(copyId, session);

        const issueDate = new Date();
        const dueDate = calculateDueDate(issueDate);

        const [borrowRecord] = await BorrowModel.create(
            [
                {
                    userId,
                    copyId,
                    issuedBy,
                    issueDate,
                    dueDate,
                    status: "issued",
                },
            ],
            {
                session,
            }
        );

        await updateBookDetails(copyId, "borrowed", session);

        if (ownSession) {
            await session.commitTransaction();
        }

        return borrowRecord;
    } catch (error) {
        if (ownSession) {
            await session.abortTransaction();
        }

        throw error;
    } finally {
        if (ownSession) {
            await session.endSession();
        }
    }
}

export async function updateBookDetails(
    copyId: string,
    status: "borrowed" | "available" | "lost",
    session?: ClientSession,
    previousStatus?: "borrowed" | "available" | "reserved" | "lost"
): Promise<void> {
    await updateBookCopyStatus(copyId, status, session);

    const bookCopy = await findBookCopyByID(copyId, session);

    if (!bookCopy) {
        throw new AppError("Book copy not found", 404);
    }

    let increment = 0;
    if (status === "borrowed") {
        increment = -1;
    } else if (status === "available") {
        increment = 1;
    } else if (status === "lost") {
        // Only decrement availableCopies if the copy was previously available (not already borrowed)
        increment = previousStatus === "borrowed" ? 0 : -1;
    }

    if (increment !== 0) {
        const book = await BookModel.findByIdAndUpdate(
            bookCopy.bookId,
            {
                $inc: {
                    availableCopies: increment,
                },
            },
            {
                session,
            }
        );

        if (!book) {
            throw new AppError("Book not found", 404);
        }
    }
}

export async function get_AllBorrowedBooks(
    query: BorrowQuery,
    session?: ClientSession
): Promise<HydratedDocument<IBorrow>[]> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const filter: BorrowFilter = {
        status: query.status ?? "issued",
    };

    if (query.userId) {
        filter.userId = query.userId;
    }

    if (query.copyId) {
        filter.copyId = query.copyId;
    }

    if (query.from || query.to) {
        filter.issueDate = {};

        if (query.from) {
            filter.issueDate.$gte = new Date(query.from);
        }

        if (query.to) {
            filter.issueDate.$lte = new Date(query.to);
        }
    }

    return await BorrowModel.find(filter)
        .session(session ?? null)
        .populate({
            path: "copyId",
            select: "accessionNumber bookId status",
            populate: {
                path: "bookId",
                select: "title author isbn",
            },
        })
        .sort({ issueDate: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
}

export async function get_OverdueBooks(
    query: BorrowQuery,
    session?: ClientSession
): Promise<HydratedDocument<IBorrow>[]> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const filter: BorrowFilter = {
        status: "issued",
        dueDate: {
            $lt: new Date(),
        },
    };

    if (query.userId) {
        filter.userId = query.userId;
    }

    if (query.copyId) {
        filter.copyId = query.copyId;
    }

    return await BorrowModel.find(filter)
        .session(session ?? null)
        .populate({
            path: "copyId",
            select: "accessionNumber bookId status",
            populate: {
                path: "bookId",
                select: "title author isbn",
            },
        })
        .sort({ dueDate: 1 })
        .skip((page - 1) * limit)
        .limit(limit);
}

export async function returnIssuedBook(
    copyId: string,
    receivedBy: Types.ObjectId,
    session?: ClientSession
): Promise<HydratedDocument<IBorrow>> {
    const ownSession = !session;

    if (!session) {
        session = await mongoose.startSession();
        session.startTransaction();
    }

    try {
        const borrowRecord = await BorrowModel.findOne({
            copyId,
            status: "issued",
        }).session(session);

        if (!borrowRecord) {
            throw new AppError("No active borrow record found for this book copy", 404);
        }

        borrowRecord.returnDate = new Date();
        borrowRecord.receivedBy = receivedBy;
        borrowRecord.status = "returned";

        await borrowRecord.save({ session });

        await updateBookDetails(copyId, "available", session);

        await createFine(
            borrowRecord._id.toString(),
            borrowRecord.userId.toString(),
            session
        );

        if (ownSession) {
            await session.commitTransaction();
        }

        return borrowRecord;
    } catch (error) {
        if (ownSession) {
            await session.abortTransaction();
        }

        throw error;
    } finally {
        if (ownSession) {
            await session.endSession();
        }
    }
}

export async function reportLostBorrow(
    copyId: string,
    session?: ClientSession
): Promise<HydratedDocument<IBorrow>> {
    const ownSession = !session;

    if (!session) {
        session = await mongoose.startSession();
        session.startTransaction();
    }

    try {
        const borrowRecord = await BorrowModel.findOne({
            copyId,
            status: "issued",
        }).session(session);

        if (!borrowRecord) {
            throw new AppError("No active borrow record found for this book copy", 404);
        }

        borrowRecord.status = "lost";
        borrowRecord.lostDate = new Date();

        await borrowRecord.save({ session });

        await updateBookDetails(copyId, "lost", session, "borrowed");

        await createFine(
            borrowRecord._id.toString(),
            borrowRecord.userId.toString(),
            session
        );

        if (ownSession) {
            await session.commitTransaction();
        }

        return borrowRecord;
    } catch (error) {
        if (ownSession) {
            await session.abortTransaction();
        }

        throw error;
    } finally {
        if (ownSession) {
            await session.endSession();
        }
    }
}

export async function getBorrowById(
    borrowId: string | string[],
    session?: ClientSession
): Promise<HydratedDocument<IBorrow>> {
    const borrowRecord = await BorrowModel.findById(borrowId).session(session ?? null);

    if (!borrowRecord) {
        throw new AppError("Borrow record not found", 404);
    }

    return borrowRecord;
}

export async function getActiveBorrowedBooks(
    userId: string,
    session?: ClientSession
): Promise<BorrowedBookCard[]> {
    const borrows = await BorrowModel.find({
        userId,
        status: "issued",
    })
        .populate({
            path: "copyId",
            populate: {
                path: "bookId",
            },
        })
        .session(session ?? null)
        .sort({
            issueDate: -1,
        });

    return borrows
        .filter((borrow) => {
            const copy = borrow.copyId as unknown as PopulatedBookCopy | null;
            return Boolean(copy && copy.bookId);
        })
        .map((borrow) => {
            const copy = borrow.copyId as unknown as PopulatedBookCopy;
            const book = copy.bookId;
            return {
                borrowId: borrow._id.toString(),
                copyId: copy._id.toString(),
                accessionNumber: copy.accessionNumber,
                estimatedFine: overdueFine(borrow.dueDate),
                title: book.title,
                author: book.author,
                dueDate: borrow.dueDate,
                borrowedOn: borrow.issueDate,
            };
        });
}

export async function getBorrowHistory(
    userId: string,
    session?: ClientSession
): Promise<BorrowedBookCard[]> {
    const borrows = await BorrowModel.find({
        userId,
    })
        .populate({
            path: "copyId",
            populate: {
                path: "bookId",
            },
        })
        .session(session ?? null)
        .sort({
            issueDate: -1,
        })
        .limit(20);

    return borrows
        .filter((borrow) => {
            const copy = borrow.copyId as unknown as PopulatedBookCopy | null;
            return Boolean(copy && copy.bookId);
        })
        .map((borrow) => {
            const copy = borrow.copyId as unknown as PopulatedBookCopy;
            const book = copy.bookId;
            return {
                borrowId: borrow._id.toString(),
                copyId: copy._id.toString(),
                accessionNumber: copy.accessionNumber,
                status: borrow.status,
                title: book.title,
                author: book.author,
                dueDate: borrow.dueDate,
                borrowedOn: borrow.issueDate,
            };
        });
}

async function updateBookCopyStatus(
    copyId: string,
    status: "borrowed" | "available" | "lost",
    session?: ClientSession
): Promise<void> {
    const bookCopy = await BookCopyModel.findByIdAndUpdate(
        copyId,
        {
            status,
        },
        {
            session,
            new: true,
        }
    );

    if (!bookCopy) {
        throw new AppError("Book copy not found", 404);
    }
}

function calculateDueDate(issueDate: Date): Date {
    const dueDate = new Date(issueDate);
    dueDate.setMonth(dueDate.getMonth() + 1);
    return dueDate;
}

async function validateUserId(userId: string, session?: ClientSession): Promise<void> {
    if (!userId) {
        throw new AppError("User ID is required", 400);
    }

    const user = await findUserByID(userId, session);

    if (!user) {
        throw new AppError("User not found", 404);
    }
}

async function validateCopyId(copyId: string, session?: ClientSession): Promise<void> {
    if (!copyId) {
        throw new AppError("Book Copy ID is required", 400);
    }

    const bookCopy = await findBookCopyByID(copyId, session);

    if (!bookCopy) {
        throw new AppError("Book Copy not found", 404);
    }

    if (bookCopy.status !== "available") {
        throw new AppError("Book Copy is not available", 400);
    }
}

async function findUserByID(
    userId: string,
    session?: ClientSession
): Promise<HydratedDocument<IUser> | null> {
    return await userModel
        .findOne({
            userId: userId,
        })
        .session(session ?? null);
}

async function findBookCopyByID(
    copyId: string,
    session?: ClientSession
): Promise<HydratedDocument<IBookCopy> | null> {
    return await BookCopyModel.findById(copyId).session(session ?? null);
}

export async function countBorrowedBooks(
    userId: string,
    session?: ClientSession
): Promise<number> {
    return BorrowModel.countDocuments({
        userId,
        status: "issued",
    }).session(session ?? null);
}

export async function getReturnDeadline(
    userId: string,
    session?: ClientSession
): Promise<Date | null> {
    const borrow = await BorrowModel.findOne({
        userId,
        status: "issued",
    })
        .sort({ dueDate: 1 })
        .session(session ?? null);

    if (!borrow) {
        return null;
    }

    return borrow.dueDate;
}

export async function countTodaysBorrowedBooks(session?: ClientSession): Promise<number> {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const startOfTomorrow = new Date(startOfToday);
    startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

    return BorrowModel.countDocuments({
        status: "issued",
        issueDate: {
            $gte: startOfToday,
            $lt: startOfTomorrow,
        },
    }).session(session ?? null);
}

export async function countTodaysReturns(session?: ClientSession): Promise<number> {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const startOfTomorrow = new Date(startOfToday);
    startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

    return BorrowModel.countDocuments({
        status: "returned",
        returnDate: {
            $gte: startOfToday,
            $lt: startOfTomorrow,
        },
    }).session(session ?? null);
}

export async function countOverdueBooks(session?: ClientSession): Promise<number> {
    return BorrowModel.countDocuments({
        status: "issued",
        dueDate: {
            $lt: new Date(),
        },
    }).session(session ?? null);
}

export async function countLostBooks(session?: ClientSession): Promise<number> {
    return BorrowModel.countDocuments({
        status: "lost",
    }).session(session ?? null);
}

async function enrichBorrowCards(
    borrows: PopulatedBorrow[],
    session?: ClientSession
): Promise<LibrarianBorrowCard[]> {
    const userIds = Array.from(new Set(borrows.map((b) => String(b.userId))));
    const users = await userModel
        .find({ userId: { $in: userIds } })
        .select("userId rollNumber employeId")
        .session(session ?? null);

    const rollNumbers = users.map((u) => u.rollNumber).filter(Boolean) as string[];
    const employeIds = users.map((u) => u.employeId).filter(Boolean) as string[];

    const [students, staff] = await Promise.all([
        rollNumbers.length
            ? StudentRegistry.find({ rollNumber: { $in: rollNumbers } })
                  .select("rollNumber fullName")
                  .session(session ?? null)
            : Promise.resolve([]),
        employeIds.length
            ? StaffRegistry.find({ employeId: { $in: employeIds } })
                  .select("employeId fullName")
                  .session(session ?? null)
            : Promise.resolve([]),
    ]);

    const userMap = new Map(users.map((u) => [u.userId, u]));
    const studentNameMap = new Map(students.map((s) => [s.rollNumber, s.fullName]));
    const staffNameMap = new Map(staff.map((s) => [s.employeId, s.fullName]));

    return borrows
        .filter((borrow) => borrow.copyId && borrow.copyId.bookId)
        .map((borrow) => {
            const copy = borrow.copyId;
            const book = copy.bookId;
            const uid = String(borrow.userId);
            const userDoc = userMap.get(uid);
            const resolvedName =
                (userDoc?.rollNumber && studentNameMap.get(userDoc.rollNumber)) ||
                (userDoc?.employeId && staffNameMap.get(userDoc.employeId)) ||
                uid;

            return {
                borrowId: borrow._id.toString(),
                userId: uid,
                userName: resolvedName,
                rollNumber: userDoc?.rollNumber,
                employeId: userDoc?.employeId,
                copyId: copy._id.toString(),
                accessionNumber: copy.accessionNumber,
                title: book.title,
                author: book.author,
                dueDate: borrow.dueDate,
                borrowedOn: borrow.issueDate,
            };
        });
}

export async function getRecentlyBorrowedBooks(
    session?: ClientSession
): Promise<LibrarianBorrowCard[]> {
    const borrows = (await BorrowModel.find({
        status: "issued",
    })
        .populate({
            path: "copyId",
            populate: {
                path: "bookId",
            },
        })
        .session(session ?? null)
        .sort({
            issueDate: -1,
        })
        .limit(10)) as unknown as PopulatedBorrow[];

    return enrichBorrowCards(borrows, session);
}

export async function getTodaysBorrowedBooks(
    session?: ClientSession
): Promise<LibrarianBorrowCard[]> {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const startOfTomorrow = new Date(startOfToday);
    startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

    const borrows = (await BorrowModel.find({
        issueDate: {
            $gte: startOfToday,
            $lt: startOfTomorrow,
        },
    })
        .populate({
            path: "copyId",
            populate: {
                path: "bookId",
            },
        })
        .session(session ?? null)
        .sort({
            issueDate: -1,
        })
        .limit(10)) as unknown as PopulatedBorrow[];

    return enrichBorrowCards(borrows, session);
}
export async function findBorrowers(search: string) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const prefix = new RegExp(`^${escaped}`, "i");
    return userModel.find({ $or: [{ userId: prefix }, { rollNumber: prefix }, { employeId: prefix }] })
        .select("userId rollNumber employeId -_id").sort({ userId: 1 }).limit(10).lean();
}
