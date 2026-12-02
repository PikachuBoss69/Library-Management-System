import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getBook, type Book } from "../../api/book.api";
import { getCopiesByBook, type BookCopy } from "../../api/bookCopy.api";
import { apiError } from "../../api/axios";
import { ErrorBlock, LoadingBlock } from "../ui/Feedback";
import { useAuth } from "../../auth/AuthContext";
import BookCover from "../ui/BookCover";

export default function BookDetails() {
    const { bookId, id } = useParams();
    const resolvedId = bookId || id;
    const navigate = useNavigate();
    const { user } = useAuth();
    const [book, setBook] = useState<Book | null>(null);
    const [copies, setCopies] = useState<BookCopy[]>([]);
    const [copiedId, setCopiedId] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!resolvedId) return;

        Promise.all([
            getBook(resolvedId),
            getCopiesByBook(resolvedId).catch(() => ({ data: [] as BookCopy[] })),
        ])
            .then(([bookRes, copiesRes]) => {
                setBook(bookRes.data);
                setCopies(copiesRes.data || []);
            })
            .catch((caught) => setError(apiError(caught, "Unable to load this book.")))
            .finally(() => setLoading(false));
    }, [resolvedId]);

    if (loading) return <LoadingBlock label="Loading book..." />;
    if (error || !book) {
        return <ErrorBlock message={error || "Book not found."} onRetry={() => navigate(-1)} />;
    }

    const year = new Date(book.publicationYear).getFullYear();
    const canManage = user?.role === "librarian" || user?.role === "admin";

    function copyToClipboard(value: string) {
        navigator.clipboard?.writeText(value);
        setCopiedId(value);
        setTimeout(() => setCopiedId(""), 1800);
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B5449] hover:text-[#1A1917] cursor-pointer"
            >
                ← Back to catalogue
            </button>

            <div className="bg-white border border-[#E7E1D5] rounded-2xl p-6 md:p-8 grid md:grid-cols-[240px_1fr] gap-8 shadow-xs">
                <div className="rounded-xl overflow-hidden shadow-md border border-[#E7E1D5] h-80">
                    <BookCover
                        title={book.title}
                        author={book.author}
                        isbn={book.isbn}
                        category={book.category}
                        coverImage={book.coverImage}
                        className="h-full w-full"
                    />
                </div>

                <div className="flex flex-col">
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#C26D2D]">
                            {book.category}
                        </span>
                        <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                book.availableCopies > 0
                                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                    : "bg-red-50 text-red-800 border border-red-200"
                            }`}
                        >
                            {book.availableCopies > 0 ? "Available" : "All copies issued"}
                        </span>
                    </div>

                    <h1 className="mt-2 font-display text-3xl font-semibold text-[#1A1917] leading-tight">
                        {book.title}
                    </h1>
                    <p className="mt-1.5 text-base text-[#6E675C]">by {book.author}</p>

                    <dl className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[#F0EAE0] text-sm">
                        <div>
                            <dt className="text-xs text-[#8E8678]">ISBN</dt>
                            <dd className="mt-0.5 font-medium text-[#1A1917]">{book.isbn}</dd>
                        </div>
                        <div>
                            <dt className="text-xs text-[#8E8678]">Language</dt>
                            <dd className="mt-0.5 font-medium text-[#1A1917]">{book.language}</dd>
                        </div>
                        <div>
                            <dt className="text-xs text-[#8E8678]">Published</dt>
                            <dd className="mt-0.5 font-medium text-[#1A1917]">
                                {Number.isNaN(year) ? "—" : year}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-[#8E8678]">Copies</dt>
                            <dd className="mt-0.5 font-medium text-[#1A1917]">
                                {book.availableCopies} available / {book.totalCopies}
                            </dd>
                        </div>
                    </dl>

                    {book.description && (
                        <p className="mt-5 text-sm text-[#3B362E] leading-relaxed">
                            {book.description}
                        </p>
                    )}

                    <div className="mt-auto pt-5">
                        <p className="text-sm text-[#6E675C]">
                            {book.availableCopies > 0
                                ? "Physical copies are on the shelf. Visit the circulation desk with a Copy ID to borrow."
                                : "All physical copies are currently checked out."}
                        </p>
                        {canManage && (
                            <p className="mt-1 text-xs text-[#8E8678]">
                                Staff tip: Copy any available Copy ID below and paste it on the Issue & return page.
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Physical Copies List */}
            {copies.length > 0 && (
                <section className="bg-white border border-[#E7E1D5] rounded-2xl overflow-hidden shadow-xs">
                    <div className="px-6 py-4 border-b border-[#F0EAE0] flex items-center justify-between">
                        <h2 className="font-display text-lg font-semibold text-[#1A1917]">
                            Physical Copies ({copies.length})
                        </h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-left text-xs uppercase tracking-wider text-[#787064] bg-[#FAF8F4] border-b border-[#E7E1D5]">
                                <tr>
                                    <th className="px-6 py-3 font-semibold">Accession No.</th>
                                    <th className="px-6 py-3 font-semibold">Condition</th>
                                    <th className="px-6 py-3 font-semibold">Status</th>
                                    {canManage && <th className="px-6 py-3 font-semibold">Copy ID</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {copies.map((copy) => (
                                    <tr key={copy._id} className="border-b border-[#F4EFE4] last:border-b-0">
                                        <td className="px-6 py-3 font-medium text-[#1A1917]">
                                            {copy.accessionNumber}
                                        </td>
                                        <td className="px-6 py-3 capitalize text-[#5B5449]">
                                            {copy.condition}
                                        </td>
                                        <td className="px-6 py-3">
                                            <span
                                                className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                                                    copy.status === "available"
                                                        ? "bg-emerald-50 text-emerald-800"
                                                        : copy.status === "borrowed"
                                                            ? "bg-amber-50 text-amber-800"
                                                            : "bg-red-50 text-red-800"
                                                }`}
                                            >
                                                {copy.status}
                                            </span>
                                        </td>
                                        {canManage && (
                                            <td className="px-6 py-3">
                                                <button
                                                    type="button"
                                                    onClick={() => copyToClipboard(copy._id)}
                                                    className="inline-flex items-center gap-2 font-mono text-xs bg-[#F4EFE4] hover:bg-[#EAE2D1] px-2.5 py-1 rounded-lg text-[#2E2B26] cursor-pointer"
                                                >
                                                    <span>{copy._id}</span>
                                                    <span className="text-[#C26D2D] font-sans font-semibold">
                                                        {copiedId === copy._id ? "Copied" : "Copy"}
                                                    </span>
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
        </div>
    );
}
