import { api } from "./axios";

export interface BorrowedBook {
    borrowId: string;
    copyId: string;
    estimatedFine?: number;
    accessionNumber: string;
    title: string;
    author: string;
    dueDate: string;
    borrowedOn: string;
    status?: "issued" | "returned" | "lost";
}

export interface BorrowRecord {
    estimatedFine?: number;
    _id: string;
    userId: string | { userId?: string; rollNumber?: string };
    copyId: string | { _id?: string; accessionNumber?: string; title?: string };
    issueDate: string;
    dueDate: string;
    returnDate?: string;
    status: "issued" | "returned" | "lost";
}

export async function getMyBorrowedBooks(): Promise<{
    success: boolean;
    message: string;
    data: BorrowedBook[];
}> {
    const response = await api.get("/borrow/my");
    return response.data;
}

export async function getMyBorrowHistory(): Promise<{
    success: boolean;
    message: string;
    data: BorrowedBook[];
}> {
    const response = await api.get("/borrow/my/history");
    return response.data;
}

export async function getAllBorrowedBooks(query: {
    page: number;
    limit: number;
    userId?: string;
    status?: "issued" | "returned" | "lost";
}): Promise<{ success: boolean; message: string; data: BorrowRecord[] }> {
    const response = await api.get("/borrow/all", { params: query });
    return response.data;
}

export async function getOverdueBooks(query: {
    page: number;
    limit: number;
    userId?: string;
}): Promise<{ success: boolean; message: string; data: BorrowRecord[] }> {
    const response = await api.get("/borrow/overdue", {
        params: {
            ...query,
            status: "issued",
        },
    });
    return response.data;
}

export async function issueBook(userId: string, copyId: string): Promise<{
    success: boolean;
    message: string;
}> {
    const response = await api.post("/borrow/borrowBook", { userId, copyId });
    return response.data;
}

export async function returnBook(copyId: string): Promise<{
    success: boolean;
    message: string;
}> {
    const response = await api.post("/borrow/return", { copyId });
    return response.data;
}

export async function reportLostBook(copyId: string): Promise<{
    success: boolean;
    message: string;
}> {
    const response = await api.post("/borrow/report-lost", { copyId });
    return response.data;
}

export interface BorrowerOption {
    userId: string;
    rollNumber?: string;
    employeId?: string;
}

export async function findBorrowers(search: string, signal: AbortSignal): Promise<BorrowerOption[]> {
    const response = await api.get("/borrow/borrowers", { params: { search }, signal });
    return response.data.data;
}
