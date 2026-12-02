import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatCard from "../../components/student/StatCard";
import {
    getLibrarianDashboard,
    type LibrarianDashboardData,
} from "../../api/dashboard.api";
import { apiError } from "../../api/axios";
import { ErrorBlock, LoadingBlock, buttonClass, secondaryButtonClass } from "../../components/ui/Feedback";
import { formatDate } from "../../lib/format";

export default function LibrarianDashboard() {
    const [dashboard, setDashboard] = useState<LibrarianDashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function load() {
        try {
            setLoading(true);
            setError("");
            const result = await getLibrarianDashboard();
            if (result.status === "Success") {
                setDashboard(result.data);
            } else {
                setError(result.message || "Unable to load dashboard.");
            }
        } catch (caught) {
            setError(apiError(caught, "Unable to load the librarian dashboard."));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    if (loading) return <LoadingBlock label="Loading librarian dashboard..." />;
    if (error) return <ErrorBlock message={error} onRetry={load} />;
    if (!dashboard) return <ErrorBlock message="No dashboard data available." />;

    const stats = dashboard.stats;

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <section>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C26D2D]">
                    Librarian Portal
                </p>
                <h1 className="mt-1 font-display text-3xl font-semibold text-[#1A1917]">
                    Circulation desk
                </h1>
                <p className="mt-1 text-sm text-[#6E675C]">
                    Issue books, take returns, and watch overdue copies.
                </p>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard title="Titles" value={stats.totalBooks} description="Catalogue records" />
                <StatCard title="Copies" value={stats.totalCopies} description="Physical copies" />
                <StatCard title="Issued" value={stats.issuedCopies} description="Copies out right now" />
                <StatCard title="Overdue" value={stats.overdueBooks} description="Past the due date" />
                <StatCard title="Borrowed today" value={stats.todaysBorrows} description="Issued since midnight" />
                <StatCard title="Returned today" value={stats.todaysReturns} description="Returned since midnight" />
                <StatCard title="Pending fines" value={stats.pendingFines} description="Unsettled fine records" />
                <StatCard title="Lost" value={stats.lostBooks} description="Copies marked lost" />
            </section>

            <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <BorrowList
                    title="Borrowed today"
                    empty="No books have been issued today."
                    rows={dashboard.todaysBorrowed}
                />
                <BorrowList
                    title="Recently borrowed"
                    empty="No recent issues."
                    rows={dashboard.recentlyBorrowed}
                />
            </section>

            <section className="flex flex-wrap gap-3">
                <Link to="/librarian/circulation" className={buttonClass}>
                    Issue or return
                </Link>
                <Link to="/librarian/overdue" className={secondaryButtonClass}>
                    Review overdue
                </Link>
            </section>
        </div>
    );
}

function BorrowList({
    title,
    empty,
    rows,
}: {
    title: string;
    empty: string;
    rows: LibrarianDashboardData["todaysBorrowed"];
}) {
    return (
        <div>
            <h2 className="font-display text-xl font-semibold text-[#1A1917]">{title}</h2>
            {rows.length === 0 ? (
                <div className="mt-4 bg-white border border-[#E7E1D5] rounded-2xl p-8 text-center text-[#6E675C]">
                    {empty}
                </div>
            ) : (
                <div className="mt-4 space-y-3">
                    {rows.map((row) => (
                        <div key={row.borrowId} className="bg-white border border-[#E7E1D5] rounded-2xl p-4 shadow-xs">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="font-medium text-[#1A1917]">{row.title}</p>
                                    <p className="text-sm text-[#6E675C]">{row.author}</p>
                                    <p className="mt-2 text-xs text-[#8E8678]">
                                        {row.userName || row.userId}
                                        {row.rollNumber ? ` · ${row.rollNumber}` : ""}
                                    </p>
                                </div>
                                <p className="text-xs font-medium text-[#C26D2D] shrink-0">
                                    Due {formatDate(row.dueDate)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
