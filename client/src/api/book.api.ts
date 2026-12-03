import { readSession } from "../auth/session";
import { api } from "./axios";

export interface Book {
    _id: string;
    title: string;
    author: string;
    isbn: string;
    category: string;
    publicationYear: string;
    language: string;
    description?: string;
    coverImage?: string;
    totalCopies?: number;
    availableCopies?: number;
}

export interface BookResponse {
    success: boolean;
    message: string;
    data: Book[];
    meta: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}

export interface BookQuery {
    page: number;
    limit: number;
    search?: string;
    category?: string;
}

export interface BookInput {
    title: string;
    author: string;
    isbn: string;
    category: string;
    publicationYear: string;
    language: string;
    description?: string;
    coverImage?: string;
    totalCopies: number;
}

function cataloguePath() {
    const user = readSession();
    return user && !user.isFirstLogin ? "/book/member" : "/book";
}

export async function getAllBooks(query: BookQuery): Promise<BookResponse> {
    const response = await api.get(cataloguePath(), {
        params: {
            page: query.page,
            limit: query.limit,
            ...(query.search ? { search: query.search } : {}),
            ...(query.category ? { category: query.category } : {}),
        },
    });

    return response.data;
}

export async function getBook(bookId: string): Promise<{
    success: boolean;
    message: string;
    data: Book;
}> {
    const response = await api.get(`${cataloguePath()}/${bookId}`);
    return response.data;
}

export async function createBook(input: BookInput): Promise<{
    status: string;
    message: string;
    book: Book;
}> {
    const response = await api.post("/book", input);
    return response.data;
}

export async function updateBook(
    bookId: string,
    input: Partial<Omit<BookInput, "totalCopies">>
): Promise<{ success: boolean; message: string; data: Book }> {
    const response = await api.patch(`/book/${bookId}`, input);
    return response.data;
}

export async function deleteBook(
    bookId: string
): Promise<{ success: boolean; message: string }> {
    const response = await api.delete(`/book/${bookId}`);
    return response.data;
}

export async function seedBooksCatalog(): Promise<{
    success: boolean;
    message: string;
    data: {
        insertedBooks: number;
        insertedCopies: number;
        skippedBooks: number;
    };
}> {
    const response = await api.post("/book/seed");
    return response.data;
}
