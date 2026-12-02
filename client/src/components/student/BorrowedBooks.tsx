import { LoadingBlock, ErrorBlock } from "../ui/Feedback";
import { useEffect, useState } from "react";

import BorrowedBookCard from "../../components/student/BorrowBookCard";
import { getBorrowedBooks, BorrowedBook } from "../../api/student.api";

export default function BorrowedBooks() {
    const [books, setBooks] = useState<BorrowedBook[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function fetchBorrowedBooks() {
        const result = await getBorrowedBooks();
        return result;
    }

    async function loadBorrowedBooks() {
        try {
            setLoading(true);
            setError("");

            const result = await fetchBorrowedBooks();

            if (result.success === true) {
                setBooks(result.data);
            } else {
                setError(result.message || "Unable to load borrowed books.");
            }
        } catch (err) {
            console.error(err);
            setError("Unable to load borrowed books.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadBorrowedBooks();
    }, []);

    if (loading) return <LoadingBlock label="Loading your loans…" />;
    if (error) return <ErrorBlock message={error} onRetry={loadBorrowedBooks} />;

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <section>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C26D2D]">
                    Student Portal
                </p>
                <h1 className="mt-1 font-display text-3xl font-semibold text-[#1A1917]">
                    Borrowed Books
                </h1>
                <p className="mt-1 text-sm text-[#6E675C]">
                    Books currently issued to you.
                </p>
            </section>

            {books.length === 0 ? (
                <div className="rounded-2xl border border-[#E7E1D5] bg-white p-10 text-center">
                    <p className="text-[#4A443B]">
                        You don&apos;t have any borrowed books.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {books.map((book) => (
                        <BorrowedBookCard key={book.borrowId} book={book} />
                    ))}
                </div>
            )}
        </div>
    );
}