import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import StatCard from "../../components/student/StatCard";
import BorrowedBookCard from "../../components/student/BorrowBookCard";
import DashboardHeader from "./DashboardHeader";
import ReadingShelf from "./ReadingShelf";
import { useAuth } from "../../auth/AuthContext";
import { ErrorBlock, LoadingBlock } from "../../components/ui/Feedback";
import { formatDate, formatMoney } from "../../lib/format";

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
    const { user } = useAuth();
    const [overdueOnly, setOverdueOnly] = useState(false);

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

    if (loading) return <LoadingBlock label="Loading your desk…" />;
    if (error || !dashboard || !user) return <ErrorBlock message={error || "Unable to load your desk."} onRetry={loadDashboard} />;

    const loans = [...dashboard.borrowedBooks].sort((a, b) => Date.parse(a.dueDate) - Date.parse(b.dueDate));
    const overdue = loans.filter(book => Date.parse(book.dueDate) < Date.now());
    const visible = overdueOnly ? overdue : loans;
    const fines = dashboard.stats.pendingFineAmount + loans.reduce((sum, book) => sum + (book.estimatedFine ?? 0), 0);
    return <div className="library-dashboard max-w-7xl mx-auto space-y-6">
        <DashboardHeader title={getGreeting()} role="student" books={dashboard.latestArrivals}>
            <form role="search" className="desk-search" onSubmit={event => {
                event.preventDefault();
                navigate(`/student/books?search=${encodeURIComponent(query.trim())}`);
            }}>
                <input aria-label="Search the catalog" placeholder="Title, author or ISBN" value={query} onChange={event => setQuery(event.target.value)} />
                <button>Search</button>
            </form>
        </DashboardHeader>
        <section className="grid sm:grid-cols-3 gap-3" aria-label="Account overview">
            <Link to="/student/borrow"><StatCard title="On loan" value={dashboard.stats.borrowedBooksCount} description="Open borrowed books" /></Link>
            <a href="#return-planner"><StatCard title="Next return" value={loans[0] ? formatDate(loans[0].dueDate) : "No deadline"} description="View return planner" /></a>
            <Link to="/student/fines"><StatCard title="Library fines" value={formatMoney(fines)} description="Review pending and accruing charges" /></Link>
        </section>
        <section className="desk-panel scroll-mt-20" id="return-planner">
            <div className="desk-section-heading"><h2>Return planner</h2><Link to="/student/history">Borrow history</Link></div>
            <div className="desk-switch" role="group" aria-label="Filter loans">
                <button aria-pressed={!overdueOnly} onClick={() => setOverdueOnly(false)}>All loans ({loans.length})</button>
                <button aria-pressed={overdueOnly} onClick={() => setOverdueOnly(true)}>Overdue ({overdue.length})</button>
            </div>
            {visible.length ? <div className="grid xl:grid-cols-2 gap-3 mt-4" key={String(overdueOnly)}>
                {visible.map(book => <BorrowedBookCard key={book.borrowId} book={book} />)}
            </div> : <p className="desk-empty">{overdueOnly ? "You have no overdue loans." : "You have no books on loan."}</p>}
        </section>
        <ReadingShelf key={user.userId} userId={user.userId} arrivals={dashboard.latestArrivals} />
    </div>;
}
