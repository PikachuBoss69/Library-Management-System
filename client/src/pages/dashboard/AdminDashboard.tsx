import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatCard from "../../components/student/StatCard";
import {
    getAdminDashboard,
    type AdminDashboardData,
} from "../../api/dashboard.api";
import { apiError } from "../../api/axios";
import { ErrorBlock, LoadingBlock } from "../../components/ui/Feedback";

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
                <p className="text-sm text-gray-500">Admin Portal</p>
                <h1 className="mt-1 text-2xl font-semibold text-gray-900">Library overview</h1>
                <p className="mt-1 text-sm text-gray-500">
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
                <h2 className="text-lg font-semibold text-gray-900">Latest arrivals</h2>
                {dashboard.latestArrivals.length === 0 ? (
                    <div className="mt-4 bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-600">
                        No books have been added yet.
                    </div>
                ) : (
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {dashboard.latestArrivals.map((book) => (
                            <Link
                                key={book.bookId}
                                to={`/admin/books/${book.bookId}`}
                                className="bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300"
                            >
                                <p className="font-medium text-gray-900">{book.title}</p>
                                <p className="mt-1 text-sm text-gray-500">{book.author}</p>
                                <p className="mt-3 text-xs text-gray-500">
                                    {book.availableCopies} available · {book.language}
                                </p>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            <section className="flex flex-wrap gap-3">
                <Link to="/admin/books" className="px-4 py-2.5 bg-slate-900 text-white text-sm rounded-lg">
                    Manage books
                </Link>
                <Link to="/admin/staff" className="px-4 py-2.5 bg-white border border-gray-200 text-sm rounded-lg">
                    Register staff
                </Link>
                <Link to="/admin/fines" className="px-4 py-2.5 bg-white border border-gray-200 text-sm rounded-lg">
                    Review fines
                </Link>
            </section>
        </div>
    );
}
