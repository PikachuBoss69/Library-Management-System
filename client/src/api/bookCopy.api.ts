import { api } from "./axios";

export interface BookCopy {
    _id: string;
    bookId: string;
    accessionNumber: string;
    status: "available" | "borrowed" | "reserved" | "lost";
    condition: "new" | "good" | "damaged";
    purchaseDate: string;
    price: number;
}

export interface CopyInput {
    bookId: string;
    accessionNumber: string;
    condition: "new" | "good" | "damaged";
    purchaseDate: string;
    price: number;
}

export async function addBookCopy(input: CopyInput): Promise<{
    status: string;
    message: string;
    bookCopy: BookCopy;
}> {
    const response = await api.post("/bookCopy/copies", input);
    return response.data;
}

export async function getCopiesByBook(bookId: string): Promise<{
    success: boolean;
    message: string;
    data: BookCopy[];
}> {
    const response = await api.get(`/bookCopy/book/${bookId}`);
    return response.data;
}

export async function getBookCopy(copyId: string): Promise<{
    success: boolean;
    message: string;
    data: BookCopy;
}> {
    const response = await api.get(`/bookCopy/copies/details/${copyId}`);
    return response.data;
}

export async function updateBookCopy(
    copyId: string,
    input: { condition?: BookCopy["condition"]; price?: number }
): Promise<{ success: boolean; message: string; data: BookCopy }> {
    const response = await api.patch(
        `/bookCopy/copies/update/${copyId}`,
        input
    );
    return response.data;
}

export async function deleteBookCopy(
    copyId: string
): Promise<{ success: boolean; message: string }> {
    const response = await api.delete(`/bookCopy/copies/delete/${copyId}`);
    return response.data;
}
