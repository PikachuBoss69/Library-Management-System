import { useNavigate } from "react-router-dom";
import { Book } from "../../api/book.api";
import { useAuth } from "../../auth/AuthContext";
import BookCover from "../ui/BookCover";

interface BookCardProps {
    book: Book;
}

export default function BookCard({ book }: BookCardProps) {
    const navigate = useNavigate();
    const { user } = useAuth();

    const isAvailable = book.availableCopies > 0;
    const base =
        user?.role === "admin"
            ? "/admin"
            : user?.role === "librarian"
                ? "/librarian"
                : "/student";

    const year = new Date(book.publicationYear).getFullYear();

    const handleViewDetails = () => {
        navigate(`${base}/books/${book._id}`);
    };

    return (
        <article
            onClick={handleViewDetails}
            className="group h-full bg-white border border-[#E7E1D5] rounded-2xl overflow-hidden hover:shadow-lg hover:-translate-y-0.5 hover:border-[#D5CBB8] transition-all duration-200 flex flex-col cursor-pointer"
        >
            {/* Book Cover Thumbnail */}
            <div className="relative h-56 shrink-0 overflow-hidden bg-[#EFECE4]">
                <BookCover
                    title={book.title}
                    author={book.author}
                    isbn={book.isbn}
                    category={book.category}
                    coverImage={book.coverImage}
                    className="h-full w-full"
                    compact
                />

                <span
                    className={`absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-sm backdrop-blur-sm ${
                        isAvailable
                            ? "bg-emerald-900/85 text-emerald-50"
                            : "bg-red-900/85 text-red-50"
                    }`}
                >
                    {isAvailable
                        ? `${book.availableCopies} available`
                        : "Checked out"}
                </span>
            </div>

            {/* Book Information */}
            <div className="p-4 flex flex-col flex-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#C26D2D]">
                    <span className="truncate">{book.category}</span>
                    {!Number.isNaN(year) && (
                        <span className="text-[#8E8678] font-medium shrink-0">{year}</span>
                    )}
                </div>

                <h3 className="mt-1.5 font-display text-base font-semibold text-[#1A1917] line-clamp-2 leading-snug group-hover:text-[#112925]">
                    {book.title}
                </h3>

                <p className="mt-1 text-xs text-[#6E675C] line-clamp-1">
                    {book.author}
                </p>

                <div className="mt-auto pt-3.5 mt-3 border-t border-[#F0EAE0] flex items-center justify-between text-xs text-[#787064]">
                    <span>{book.language}</span>
                    <span>
                        {book.availableCopies} / {book.totalCopies} copies
                    </span>
                </div>
            </div>
        </article>
    );
}