import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Request, Response } from "express";
import { AppError } from "../utils/AppError";
import * as bookService from "../services/book.service";
import { BookParams } from "../types/book.types";

export async function addNewBook(_req: Request, res: Response): Promise<void> {
    try {
        const body = res.locals.validated.body;

        const book = await bookService.createBook(body);
        const bookId = (book as { _id?: { toString(): string } })._id?.toString();

        res.status(200).json({
            message: "Book Created Successfully",
            book: {
                _id: bookId,
                title: book.title,
                author: book.author,
                isbn: book.isbn,
                category: book.category,
                publicationYear: book.publicationYear,
                language: book.language,
                description: book.description,
                coverImage: book.coverImage,
                totalCopies: book.totalCopies,
                availableCopies: book.availableCopies,
            },
            status: "Success",
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            throw error;
        }
        if (error.code === 11000) {
            throw new AppError("Book with this ISBN already exists", 409);
        }
        throw new AppError("Internal Server Error", 500);
    }
}

export async function getBookDetails(_req: Request<BookParams>, res: Response): Promise<void> {
    try {
        const { bookId } = res.locals.validated.params;

        const book = await bookService.getBookById(bookId, undefined, !_req.user);

        res.status(200).json({
            success: true,
            message: "Book details fetched successfully",
            data: book,
        });
    } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError("Internal Server Error", 500);
    }
}

export async function updateBook(_req: Request<BookParams>, res: Response): Promise<void> {
    try {
        const { bookId } = res.locals.validated.params;
        const body = res.locals.validated.body;
        const book = await bookService.updateBook(bookId, body);

        res.status(200).json({
            success: true,
            message: "Book updated successfully",
            data: book,
        });
    } catch (error: any) {
        if (error instanceof AppError) throw error;
        if (error.code === 11000) throw new AppError("Book with this ISBN already exists", 409);
        throw new AppError("Internal Server Error", 500);
    }
}

export async function deleteBook(_req: Request<BookParams>, res: Response): Promise<void> {
    try {
        const { bookId } = res.locals.validated.params;

        await bookService.deleteBook(bookId);

        res.status(200).json({
            success: true,
            message: "Book deleted successfully",
            data: null,
        });
    } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError("Internal Server Error", 500);
    }
}

export async function getAllBook(_req: Request, res: Response): Promise<void> {
    try {
        const query = res.locals.validated.query;

        const result = await bookService.getAllBooks(query, undefined, !_req.user);

        res.status(200).json({
            success: true,
            message: "Books fetched successfully",
            data: result.books,
            meta: {
                page: result.page,
                limit: result.limit,
                total: result.total,
                pages: Math.ceil(result.total / result.limit),
            },
        });
    } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError("Internal Server Error", 500);
    }
}

export async function seedBooks(_req: Request, res: Response): Promise<void> {
    try {
        const summary = await bookService.seedSampleBooks();

        res.status(200).json({
            success: true,
            message: `Seeded ${summary.insertedBooks} new books and ${summary.insertedCopies} copies (${summary.skippedBooks} already existed).`,
            data: summary,
        });
    } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError("Internal Server Error", 500);
    }
}
export async function getReader(_req: Request, res: Response): Promise<void> {
    const book = await bookService.getBookById(res.locals.validated.params.bookId);
    const isbn = book.isbn.replace(/[^0-9X]/gi, "").toUpperCase();
    const template = await readFile(join(__dirname, "../../assets/book-reader.html"), "utf8");
    res.set("Content-Security-Policy", "sandbox allow-scripts allow-forms allow-popups; frame-ancestors 'self'");
    res.type("html").send(template.replace("__EDITION_ISBN__", isbn));
}
