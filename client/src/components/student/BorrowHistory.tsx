import { useEffect, useState } from "react";
import { getMyBorrowHistory, type BorrowedBook } from "../../api/borrow.api";
import { apiError } from "../../api/axios";
import { ErrorBlock, LoadingBlock } from "../ui/Feedback";
import { formatDate } from "../../lib/format";

export default function BorrowHistory() {
    const [books, setBooks] = useState<BorrowedBook[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    function load() {
        setLoading(true);
        setError("");
        getMyBorrowHistory()
            .then((result) => setBooks(result.data || []))
            .catch((caught) => setError(apiError(caught, "Unable to load borrow history.")))
            .finally(() => setLoading(false));
    }

    useEffect(() => {
        load();
    }, []);

    if (loading) return <LoadingBlock label="Loading your history..." />;
    if (error) return <ErrorBlock message={error} onRetry={load} />;

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <section>
                <p className="text-sm text-gray-500">Student Portal</p>
                <h1 className="mt-1 text-2xl font-semibold text-gray-900">Borrow history</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Issued, returned, and lost books on your account.
                </p>
            </section>

            {books.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-600">
                    You have not borrowed any books yet.
                </div>
            ) : (
                <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="text-left text-gray-500 border-b border-gray-100">
                            <tr>
                                <th className="px-4 py-3 font-medium">Book</th>
                                <th className="px-4 py-3 font-medium">Accession</th>
                                <th className="px-4 py-3 font-medium">Borrowed</th>
                                <th className="px-4 py-3 font-medium">Due</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {books.map((book) => (
                                <tr key={book.borrowId} className="border-b border-gray-50">
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-gray-900">{book.title}</p>
                                        <p className="text-gray-500">{book.author}</p>
                                    </td>
                                    <td className="px-4 py-3 text-gray-700">{book.accessionNumber}</td>
                                    <td className="px-4 py-3 text-gray-700">{formatDate(book.borrowedOn)}</td>
                                    <td className="px-4 py-3 text-gray-700">{formatDate(book.dueDate)}</td>
                                    <td className="px-4 py-3 capitalize text-gray-700">{book.status || "issued"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
