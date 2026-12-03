import { AppError } from "../utils/AppError";
import { BookModel, IBook } from "../models/books.model";
import { BookCopyModel } from "../models/bookCopies.model";
import {
    BookBodyParams,
    BookQuery,
    GetAllBooksResponse,
} from "../types/book.types";
import mongoose, { ClientSession } from "mongoose";
import { LatestArrivalCard } from "../types/Dashboard.types";

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const SAMPLE_BOOKS_CATALOG = [
    {
        title: "Clean Code: A Handbook of Agile Software Craftsmanship",
        author: "Robert C. Martin",
        isbn: "9780132350884",
        category: "Programming",
        publicationYear: new Date("2008-08-01"),
        language: "English",
        description: "Even bad code can function. But if code isn't clean, it can bring a development organization to its knees. A practical guide to writing readable, maintainable software.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
        copiesCount: 3,
        price: 650,
    },
    {
        title: "The Pragmatic Programmer: Your Journey to Mastery",
        author: "David Thomas & Andrew Hunt",
        isbn: "9780135957059",
        category: "Programming",
        publicationYear: new Date("2019-09-13"),
        language: "English",
        description: "Examines the core of modern software development—understanding what is wanted, producing working, maintainable code, and growing as an engineer.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg",
        copiesCount: 3,
        price: 720,
    },
    {
        title: "Designing Data-Intensive Applications",
        author: "Martin Kleppmann",
        isbn: "9781449373320",
        category: "Database",
        publicationYear: new Date("2017-03-16"),
        language: "English",
        description: "The big ideas behind reliable, scalable, and maintainable systems—covering replication, partitioning, transactions, and stream processing.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9781449373320-L.jpg",
        copiesCount: 4,
        price: 890,
    },
    {
        title: "Introduction to Algorithms",
        author: "Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest & Clifford Stein",
        isbn: "9780262046305",
        category: "Programming",
        publicationYear: new Date("2022-04-05"),
        language: "English",
        description: "Comprehensive textbook covering a broad range of algorithms in depth, yet making their design and analysis accessible to all levels of readers.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780262046305-L.jpg",
        copiesCount: 3,
        price: 1150,
    },
    {
        title: "Database System Concepts",
        author: "Abraham Silberschatz, Henry F. Korth & S. Sudarshan",
        isbn: "9780078022159",
        category: "Database",
        publicationYear: new Date("2019-02-01"),
        language: "English",
        description: "Presents the fundamental concepts of database management with a focus on relational models, SQL, query optimization, and concurrency.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780078022159-L.jpg",
        copiesCount: 3,
        price: 840,
    },
    {
        title: "Computer Networking: A Top-Down Approach",
        author: "James F. Kurose & Keith W. Ross",
        isbn: "9780136681557",
        category: "Networking",
        publicationYear: new Date("2020-05-01"),
        language: "English",
        description: "Teaches computer networking from the application layer down to the physical layer using real-world internet protocols and hands-on examples.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780136681557-L.jpg",
        copiesCount: 3,
        price: 780,
    },
    {
        title: "TCP/IP Illustrated, Volume 1: The Protocols",
        author: "Kevin R. Fall & W. Richard Stevens",
        isbn: "9780321336316",
        category: "Networking",
        publicationYear: new Date("2011-11-25"),
        language: "English",
        description: "An authoritative visual and packet-level guide to how the TCP/IP protocol suite operates across modern networks.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780321336316-L.jpg",
        copiesCount: 2,
        price: 920,
    },
    {
        title: "Linear Algebra Done Right",
        author: "Sheldon Axler",
        isbn: "9783031410253",
        category: "Mathematics",
        publicationYear: new Date("2024-01-01"),
        language: "English",
        description: "A determinant-free approach to linear algebra focused on vector spaces, linear maps, eigenvalues, and inner product spaces.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9783031410253-L.jpg",
        copiesCount: 3,
        price: 680,
    },
    {
        title: "Concrete Mathematics: A Foundation for Computer Science",
        author: "Ronald L. Graham, Donald E. Knuth & Oren Patashnik",
        isbn: "9780201558029",
        category: "Mathematics",
        publicationYear: new Date("1994-03-10"),
        language: "English",
        description: "Blends continuous and discrete mathematics—sums, recurrences, number theory, and generating functions for computer scientists.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780201558029-L.jpg",
        copiesCount: 2,
        price: 790,
    },
    {
        title: "Deep Learning",
        author: "Ian Goodfellow, Yoshua Bengio & Aaron Courville",
        isbn: "9780262035613",
        category: "AI & Machine Learning",
        publicationYear: new Date("2016-11-18"),
        language: "English",
        description: "Covers mathematical and conceptual background, deep networks in practice, and research perspectives in representation learning.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780262035613-L.jpg",
        copiesCount: 3,
        price: 950,
    },
    {
        title: "Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow",
        author: "Aurélien Géron",
        isbn: "9781098125974",
        category: "AI & Machine Learning",
        publicationYear: new Date("2022-10-04"),
        language: "English",
        description: "Build intelligent systems from scratch using concrete examples, minimal theory, and production-ready Python frameworks.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9781098125974-L.jpg",
        copiesCount: 4,
        price: 880,
    },
    {
        title: "System Design Interview: An Insider's Guide",
        author: "Alex Xu",
        isbn: "9781736049112",
        category: "System Design",
        publicationYear: new Date("2020-06-12"),
        language: "English",
        description: "A step-by-step framework for architecting distributed systems such as rate limiters, notification services, and news feeds.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9781736049112-L.jpg",
        copiesCount: 3,
        price: 620,
    },
    {
        title: "Operating Systems: Three Easy Pieces",
        author: "Remzi H. Arpaci-Dusseau & Andrea C. Arpaci-Dusseau",
        isbn: "9781985086593",
        category: "System Design",
        publicationYear: new Date("2018-09-01"),
        language: "English",
        description: "Organized around virtualization, concurrency, and persistence to demystify how modern operating systems work.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9781985086593-L.jpg",
        copiesCount: 3,
        price: 700,
    },
    {
        title: "Structure and Interpretation of Computer Programs",
        author: "Harold Abelson & Gerald Jay Sussman",
        isbn: "9780262510875",
        category: "Programming",
        publicationYear: new Date("1996-07-25"),
        language: "English",
        description: "Explores the fundamental principles of computation, abstraction, metalinguistic design, and functional programming.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780262510875-L.jpg",
        copiesCount: 2,
        price: 740,
    },
    {
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        isbn: "9780553380163",
        category: "Science",
        publicationYear: new Date("1998-09-01"),
        language: "English",
        description: "A landmark exploration of cosmology, black holes, the Big Bang, and the nature of space and time for general readers.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780553380163-L.jpg",
        copiesCount: 3,
        price: 450,
    },
    {
        title: "Gödel, Escher, Bach: An Eternal Golden Braid",
        author: "Douglas R. Hofstadter",
        isbn: "9780465026562",
        category: "Science",
        publicationYear: new Date("1999-02-05"),
        language: "English",
        description: "A Pulitzer Prize-winning exploration of self-reference, formal systems, intelligence, and the hidden links between logic, art, and music.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780465026562-L.jpg",
        copiesCount: 2,
        price: 690,
    },
    {
        title: "1984",
        author: "George Orwell",
        isbn: "9780451524935",
        category: "Literature",
        publicationYear: new Date("1961-01-01"),
        language: "English",
        description: "A haunting dystopian classic examining surveillance, truth, language, and individual freedom under totalitarian rule.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
        copiesCount: 4,
        price: 320,
    },
    {
        title: "Dune",
        author: "Frank Herbert",
        isbn: "9780441172719",
        category: "Literature",
        publicationYear: new Date("1990-09-01"),
        language: "English",
        description: "Set on the desert planet Arrakis, an epic saga of ecology, politics, survival, and human potential.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg",
        copiesCount: 3,
        price: 480,
    },
    {
        title: "The Design of Everyday Things",
        author: "Don Norman",
        isbn: "9780465050659",
        category: "System Design",
        publicationYear: new Date("2013-01-01"),
        language: "English",
        description: "How everyday objects communicate their purpose through feedback, constraints, and form.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780465050659-L.jpg",
        copiesCount: 2,
        price: 450,
    },
    {
        title: "Algorithms",
        author: "Robert Sedgewick and Kevin Wayne",
        isbn: "9780321573513",
        category: "Programming",
        publicationYear: new Date("2011-01-01"),
        language: "English",
        description: "An illustrated guide to sorting, searching, graphs, and string processing.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780321573513-L.jpg",
        copiesCount: 2,
        price: 450,
    },
    {
        title: "The C Programming Language",
        author: "Brian W. Kernighan and Dennis M. Ritchie",
        isbn: "9780131103627",
        category: "Programming",
        publicationYear: new Date("1988-01-01"),
        language: "English",
        description: "A compact introduction to C through worked examples and exercises.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780131103627-L.jpg",
        copiesCount: 2,
        price: 450,
    },
    {
        title: "The Elements of Statistical Learning",
        author: "Trevor Hastie, Robert Tibshirani, and Jerome Friedman",
        isbn: "9780387848570",
        category: "AI & Machine Learning",
        publicationYear: new Date("2009-01-01"),
        language: "English",
        description: "Statistical foundations of regression, classification, and model assessment.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780387848570-L.jpg",
        copiesCount: 2,
        price: 450,
    },
    {
        title: "Cosmos",
        author: "Carl Sagan",
        isbn: "9780345539434",
        category: "Science",
        publicationYear: new Date("2013-01-01"),
        language: "English",
        description: "A journey through astronomy, planetary science, and the history of discovery.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780345539434-L.jpg",
        copiesCount: 2,
        price: 450,
    },
    {
        title: "The Dispossessed",
        author: "Ursula K. Le Guin",
        isbn: "9780061054884",
        category: "Literature",
        publicationYear: new Date("1994-01-01"),
        language: "English",
        description: "A physicist travels between two societies divided by politics and ideas of freedom.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780061054884-L.jpg",
        copiesCount: 2,
        price: 450,
    },
    {
        title: "A Room of One’s Own",
        author: "Virginia Woolf",
        isbn: "9780156787338",
        category: "Literature",
        publicationYear: new Date("1989-01-01"),
        language: "English",
        description: "Essays on the space, time, and financial independence that make writing possible.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780156787338-L.jpg",
        copiesCount: 2,
        price: 450,
    },
    {
        title: "The Man Who Knew Infinity",
        author: "Robert Kanigel",
        isbn: "9780671750619",
        category: "Mathematics",
        publicationYear: new Date("1992-01-01"),
        language: "English",
        description: "A biography of Srinivasa Ramanujan and his mathematical collaboration with G. H. Hardy.",
        coverImage: "https://covers.openlibrary.org/b/isbn/9780671750619-L.jpg",
        copiesCount: 2,
        price: 450,
    },
];

export async function createBook(
    body: BookBodyParams,
    session?: ClientSession
): Promise<IBook> {
    try {
        const defaultCover =
            body.coverImage?.trim() ||
            (body.isbn ? `https://covers.openlibrary.org/b/isbn/${body.isbn.trim()}-L.jpg` : "");

        const [book] = await BookModel.create(
            [
                {
                    ...body,
                    coverImage: defaultCover,
                    totalCopies: body.totalCopies ?? 0,
                    availableCopies: body.totalCopies ?? 0,
                },
            ],
            { session }
        );

        return book;
    } catch (error: any) {
        if (error.code === 11000) {
            throw new AppError("Book with this ISBN already exists", 409);
        }

        throw error;
    }
}

const publicBookFields = "title author isbn category publicationYear language description coverImage";

export async function getBookById(
    bookId: string,
    session?: ClientSession,
    publicOnly = false
): Promise<IBook> {
    const book = await BookModel.findById(bookId).select(publicOnly ? publicBookFields : "").session(session ?? null);

    if (!book) {
        throw new AppError("Book not found", 404);
    }

    return book;
}

export async function updateBook(
    bookId: string,
    body: BookBodyParams,
    session?: ClientSession
): Promise<IBook> {
    try {
        const book = await BookModel.findByIdAndUpdate(
            bookId,
            {
                ...body,
            },
            {
                new: true,
                runValidators: true,
                session,
            }
        );

        if (!book) {
            throw new AppError("Book not found", 404);
        }

        return book;
    } catch (error: any) {
        if (error.code === 11000) {
            throw new AppError("Book with this ISBN already exists", 409);
        }

        throw error;
    }
}

export async function deleteBook(
    bookId: string,
    session?: ClientSession
): Promise<void> {
    const ownSession = !session;

    if (!session) {
        session = await mongoose.startSession();
        session.startTransaction();
    }
    try {
        const borrowedCopies = await BookCopyModel.countDocuments({
            bookId,
            status: "borrowed",
        }).session(session);

        if (borrowedCopies > 0) {
            throw new AppError("Cannot delete borrowed books", 409);
        }

        const deleted = await BookModel.findByIdAndDelete(bookId, { session });

        if (!deleted) {
            throw new AppError("Book not found", 404);
        }

        await BookCopyModel.deleteMany({ bookId }, { session });
        if (ownSession) {
            await session.commitTransaction();
        }
    } catch (error) {
        if (ownSession) {
            await session.abortTransaction();
        }

        throw error;
    } finally {
        if (ownSession) {
            session.endSession();
        }
    }
}

export async function getAllBooks(
    query: BookQuery,
    session?: ClientSession,
    publicOnly = false
): Promise<GetAllBooksResponse> {
    const {
        page = "1",
        limit = "10",
        category,
        search,
    } = query;

    const pageNumber = Math.max(Number(page), 1);
    const limitNumber = Math.max(Number(limit), 1);

    const filter: Record<string, unknown> = {};

    if (category) {
        filter.category = category;
    }

    if (search) {
        const safeSearch = escapeRegex(search);
        filter.$or = [
            { title: { $regex: safeSearch, $options: "i" } },
            { author: { $regex: safeSearch, $options: "i" } },
            { isbn: { $regex: safeSearch, $options: "i" } },
            { category: { $regex: safeSearch, $options: "i" } },
        ];
    }

    const [books, total] = await Promise.all([
        BookModel.find(filter).select(publicOnly ? publicBookFields : "")
            .session(session ?? null)
            .skip((pageNumber - 1) * limitNumber)
            .limit(limitNumber)
            .sort({
                createdAt: -1,
            }),

        BookModel.countDocuments(filter).session(session ?? null),
    ]);

    return {
        books,
        total,
        page: pageNumber,
        limit: limitNumber,
    };
}

export async function getLatestArrivals(
    session?: ClientSession
): Promise<LatestArrivalCard[]> {
    const books = await BookModel.find()
        .session(session ?? null)
        .sort({ createdAt: -1 })
        .limit(10);

    return books.map((book) => ({
        bookId: book._id.toString(),
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        category: book.category,
        availableCopies: book.availableCopies,
        language: book.language,
        coverImage: book.coverImage,
    }));
}

export async function countTotalBooks(session?: ClientSession): Promise<number> {
    return BookModel.countDocuments().session(session ?? null);
}

export async function countTotalCopies(session?: ClientSession): Promise<number> {
    const result = await BookModel.aggregate([
        {
            $group: {
                _id: null,
                totalBookCopies: {
                    $sum: "$totalCopies",
                },
            },
        },
    ]).session(session ?? null);

    return result[0]?.totalBookCopies ?? 0;
}

export async function seedSampleBooks(): Promise<{
    insertedBooks: number;
    insertedCopies: number;
    skippedBooks: number;
}> {
    let insertedBooks = 0;
    let insertedCopies = 0;
    let skippedBooks = 0;

    for (const item of SAMPLE_BOOKS_CATALOG) {
        const existing = await BookModel.findOne({ isbn: item.isbn });
        if (existing) {
            const updates: Record<string, unknown> = {};
            if (!existing.coverImage && item.coverImage) {
                updates.coverImage = item.coverImage;
            }
            if (existing.availableCopies < 0) {
                updates.availableCopies = 0;
            }
            if (Object.keys(updates).length > 0) {
                await BookModel.updateOne({ _id: existing._id }, { $set: updates });
            }
            skippedBooks++;
            continue;
        }

        const book = await BookModel.create({
            title: item.title,
            author: item.author,
            isbn: item.isbn,
            category: item.category,
            publicationYear: item.publicationYear,
            language: item.language,
            description: item.description,
            coverImage: item.coverImage,
            totalCopies: item.copiesCount,
            availableCopies: item.copiesCount,
        });

        const copyDocs = Array.from({ length: item.copiesCount }, (_, idx) => ({
            bookId: book._id,
            accessionNumber: `ACC-${item.isbn.slice(-6)}-${idx + 1}`,
            status: "available" as const,
            condition: idx === 0 ? ("new" as const) : ("good" as const),
            purchaseDate: new Date(),
            price: item.price,
        }));

        await BookCopyModel.insertMany(copyDocs);
        insertedBooks++;
        insertedCopies += copyDocs.length;
    }

    return { insertedBooks, insertedCopies, skippedBooks };
}