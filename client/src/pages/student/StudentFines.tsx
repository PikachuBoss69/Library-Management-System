import { useEffect, useState } from "react";
import { getMyBorrowHistory, type BorrowedBook } from "../../api/borrow.api";
import { getFineByBorrow, type Fine } from "../../api/fine.api";
import { apiError } from "../../api/axios";
import { ErrorBlock, LoadingBlock, Notice, secondaryButtonClass } from "../../components/ui/Feedback";
import { formatDate, formatMoney } from "../../lib/format";

export default function StudentFines() {
    const [books, setBooks] = useState<BorrowedBook[]>([]);
    const [fines, setFines] = useState<Record<string, Fine | "none">>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        getMyBorrowHistory()
            .then((result) => setBooks(result.data || []))
            .catch((caught) => setError(apiError(caught, "Unable to load your borrow history.")))
            .finally(() => setLoading(false));
    }, []);

    async function checkFine(borrowId: string) {
        setError("");
        try {
            const result = await getFineByBorrow(borrowId);
            setFines((current) => ({ ...current, [borrowId]: result.data }));
        } catch (caught) {
            const message = apiError(caught, "No fine on this borrow.");
            if (message.toLowerCase().includes("not found")) {
                setFines((current) => ({ ...current, [borrowId]: "none" }));
                return;
            }
            setError(message);
        }
    }

    if (loading) return <LoadingBlock label="Loading your borrows..." />;
    if (error && books.length === 0) return <ErrorBlock message={error} />;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <section>
                <p className="text-sm text-gray-500">Student Portal</p>
                <h1 className="mt-1 text-2xl font-semibold text-gray-900">Fines</h1>
                <p className="mt-1 text-sm text-gray-500">
                    A fine is created when a book is returned late or reported lost. Payments are recorded at the desk.
                </p>
            </section>

            {error && <Notice tone="error">{error}</Notice>}

            {books.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-600">
                    You have no borrow records yet.
                </div>
            ) : (
                books.map((book) => {
                    const fine = fines[book.borrowId];
                    return (
                        <article key={book.borrowId} className="bg-white border border-gray-200 rounded-xl p-5">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <h2 className="font-medium text-gray-900">{book.title}</h2>
                                    <p className="text-sm text-gray-500">
                                        Due {formatDate(book.dueDate)}
                                        {book.status ? ` · ${book.status}` : ""}
                                    </p>
                                </div>
                                <button type="button" className={secondaryButtonClass} onClick={() => checkFine(book.borrowId)}>
                                    Check fine
                                </button>
                            </div>
                            {fine === "none" && (
                                <p className="mt-3 text-sm text-gray-600">No fine is attached to this borrow.</p>
                            )}
                            {fine && fine !== "none" && (
                                <p className="mt-3 text-sm text-gray-800">
                                    {formatMoney(fine.amount)} · {fine.reason} · {fine.status}
                                </p>
                            )}
                        </article>
                    );
                })
            )}
        </div>
    );
}
