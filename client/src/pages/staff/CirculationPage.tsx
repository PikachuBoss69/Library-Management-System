import { useEffect, useState } from "react";
import {
    getAllBorrowedBooks,
    issueBook,
    reportLostBook,
    returnBook,
    type BorrowRecord,
} from "../../api/borrow.api";
import { apiError } from "../../api/axios";
import {
    LoadingBlock,
    Notice,
    buttonClass,
    inputClass,
    secondaryButtonClass,
} from "../../components/ui/Feedback";
import { copyIdOf, formatDate, formatMoney, userLabel } from "../../lib/format";

export default function CirculationPage() {
    const [borrowerId, setBorrowerId] = useState("");
    const [issueCopyId, setIssueCopyId] = useState("");
    const [returnCopyId, setReturnCopyId] = useState("");
    const [lostCopyId, setLostCopyId] = useState("");
    const [filterUser, setFilterUser] = useState("");
    const [page, setPage] = useState(1);
    const [records, setRecords] = useState<BorrowRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function load(nextPage = page, userId = filterUser) {
        try {
            setLoading(true);
            const result = await getAllBorrowedBooks({
                page: nextPage,
                limit: 10,
                ...(userId.trim() ? { userId: userId.trim() } : {}),
            });
            setRecords(result.data || []);
        } catch (caught) {
            setError(apiError(caught, "Unable to load issued books."));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load(1, "");
    }, []);

    async function run(action: () => Promise<{ message?: string }>, success: string) {
        setBusy(true);
        setError("");
        setMessage("");
        try {
            const result = await action();
            setMessage(result.message || success);
            await load(page, filterUser);
        } catch (caught) {
            setError(apiError(caught, "The request failed."));
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <section>
                <p className="text-sm text-gray-500">Circulation</p>
                <h1 className="mt-1 text-2xl font-semibold text-gray-900">Issue and return</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Students cannot issue books themselves. A librarian or admin issues a copy to a user id such as STU2023001.
                </p>
            </section>

            {message && <Notice tone="success">{message}</Notice>}
            {error && <Notice tone="error">{error}</Notice>}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <form
                    className="bg-white border border-gray-200 rounded-xl p-5 space-y-3"
                    onSubmit={(event) => {
                        event.preventDefault();
                        run(() => issueBook(borrowerId.trim(), issueCopyId.trim()), "Book issued.");
                    }}
                >
                    <h2 className="font-medium text-gray-900">Issue</h2>
                    <input className={inputClass} placeholder="Borrower user id" value={borrowerId} onChange={(event) => setBorrowerId(event.target.value)} required />
                    <input className={inputClass} placeholder="Copy id" value={issueCopyId} onChange={(event) => setIssueCopyId(event.target.value)} required />
                    <button className={buttonClass} disabled={busy} type="submit">Issue book</button>
                </form>

                <form
                    className="bg-white border border-gray-200 rounded-xl p-5 space-y-3"
                    onSubmit={(event) => {
                        event.preventDefault();
                        run(() => returnBook(returnCopyId.trim()), "Book returned.");
                    }}
                >
                    <h2 className="font-medium text-gray-900">Return</h2>
                    <input className={inputClass} placeholder="Copy id" value={returnCopyId} onChange={(event) => setReturnCopyId(event.target.value)} required />
                    <button className={buttonClass} disabled={busy} type="submit">Mark returned</button>
                </form>

                <form
                    className="bg-white border border-gray-200 rounded-xl p-5 space-y-3"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (!window.confirm("Mark this copy as lost?")) return;
                        run(() => reportLostBook(lostCopyId.trim()), "Book marked lost.");
                    }}
                >
                    <h2 className="font-medium text-gray-900">Report lost</h2>
                    <input className={inputClass} placeholder="Copy id" value={lostCopyId} onChange={(event) => setLostCopyId(event.target.value)} required />
                    <button className={buttonClass} disabled={busy} type="submit">Mark lost</button>
                </form>
            </div>

            <form
                className="flex gap-3"
                onSubmit={(event) => {
                    event.preventDefault();
                    setPage(1);
                    load(1, filterUser);
                }}
            >
                <input className={inputClass} placeholder="Filter by borrower user id" value={filterUser} onChange={(event) => setFilterUser(event.target.value)} />
                <button className={secondaryButtonClass} type="submit">Filter</button>
            </form>

            {loading ? (
                <LoadingBlock label="Loading issued books..." />
            ) : (
                <RecordTable
                    records={records}
                    onUse={(id) => {
                        setReturnCopyId(id);
                        setLostCopyId(id);
                    }}
                />
            )}

            <div className="flex justify-end gap-2">
                <button className={secondaryButtonClass} type="button" disabled={page <= 1} onClick={() => { setPage(page - 1); load(page - 1, filterUser); }}>Previous</button>
                <button className={secondaryButtonClass} type="button" disabled={records.length < 10} onClick={() => { setPage(page + 1); load(page + 1, filterUser); }}>Next</button>
            </div>
        </div>
    );
}

export function RecordTable({
    records,
    onUse,
}: {
    records: BorrowRecord[];
    onUse?: (copyId: string) => void;
}) {
    if (records.length === 0) {
        return (
            <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-600">
                No records on this page.
            </div>
        );
    }

    return (
        <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
                <thead className="text-left text-gray-500 border-b border-gray-100">
                    <tr>
                        <th className="px-4 py-3 font-medium">Borrower</th>
                        <th className="px-4 py-3 font-medium">Copy</th>
                        <th className="px-4 py-3 font-medium">Issued</th>
                        <th className="px-4 py-3 font-medium">Due</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {records.map((record) => {
                        const copy = copyIdOf(record.copyId);
                        return (
                            <tr key={record._id} className="border-b border-gray-50">
                                <td className="px-4 py-3 text-gray-900">{userLabel(record.userId)}</td>
                                <td className="px-4 py-3">
                                    <p className="text-gray-900">{copy}</p>
                                    {onUse && (
                                        <button type="button" className="text-xs text-slate-700 underline" onClick={() => onUse(copy)}>
                                            Use for return
                                        </button>
                                    )}
                                </td>
                                <td className="px-4 py-3 text-gray-700">{formatDate(record.issueDate)}</td>
                                <td className="px-4 py-3 text-gray-700">{formatDate(record.dueDate)}</td>
                                <td className="px-4 py-3 capitalize text-gray-700">{record.estimatedFine === undefined ? record.status : record.estimatedFine > 0 ? `Accruing · ${formatMoney(record.estimatedFine)}` : "Grace period"}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
