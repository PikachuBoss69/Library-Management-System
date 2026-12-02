import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import StatCard from "../../components/student/StatCard";
import BorrowedBookCard from "../../components/student/BorrowBookCard";
import BookCover from "../../components/ui/BookCover";

import {
    getStudentDashboard,
    StudentDashboardData,
} from "../../api/student.api";

function getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
}

export default function Dashboard() {
    const [dashboard, setDashboard] = useState<StudentDashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [query, setQuery] = useState("");
    const navigate = useNavigate();

    async function loadDashboard() {
        try {
            setLoading(true);
            setError("");
            const result = await getStudentDashboard();
            if (result.status === "Success") {
                setDashboard(result.data);
            } else {
                setError(result.message || "Unable to load dashboard.");
            }
        } catch (err) {
            console.error("Failed to load student dashboard:", err);
            setError("Unable to load your dashboard. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDashboard();
    }, []);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-center min-h-96">
                    <div className="text-center">
                        <div className="w-8 h-8 border-2 border-[#E2DACB] border-t-[#C26D2D] rounded-full animate-spin mx-auto" />
                        <p className="mt-4 text-sm text-[#6E675C]">
                            Loading your dashboard...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-7xl mx-auto">
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                    <p className="text-sm font-medium text-red-700">{error}</p>
                    <button
                        type="button"
                        onClick={loadDashboard}
                        className="mt-4 px-4 py-2 text-sm font-medium bg-[#112925] text-white rounded-xl hover:bg-[#1A3D37]"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (!dashboard) {
        return (
            <div className="max-w-7xl mx-auto">
                <div className="rounded-2xl border border-[#E7E1D5] bg-white p-8 text-center">
                    <p className="text-[#6E675C]">No dashboard data available.</p>
                </div>
            </div>
        );
    }

    const formattedReturnDeadline = dashboard.stats.returnDeadline
        ? new Date(dashboard.stats.returnDeadline).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
          })
        : "No deadline";

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <section>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C26D2D]">
                    Student Portal
                </p>
                <h1 className="mt-1 font-display text-3xl font-semibold text-[#1A1917]">
                    {getGreeting()}
                </h1>
                <p className="mt-1 text-sm text-[#6E675C]">
                    Here&apos;s an overview of your library account.
                </p>
            </section>

            {/* Search */}
            <section>
                <form
                    className="relative max-w-2xl"
                    onSubmit={(event) => {
                        event.preventDefault();
                        navigate(`/student/books?search=${encodeURIComponent(query.trim())}`);
                    }}
                >
                    <input
                        type="text"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search books by title, author or ISBN..."
                        className="w-full px-4 py-3 pl-11 bg-white border border-[#E2DACB] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#112925]/25 focus:border-[#112925] shadow-xs"
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8E8678]">
                        🔍
                    </span>
                </form>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                <StatCard
                    title="Currently Borrowed"
                    value={dashboard.stats.borrowedBooksCount}
                    description="Books currently with you"
                />
                <StatCard
                    title="Return Deadline"
                    value={formattedReturnDeadline}
                    description="Next return deadline"
                />
                <StatCard
                    title="Fine Pending"
                    value={`₹${dashboard.stats.pendingFineAmount}`}
                    description="Outstanding library fine"
                />
            </section>

            {/* Currently Borrowed */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="font-display text-xl font-semibold text-[#1A1917]">
                            Currently Borrowed
                        </h2>
                        <p className="mt-0.5 text-sm text-[#6E675C]">
                            Books currently issued to you.
                        </p>
                    </div>
                    <Link
                        to="/student/borrow"
                        className="text-sm font-semibold text-[#C26D2D] hover:underline"
                    >
                        View all
                    </Link>
                </div>

                {dashboard.borrowedBooks.length === 0 ? (
                    <div className="bg-white border border-[#E7E1D5] rounded-2xl p-8 text-center">
                        <p className="text-[#4A443B]">
                            You don&apos;t have any borrowed books.
                        </p>
                        <p className="mt-1 text-sm text-[#8E8678]">
                            Books you borrow will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                        {dashboard.borrowedBooks.map((book) => (
                            <BorrowedBookCard key={book.borrowId} book={book} />
                        ))}
                    </div>
                )}
            </section>

            {/* Recently Added Books */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="font-display text-xl font-semibold text-[#1A1917]">
                            Recently Added Books
                        </h2>
                        <p className="mt-0.5 text-sm text-[#6E675C]">
                            Explore the latest additions to the library shelves.
                        </p>
                    </div>
                    <Link
                        to="/student/books"
                        className="text-sm font-semibold text-[#C26D2D] hover:underline"
                    >
                        View all
                    </Link>
                </div>

                {dashboard.latestArrivals.length === 0 ? (
                    <div className="bg-white border border-[#E7E1D5] rounded-2xl p-8 text-center">
                        <p className="text-[#6E675C]">No recently added books.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                        {dashboard.latestArrivals.map((book) => (
                            <Link
                                key={book.bookId}
                                to={`/student/books/${book.bookId}`}
                                className="group bg-white border border-[#E7E1D5] rounded-2xl overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition"
                            >
                                <BookCover
                                    title={book.title}
                                    author={book.author}
                                    isbn={book.isbn}
                                    category={book.category}
                                    coverImage={book.coverImage}
                                    className="h-48 w-full"
                                    compact
                                />
                                <div className="p-4">
                                    <h3 className="font-display font-semibold text-[#1A1917] line-clamp-1 group-hover:text-[#112925]">
                                        {book.title}
                                    </h3>
                                    <p className="mt-1 text-xs text-[#6E675C] line-clamp-1">
                                        {book.author}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}