import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getBook, type Book } from "../../api/book.api";
import { apiError } from "../../api/axios";
import { ErrorBlock, LoadingBlock } from "../ui/Feedback";
import { useAuth } from "../../auth/AuthContext";

export default function BookDetails() {
    const { bookId, id } = useParams();
    const resolvedId = bookId || id;
    const navigate = useNavigate();
    const { user } = useAuth();
    const [book, setBook] = useState<Book | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!resolvedId) return;

        getBook(resolvedId)
            .then((result) => setBook(result.data))
            .catch((caught) => setError(apiError(caught, "Unable to load this book.")))
            .finally(() => setLoading(false));
    }, [resolvedId]);

    if (loading) return <LoadingBlock label="Loading book..." />;
    if (error || !book) {
        return <ErrorBlock message={error || "Book not found."} onRetry={() => navigate(-1)} />;
    }

    const year = new Date(book.publicationYear).getFullYear();
    const canManage = user?.role === "librarian" || user?.role === "admin";

    return (
        <div className="max-w-5xl mx-auto">
            <button type="button" onClick={() => navigate(-1)} className="mb-6 text-sm text-gray-600 hover:text-gray-900">
                ← Back
            </button>

            <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 grid md:grid-cols-[220px_1fr] gap-8">
                <div className="h-64 bg-gray-100 rounded-xl flex items-center justify-center text-5xl">
                    📖
                </div>

                <div>
                    <p className="text-sm text-gray-500">{book.category}</p>
                    <h1 className="mt-1 text-3xl font-semibold text-gray-900">{book.title}</h1>
                    <p className="mt-2 text-gray-500">by {book.author}</p>

                    <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <dt className="text-gray-400">ISBN</dt>
                            <dd className="text-gray-800">{book.isbn}</dd>
                        </div>
                        <div>
                            <dt className="text-gray-400">Language</dt>
                            <dd className="text-gray-800">{book.language}</dd>
                        </div>
                        <div>
                            <dt className="text-gray-400">Published</dt>
                            <dd className="text-gray-800">{Number.isNaN(year) ? "—" : year}</dd>
                        </div>
                        <div>
                            <dt className="text-gray-400">Copies</dt>
                            <dd className="text-gray-800">{book.availableCopies} available / {book.totalCopies}</dd>
                        </div>
                    </dl>

                    {book.description && (
                        <p className="mt-6 text-gray-700 leading-relaxed">{book.description}</p>
                    )}

                    <p className="mt-6 text-sm text-gray-500">
                        {book.availableCopies > 0
                            ? "Copies are available. Ask the circulation desk to issue one."
                            : "No copies are available right now."}
                    </p>

                    {canManage && (
                        <p className="mt-2 text-sm text-gray-500">
                            Issue this title from the circulation page using a copy id.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
