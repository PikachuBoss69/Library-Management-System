import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import BookCard from "../../components/student/BookCard";
import {
    getAllBooks,
    seedBooksCatalog,
    Book,
} from "../../api/book.api";
import { useAuth } from "../../auth/AuthContext";
import { apiError } from "../../api/axios";
import { Notice, buttonClass, secondaryButtonClass } from "../ui/Feedback";

const CATEGORIES = [
    "",
    "Programming",
    "Database",
    "Networking",
    "Mathematics",
    "AI & Machine Learning",
    "System Design",
    "Science",
    "Literature",
];

export default function BrowseBooks() {
    const { user } = useAuth();
    const canSeed = user?.role === "admin" || user?.role === "librarian";

    const [books, setBooks] = useState<Book[]>([]);
    const [page, setPage] = useState(1);
    const [limit] = useState(12);
    const [totalPages, setTotalPages] = useState(1);
    const [totalBooks, setTotalBooks] = useState(0);

    const [params] = useSearchParams();
    const [searchInput, setSearchInput] = useState(params.get("search") ?? "");
    const [search, setSearch] = useState(params.get("search") ?? "");
    const [category, setCategory] = useState("");
    const [onlyAvailable, setOnlyAvailable] = useState(false);

    const [loading, setLoading] = useState(true);
    const [seeding, setSeeding] = useState(false);
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");

    async function loadBooks(targetPage = page, targetSearch = search, targetCategory = category) {
        try {
            setLoading(true);
            setError("");

            const result = await getAllBooks({
                page: targetPage,
                limit,
                search: targetSearch,
                category: targetCategory,
            });

            if (result.success) {
                setBooks(result.data);
                setTotalPages(Math.max(result.meta.pages || 1, 1));
                setTotalBooks(result.meta.total ?? result.data.length);
            } else {
                setError(result.message || "Unable to load books.");
            }
        } catch (caught) {
            console.error("Failed to load books:", caught);
            setError(apiError(caught, "Unable to load books. Please try again."));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadBooks(page, search, category);
    }, [page, search, category]);

    function handleSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    }

    function handleCategoryChange(value: string) {
        setCategory(value);
        setPage(1);
    }

    async function handleSeedCatalog() {
        setSeeding(true);
        setError("");
        setNotice("");
        try {
            const result = await seedBooksCatalog();
            setNotice(result.message);
            setPage(1);
            await loadBooks(1, search, category);
        } catch (caught) {
            setError(apiError(caught, "Unable to populate sample books."));
        } finally {
            setSeeding(false);
        }
    }

    function goToPage(pageNumber: number) {
        if (pageNumber < 1 || pageNumber > totalPages) {
            return;
        }
        setPage(pageNumber);
    }

    const visibleBooks = onlyAvailable
        ? books.filter((book) => book.availableCopies > 0)
        : books;

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto space-y-6">
                <section>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#C26D2D]">
                        Catalogue
                    </p>
                    <h1 className="mt-1 font-display text-3xl font-semibold text-[#1A1917]">
                        Browse Books
                    </h1>
                    <p className="mt-1 text-sm text-[#6E675C]">
                        Explore books available in the library.
                    </p>
                </section>

                <div className="rounded-2xl border border-[#E7E1D5] bg-white overflow-hidden">
                    <div className="relative h-80 flex flex-col items-center justify-center">
                        <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute top-12 left-[15%] w-20 h-5 bg-[#F4EFE4] rounded-full" />
                            <div className="absolute top-20 right-[18%] w-28 h-5 bg-[#F4EFE4] rounded-full" />
                        </div>

                        <div className="relative w-full max-w-2xl h-32 overflow-hidden">
                            <div className="absolute bottom-5 left-0 right-0 border-b-2 border-[#E7E1D5]" />
                            <div className="absolute bottom-7 animate-[run_2.5s_linear_infinite]">
                                <div className="relative flex items-end">
                                    <div className="relative">
                                        <div className="absolute -top-10 left-4 w-4 h-12 bg-[#112925] rounded-full rotate-[-12deg]" />
                                        <div className="absolute -top-11 left-10 w-4 h-13 bg-[#112925] rounded-full rotate-[12deg]" />
                                        <div className="w-20 h-16 bg-[#112925] rounded-[50%] relative">
                                            <div className="absolute -top-7 right-[-12px] w-14 h-14 bg-[#112925] rounded-full">
                                                <div className="absolute top-4 right-3 w-2 h-2 bg-white rounded-full" />
                                                <div className="absolute top-7 right-[-2px] w-2 h-2 bg-[#C26D2D] rounded-full" />
                                            </div>
                                            <div className="absolute -left-5 top-2 w-8 h-8 bg-[#112925] rounded-full" />
                                            <div className="absolute -bottom-3 left-5 w-7 h-4 bg-[#112925] rounded-full rotate-[-15deg]" />
                                            <div className="absolute bottom-2 right-[-7px] w-7 h-4 bg-[#112925] rounded-full rotate-[25deg]" />
                                        </div>
                                    </div>
                                    <div className="absolute -top-12 left-[-5px] rotate-[-5deg]">
                                        <div className="w-12 h-3 bg-[#C26D2D] rounded-sm mb-1 rotate-[-4deg]" />
                                        <div className="w-14 h-3 bg-[#E7B574] rounded-sm mb-1 rotate-[3deg]" />
                                        <div className="w-11 h-3 bg-[#24524A] rounded-sm rotate-[-2deg]" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="relative text-center mt-2">
                            <div className="flex items-center justify-center gap-2">
                                <p className="text-sm font-medium text-[#2E2B26]">
                                    Fetching the library shelves
                                </p>
                                <span className="flex gap-1">
                                    <span className="w-1 h-1 bg-[#C26D2D] rounded-full animate-bounce [animation-delay:0ms]" />
                                    <span className="w-1 h-1 bg-[#C26D2D] rounded-full animate-bounce [animation-delay:150ms]" />
                                    <span className="w-1 h-1 bg-[#C26D2D] rounded-full animate-bounce [animation-delay:300ms]" />
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-[#8E8678]">
                                Our little librarian is on the way 📚
                            </p>
                        </div>

                        <div className="relative mt-5 w-56 h-1.5 bg-[#F0EAE0] rounded-full overflow-hidden">
                            <div className="h-full w-1/3 bg-[#112925] rounded-full animate-[loading_1.5s_ease-in-out_infinite]" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error && books.length === 0) {
        return (
            <div className="max-w-7xl mx-auto">
                <div className="rounded-2xl border border-[#E7E1D5] bg-white p-10 text-center">
                    <p className="text-[#4A443B]">{error}</p>
                    <button
                        type="button"
                        onClick={() => loadBooks(page, search, category)}
                        className={`${buttonClass} mt-4`}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#C26D2D]">
                        Catalogue
                    </p>
                    <h1 className="mt-1 font-display text-3xl font-semibold text-[#1A1917]">
                        Browse Books
                    </h1>
                    <p className="mt-1 text-sm text-[#6E675C]">
                        Explore titles, preview editions, and check live copy availability.
                    </p>
                </div>

                {canSeed && (
                    <button
                        type="button"
                        onClick={handleSeedCatalog}
                        disabled={seeding}
                        className={secondaryButtonClass}
                    >
                        {seeding ? "Populating..." : "Populate sample catalog"}
                    </button>
                )}
            </section>

            {notice && <Notice tone="success">{notice}</Notice>}
            {error && <Notice tone="error">{error}</Notice>}

            {/* Search & Filters */}
            <section className="bg-white border border-[#E7E1D5] rounded-2xl p-4 space-y-4 shadow-xs">
                <form
                    onSubmit={handleSearch}
                    className="flex flex-col md:flex-row gap-3"
                >
                    <div className="relative flex-1">
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search by title, author, category, or ISBN..."
                            className="w-full px-4 py-2.5 bg-[#FAF8F4] border border-[#E2DACB] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#112925]/25 focus:border-[#112925]"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => setOnlyAvailable((prev) => !prev)}
                        className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition cursor-pointer ${
                            onlyAvailable
                                ? "bg-[#112925] text-white border-[#112925]"
                                : "bg-white text-[#4A443B] border-[#E2DACB] hover:bg-[#F6F2E9]"
                        }`}
                    >
                        {onlyAvailable ? "✓ Available only" : "Available only"}
                    </button>

                    <button type="submit" className={buttonClass}>
                        Search
                    </button>
                </form>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => {
                        const active = category === cat;
                        return (
                            <button
                                key={cat || "all"}
                                type="button"
                                onClick={() => handleCategoryChange(cat)}
                                className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                                    active
                                        ? "bg-[#C26D2D] text-white shadow-xs"
                                        : "bg-[#F4EFE4] text-[#4A443B] hover:bg-[#EAE2D1]"
                                }`}
                            >
                                {cat || "All Categories"}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Result information */}
            <div className="flex items-center justify-between text-sm text-[#6E675C]">
                <p>
                    Showing{" "}
                    <span className="font-semibold text-[#1A1917]">
                        {visibleBooks.length}
                    </span>{" "}
                    of {totalBooks} books
                </p>
                <p className="text-xs text-[#8E8678]">
                    Page {page} of {totalPages}
                </p>
            </div>

            {/* Books Grid */}
            {visibleBooks.length === 0 ? (
                <div className="rounded-2xl border border-[#E7E1D5] bg-white p-12 text-center">
                    <div className="text-4xl">📚</div>
                    <h2 className="mt-4 font-display text-lg font-semibold text-[#1A1917]">
                        No books found
                    </h2>
                    <p className="mt-1 text-sm text-[#6E675C]">
                        Try clearing your search filter or switching categories.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                    {visibleBooks.map((book) => (
                        <BookCard key={book._id} book={book} />
                    ))}
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                    <button
                        type="button"
                        disabled={page === 1}
                        onClick={() => goToPage(page - 1)}
                        className="px-3.5 py-2 text-sm bg-white border border-[#E2DACB] rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F6F2E9] cursor-pointer"
                    >
                        ← Previous
                    </button>

                    {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                        (pageNumber) => (
                            <button
                                key={pageNumber}
                                type="button"
                                onClick={() => goToPage(pageNumber)}
                                className={`w-9 h-9 rounded-xl text-sm font-medium cursor-pointer ${
                                    page === pageNumber
                                        ? "bg-[#112925] text-white"
                                        : "bg-white border border-[#E2DACB] text-[#4A443B] hover:bg-[#F6F2E9]"
                                }`}
                            >
                                {pageNumber}
                            </button>
                        )
                    )}

                    <button
                        type="button"
                        disabled={page === totalPages}
                        onClick={() => goToPage(page + 1)}
                        className="px-3.5 py-2 text-sm bg-white border border-[#E2DACB] rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F6F2E9] cursor-pointer"
                    >
                        Next →
                    </button>
                </div>
            )}
        </div>
    );
}