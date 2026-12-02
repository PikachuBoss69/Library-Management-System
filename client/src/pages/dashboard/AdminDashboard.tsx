import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatCard from "../../components/student/StatCard";
import BookCover from "../../components/ui/BookCover";
import {
    getAdminDashboard,
    type AdminDashboardData,
} from "../../api/dashboard.api";
import { apiError } from "../../api/axios";
import { ErrorBlock, LoadingBlock, buttonClass, secondaryButtonClass } from "../../components/ui/Feedback";

export default function AdminDashboard() {
    const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function load() {
        try {
            setLoading(true);
            setError("");
            const result = await getAdminDashboard();
            if (result.status === "Success") {
                setDashboard(result.data);
            } else {
                setError(result.message || "Unable to load dashboard.");
            }
        } catch (caught) {
            setError(apiError(caught, "Unable to load the admin dashboard."));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    if (loading) return <LoadingBlock label="Loading admin dashboard..." />;
    if (error) return <ErrorBlock message={error} onRetry={load} />;
    if (!dashboard) return <ErrorBlock message="No dashboard data available." />;

    const stats = dashboard.stats;

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <section>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C26D2D]">
                    Admin Portal
                </p>
                <h1 className="mt-1 font-display text-3xl font-semibold text-[#1A1917]">
                    Library overview
                </h1>
                <p className="mt-1 text-sm text-[#6E675C]">
                    Catalogue, circulation, fines, and staff accounts.
                </p>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard title="Titles" value={stats.totalBooks} description="Books in the catalogue" />
                <StatCard title="Copies" value={stats.totalCopies} description="Physical copies" />
                <StatCard title="Issued" value={stats.issuedCopies} description="Currently borrowed" />
                <StatCard title="Lost copies" value={stats.lostCopies} description="Marked lost" />
                <StatCard title="Pending fines" value={stats.pendingFines} description="Waiting to be settled" />
                <StatCard title="Students" value={stats.totalStudents} description="Registered students" />
                <StatCard title="Librarians" value={stats.totalLibrarians} description="Active librarian accounts" />
                <StatCard
                    title="New titles"
                    value={dashboard.latestArrivals.length}
                    description="Shown in latest arrivals"
                />
            </section>

            <section>
                <h2 className="font-display text-xl font-semibold text-[#1A1917]">
                    Latest arrivals
                </h2>
                {dashboard.latestArrivals.length === 0 ? (
                    <div className="mt-4 bg-white border border-[#E7E1D5] rounded-2xl p-8 text-center text-[#6E675C]">
                        No books have been added yet.
                    </div>
                ) : (
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                        {dashboard.latestArrivals.map((book) => (
                            <Link
                                key={book.bookId}
                                to={`/admin/books/${book.bookId}`}
                                className="group bg-white border border-[#E7E1D5] rounded-2xl overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition"
                            >
                                <BookCover
                                    title={book.title}
                                    author={book.author}
                                    isbn={book.isbn}
                                    category={book.category}
                                    coverImage={book.coverImage}
                                    className="h-44 w-full"
                                    compact
                                />
                                <div className="p-3.5">
                                    <p className="font-display font-semibold text-sm text-[#1A1917] line-clamp-1">
                                        {book.title}
                                    </p>
                                    <p className="mt-0.5 text-xs text-[#6E675C] line-clamp-1">
                                        {book.author}
                                    </p>
                                    <p className="mt-2 text-[11px] text-[#8E8678]">
                                        {book.availableCopies} available · {book.language}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            <section className="flex flex-wrap gap-3">
                <Link to="/admin/books" className={buttonClass}>
                    Manage books
                </Link>
                <Link to="/admin/staff" className={secondaryButtonClass}>
                    Register staff
                </Link>
                <Link to="/admin/fines" className={secondaryButtonClass}>
                    Review fines
                </Link>
            </section>
        </div>
    );
}
