import { useEffect, useState } from "react";
import { getMyBorrowedBooks, type BorrowedBook } from "../../api/borrow.api";
import { getFineHistory, type Fine } from "../../api/fine.api";
import { apiError } from "../../api/axios";
import { ErrorBlock, LoadingBlock, secondaryButtonClass } from "../../components/ui/Feedback";
import { formatDate, formatMoney } from "../../lib/format";

export default function StudentFines() {
    const [loans, setLoans] = useState<BorrowedBook[]>([]);
    const [history, setHistory] = useState<Fine[]>([]);
    const [page, setPage] = useState(1);
    const [attempt, setAttempt] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError("");
        Promise.all([getMyBorrowedBooks(), getFineHistory({ page, limit: 10 })])
            .then(([books, fines]) => {
                if (!active) return;
                setLoans(books.data.filter(book => new Date(book.dueDate).getTime() < Date.now()));
                setHistory(fines.data);
            })
            .catch(caught => { if (active) setError(apiError(caught, "Unable to load fines.")); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [page, attempt]);

    if (loading) return <LoadingBlock label="Loading your fines…" />;
    if (error) return <ErrorBlock message={error} onRetry={() => setAttempt(attempt + 1)} />;
    return <div className="max-w-4xl mx-auto space-y-6">
        <header><h1 className="font-display text-3xl font-semibold">My fines</h1>
            <p className="mt-2 text-sm text-stone-600">Late fees accrue at ₹10 per day after a five-day grace period. The library finalizes the charge when you return the book.</p>
        </header>
        <section className="rounded-2xl bg-white border border-stone-200 p-6">
            <h2 className="font-display text-xl">Overdue loans</h2>
            {loans.length === 0 && <p className="mt-3 text-sm text-stone-600">You have no overdue loans.</p>}
            {loans.map(book => <article key={book.borrowId} className="mt-4 border-t border-stone-200 pt-4 flex flex-wrap justify-between gap-2">
                <div><h3 className="font-semibold">{book.title}</h3><p className="text-sm text-stone-600">Due {formatDate(book.dueDate)}</p></div>
                <p className="text-sm font-medium text-amber-900">{book.estimatedFine ? `Accruing · ${formatMoney(book.estimatedFine)}` : "Within grace period · ₹0"}</p>
            </article>)}
        </section>
        <section className="rounded-2xl bg-white border border-stone-200 p-6">
            <h2 className="font-display text-xl">Recorded charges</h2>
            {history.length === 0 && <p className="mt-3 text-sm text-stone-600">No charges on this page.</p>}
            {history.map(fine => <article key={fine._id} className="mt-4 border-t border-stone-200 pt-4 flex justify-between gap-3">
                <div><h3 className="font-semibold">{fine.reason}</h3><p className="text-sm text-stone-600">{fine.createdAt && formatDate(fine.createdAt)}</p></div>
                <p className="text-sm capitalize">{formatMoney(fine.amount)} · {fine.status}</p>
            </article>)}
            {(page > 1 || history.length === 10) && <div className="mt-4 flex gap-2">
                <button className={secondaryButtonClass} disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
                <button className={secondaryButtonClass} disabled={history.length < 10} onClick={() => setPage(page + 1)}>Next</button>
            </div>}
        </section>
    </div>;
}
