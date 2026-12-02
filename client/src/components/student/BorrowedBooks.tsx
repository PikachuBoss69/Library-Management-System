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

    if (loading) {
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

                <div className="rounded-2xl border border-[#E7E1D5] bg-white overflow-hidden">
                    <div className="relative h-80 flex flex-col items-center justify-center">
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
                            <p className="text-sm font-medium text-[#2E2B26]">
                                Fetching your borrowed books...
                            </p>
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

    if (error) {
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

                <div className="rounded-2xl border border-[#E7E1D5] bg-white overflow-hidden">
                    <div className="min-h-80 flex flex-col items-center justify-center px-6 py-12">
                        <h2 className="font-display text-lg font-semibold text-[#1A1917] text-center">
                            Looks like our books took a wrong turn
                        </h2>
                        <p className="mt-2 max-w-md text-sm text-[#6E675C] text-center leading-6">
                            {error}
                        </p>
                        <button
                            type="button"
                            onClick={() => loadBorrowedBooks()}
                            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#112925] rounded-xl hover:bg-[#1A3D37] transition cursor-pointer"
                        >
                            <span>↻</span>
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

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