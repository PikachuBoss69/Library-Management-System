import { Navigate, Route, Routes } from "react-router-dom";
import Register from "./pages/auth/Register";
import VerifyOtp from "./pages/auth/VerifyOtp";
import Login from "./pages/auth/Login";
import ChangePassword from "./pages/account/ChangePassword";
import StudentDashboard from "./pages/dashboard/StudentDashboard";
import LibrarianDashboard from "./pages/dashboard/LibrarianDashboard";
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import BorrowedBooks from "./components/student/BorrowedBooks";
import BrowseBooks from "./components/student/BrowseBooks";
import BookDetails from "./components/student/BookDetails";
import BorrowHistory from "./components/student/BorrowHistory";
import StudentFines from "./pages/student/StudentFines";
import BooksPage from "./pages/staff/BooksPage";
import CopiesPage from "./pages/staff/CopiesPage";
import CirculationPage from "./pages/staff/CirculationPage";
import OverduePage from "./pages/staff/OverduePage";
import FinesPage from "./pages/staff/FinesPage";
import StaffAccessPage from "./pages/admin/StaffAccessPage";
import PortalLayout from "./components/layout/PortalLayout";
import { GuestOnly, RequireAuth } from "./components/auth/RequireAuth";

const studentLinks = [
    { name: "Dashboard", path: "/student/dashboard" },
    { name: "Browse books", path: "/student/books" },
    { name: "Borrowed", path: "/student/borrow" },
    { name: "History", path: "/student/history" },
    { name: "Fines", path: "/student/fines" },
    { name: "Password", path: "/account/password" },
];

const librarianLinks = [
    { name: "Dashboard", path: "/librarian/dashboard" },
    { name: "Books", path: "/librarian/books" },
    { name: "Copies", path: "/librarian/copies" },
    { name: "Issue & return", path: "/librarian/circulation" },
    { name: "Overdue", path: "/librarian/overdue" },
    { name: "Fines", path: "/librarian/fines" },
    { name: "Password", path: "/account/password" },
];

const adminLinks = [
    { name: "Dashboard", path: "/admin/dashboard" },
    { name: "Books", path: "/admin/books" },
    { name: "Copies", path: "/admin/copies" },
    { name: "Issue & return", path: "/admin/circulation" },
    { name: "Overdue", path: "/admin/overdue" },
    { name: "Fines", path: "/admin/fines" },
    { name: "Staff", path: "/admin/staff" },
    { name: "Password", path: "/account/password" },
];

function StudentShell() {
    return <PortalLayout portal="Student Portal" links={studentLinks} />;
}

function LibrarianShell() {
    return <PortalLayout portal="Librarian Portal" links={librarianLinks} />;
}

function AdminShell() {
    return <PortalLayout portal="Admin Portal" links={adminLinks} />;
}

function App() {
    return (
        <Routes>
            <Route element={<GuestOnly />}>
                <Route path="/" element={<Register />} />
                <Route path="/verify-otp" element={<VerifyOtp />} />
                <Route path="/login" element={<Login />} />
            </Route>

            <Route element={<RequireAuth allowFirstLogin />}>
                <Route path="/account/password" element={<ChangePassword />} />
            </Route>

            <Route element={<RequireAuth roles={["student"]} />}>
                <Route path="/student" element={<StudentShell />}>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<StudentDashboard />} />
                    <Route path="borrow" element={<BorrowedBooks />} />
                    <Route path="books" element={<BrowseBooks />} />
                    <Route path="books/:bookId" element={<BookDetails />} />
                    <Route path="history" element={<BorrowHistory />} />
                    <Route path="fines" element={<StudentFines />} />
                </Route>
            </Route>

            <Route element={<RequireAuth roles={["librarian"]} />}>
                <Route path="/librarian" element={<LibrarianShell />}>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<LibrarianDashboard />} />
                    <Route path="books" element={<BooksPage />} />
                    <Route path="books/:bookId" element={<BookDetails />} />
                    <Route path="copies" element={<CopiesPage />} />
                    <Route path="circulation" element={<CirculationPage />} />
                    <Route path="overdue" element={<OverduePage />} />
                    <Route path="fines" element={<FinesPage />} />
                </Route>
            </Route>

            <Route element={<RequireAuth roles={["admin"]} />}>
                <Route path="/admin" element={<AdminShell />}>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="books" element={<BooksPage />} />
                    <Route path="books/:bookId" element={<BookDetails />} />
                    <Route path="copies" element={<CopiesPage />} />
                    <Route path="circulation" element={<CirculationPage />} />
                    <Route path="overdue" element={<OverduePage />} />
                    <Route path="fines" element={<FinesPage />} />
                    <Route path="staff" element={<StaffAccessPage />} />
                </Route>
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default App;
