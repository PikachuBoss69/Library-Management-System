import { api } from "./axios";
import type { BorrowedBook } from "./borrow.api";

export interface LatestArrival {
    bookId: string;
    title: string;
    author: string;
    isbn?: string;
    category?: string;
    availableCopies: number;
    language: string;
    coverImage?: string;
}

export interface StudentDashboardData {
    stats: {
        borrowedBooksCount: number;
        pendingFineAmount: number;
        returnDeadline: string | null;
    };
    borrowedBooks: BorrowedBook[];
    latestArrivals: LatestArrival[];
}

export interface LibrarianBorrowCard extends BorrowedBook {
    userId: string;
    userName?: string;
    rollNumber?: string;
    employeId?: string;
}

export interface LibrarianDashboardData {
    stats: {
        totalBooks: number;
        totalCopies: number;
        issuedCopies: number;
        todaysBorrows: number;
        todaysReturns: number;
        overdueBooks: number;
        pendingFines: number;
        lostBooks: number;
    };
    todaysBorrowed: LibrarianBorrowCard[];
    recentlyBorrowed: LibrarianBorrowCard[];
    latestArrivals: LatestArrival[];
}

export interface AdminDashboardData {
    stats: {
        totalBooks: number;
        totalCopies: number;
        issuedCopies: number;
        lostCopies: number;
        pendingFines: number;
        totalStudents: number;
        totalLibrarians: number;
    };
    latestArrivals: LatestArrival[];
}

export async function getStudentDashboard(): Promise<{
    status: string;
    message: string;
    data: StudentDashboardData;
}> {
    const response = await api.get("/dashboard/student");
    return response.data;
}

export async function getLibrarianDashboard(): Promise<{
    status: string;
    message: string;
    data: LibrarianDashboardData;
}> {
    const response = await api.get("/dashboard/librarian");
    return response.data;
}

export async function getAdminDashboard(): Promise<{
    status: string;
    message: string;
    data: AdminDashboardData;
}> {
    const response = await api.get("/dashboard/admin");
    return response.data;
}
