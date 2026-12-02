export interface StudentDashboardResponse {
    stats: DashboardStats;
    borrowedBooks: BorrowedBookCard[];
    latestArrivals: LatestArrivalCard[];
}

export interface LibrarianDashboardResponse {
    stats: LibrarianDashboardStats;
    todaysBorrowed: LibrarianBorrowCard[];
    recentlyBorrowed: LibrarianBorrowCard[];
    latestArrivals: LatestArrivalCard[];
}

export interface AdminDashboardResponse {
    stats: AdminDashboardStats;
    latestArrivals: LatestArrivalCard[];
}

export interface DashboardStats {
    borrowedBooksCount: number;
    pendingFineAmount: number;
    returnDeadline: Date | null;
}

export interface LibrarianDashboardStats {
    totalBooks: number;
    totalCopies: number;
    issuedCopies: number;
    todaysBorrows: number;
    todaysReturns: number;
    overdueBooks: number;
    pendingFines: number;
    lostBooks: number;
}

export interface BorrowedBookCard {
    borrowId: string;
    copyId: string;
    estimatedFine?: number;
    accessionNumber: string;
    title: string;
    author: string;
    dueDate: Date;
    borrowedOn: Date;
    status?: "issued" | "returned" | "lost";
}

export interface LatestArrivalCard {
    bookId: string;
    title: string;
    author: string;
    isbn: string;
    category: string;
    availableCopies: number;
    language: string;
    coverImage?: string;
}

export interface LibrarianBorrowCard {
    borrowId: string;
    userId: string;
    userName: string;
    rollNumber?: string;
    employeId?: string;
    copyId: string;
    accessionNumber: string;
    title: string;
    author: string;
    dueDate: Date;
    borrowedOn: Date;
}

export interface AdminDashboardStats {
    totalBooks: number;
    totalCopies: number;
    issuedCopies: number;
    lostCopies: number;
    pendingFines: number;
    totalStudents: number;
    totalLibrarians: number;
}