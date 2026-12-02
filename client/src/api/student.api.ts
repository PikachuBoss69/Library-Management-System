export type {
    BorrowedBook,
} from "./borrow.api";

export { getMyBorrowedBooks as getBorrowedBooks } from "./borrow.api";

export type {
    StudentDashboardData,
} from "./dashboard.api";

export { getStudentDashboard } from "./dashboard.api";

export interface BorrowedBookResponse {
    success: boolean;
    message: string;
    data: import("./borrow.api").BorrowedBook[];
}
