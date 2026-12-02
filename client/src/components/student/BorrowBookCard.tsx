interface BorrowedBook {
    borrowId: string;
    copyId: string;
    estimatedFine?: number;
    accessionNumber: string;
    title: string;
    author: string;
    dueDate: string;
    borrowedOn: string;
}

interface BorrowedBookCardProps {
    book: BorrowedBook;
}

export default function BorrowedBookCard({ book }: BorrowedBookCardProps) {
    const dueDate = new Date(book.dueDate);
    const isOverdue = dueDate.getTime() < Date.now();

    const formattedDueDate = dueDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

    return (
        <div className="bg-white border border-[#E7E1D5] rounded-2xl p-5 shadow-xs hover:border-[#D5CBB8] transition">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h3 className="font-display text-lg font-semibold text-[#1A1917]">
                        {book.title}
                    </h3>
                    <p className="mt-0.5 text-sm text-[#6E675C]">{book.author}</p>
                    <p className="mt-2.5 text-xs font-mono text-[#8E8678]">
                        Accession No. {book.accessionNumber}
                    </p>
                </div>

                <span
                    className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        isOverdue
                            ? "bg-red-50 text-red-800 border border-red-200"
                            : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    }`}
                >
                    {isOverdue ? "Overdue" : "Issued"}
                </span>
            </div>

            {isOverdue && <p className="mt-3 text-sm text-amber-900">
                {book.estimatedFine ? `Accruing fine · ₹${book.estimatedFine}` : "Within the fine grace period"}
            </p>}
            <div className="mt-5 pt-4 border-t border-[#F0EAE0] flex justify-between">
                <div>
                    <p className="text-xs text-[#8E8678]">Borrowed on</p>
                    <p className="mt-1 text-sm text-[#3B362E]">
                        {new Date(book.borrowedOn).toLocaleDateString("en-IN")}
                    </p>
                </div>

                <div className="text-right">
                    <p className="text-xs text-[#8E8678]">Due date</p>
                    <p
                        className={`mt-1 text-sm font-semibold ${
                            isOverdue ? "text-red-700" : "text-[#1A1917]"
                        }`}
                    >
                        {formattedDueDate}
                    </p>
                </div>
            </div>
        </div>
    );
}