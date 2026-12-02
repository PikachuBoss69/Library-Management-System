import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import * as bookCopyService from "../services/bookCopy.service";
import { BookCopyParams } from "../types/bookCopy.types";

export async function addBulkCopies(_req: Request, res: Response): Promise<void> {
    try {
        const body = res.locals.validated.body;

        const result = await bookCopyService.addBulkCopies(body);

        const data = result.map((copy) => {
            const book = copy.bookId;

            return {
                copyId: copy._id,
                bookId: book._id,
                title: book.title,
                accessionNumber: copy.accessionNumber,
            };
        });

        res.status(200).json({
            status: "success",
            message: "Book copies Added Successfully",
            data,
        });
    } catch (error) {
        if (error instanceof AppError) {
            throw error;
        }
        throw new AppError("Internal Server Error", 500);
    }
}

export async function addBookCopies(_req: Request<BookCopyParams>, res: Response): Promise<void> {
    try {
        const body = res.locals.validated.body;
        const result = await bookCopyService.addBookCopies(body);
        const copyId = (result as { _id?: { toString(): string } })._id?.toString();
        res.status(200).json({
            message: "Book copy added successfully",
            bookCopy: {
                _id: copyId,
                bookId: result.bookId,
                accessionNumber: result.accessionNumber,
                status: result.status,
                condition: result.condition,
                purchaseDate: result.purchaseDate,
                price: result.price,
            },
            status: "Success",
        });
    } catch (error) {
        if (error instanceof AppError) {
            throw error;
        }
        throw new AppError("Internal Server Error", 500);
    }
}

export async function getCopiesByBookId(
    _req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { bookId } = res.locals.validated.params;
        const copies = await bookCopyService.getCopiesByBookId(bookId);

        res.status(200).json({
            success: true,
            message: "Book copies fetched successfully",
            data: copies,
        });
    } catch (error) {
        if (error instanceof AppError) return next(error);
        next(new AppError("Internal Server Error", 500));
    }
}

export async function getBookCopyDetails(
    _req: Request<BookCopyParams>,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { copyId } = res.locals.validated.params;

        const result = await bookCopyService.getBookCopyDetails(copyId);

        res.status(200).json({
            success: true,
            message: "Book copy fetched successfully",
            data: result,
        });
    } catch (error) {
        if (error instanceof AppError) return next(error);
        next(new AppError("Internal Server Error", 500));
    }
}

export async function updateBookCopy(
    _req: Request<BookCopyParams>,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { copyId } = res.locals.validated.params;
        const body = res.locals.validated.body;
        const result = await bookCopyService.updateBookCopy(copyId, body);

        res.status(200).json({
            success: true,
            message: "Book copy updated successfully",
            data: result,
        });
    } catch (error) {
        if (error instanceof AppError) return next(error);
        next(new AppError("Internal Server Error", 500));
    }
}

export async function deleteBookCopy(
    _req: Request<BookCopyParams>,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { copyId } = res.locals.validated.params;

        await bookCopyService.deleteBookCopy(copyId);

        res.status(200).json({
            success: true,
            message: "Book copy deleted successfully",
            data: null,
        });
    } catch (error) {
        if (error instanceof AppError) return next(error);
        next(new AppError("Internal Server Error", 500));
    }
}
