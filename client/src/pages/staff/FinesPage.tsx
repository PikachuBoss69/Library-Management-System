import { useEffect, useState } from "react";
import {
    getFineHistory,
    getPendingFines,
    payFineByCash,
    waiveFine,
    type Fine,
} from "../../api/fine.api";
import { apiError } from "../../api/axios";
import { useAuth } from "../../auth/AuthContext";
import {
    Notice,
    buttonClass,
    inputClass,
    secondaryButtonClass,
} from "../../components/ui/Feedback";
import { formatDate, formatMoney } from "../../lib/format";

export default function FinesPage() {
    const { user } = useAuth();
    const canWaive = user?.role === "admin";
    const [pending, setPending] = useState<Fine[]>([]);
    const [history, setHistory] = useState<Fine[]>([]);
    const [remarks, setRemarks] = useState<Record<string, string>>({});
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    async function load() {
        try {
            setLoading(true);
            setError("");
            const [pendingResult, historyResult] = await Promise.all([
                getPendingFines({ page: 1, limit: 20 }),
                getFineHistory({ page: 1, limit: 20 }),
            ]);
            setPending(pendingResult.data || []);
            setHistory(historyResult.data || []);
        } catch (caught) {
            setError(apiError(caught, "Unable to load fines."));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    async function settle(fine: Fine, mode: "cash" | "waive") {
        setError("");
        setMessage("");
        const note = remarks[fine._id]?.trim() || "";
        if (mode === "waive" && !note) {
            setError("A remark is required to waive a fine.");
            return;
        }
        try {
            const result = mode === "cash"
                ? await payFineByCash(fine._id, note)
                : await waiveFine(fine._id, note);
            setMessage(result.message);
            await load();
        } catch (caught) {
            setError(apiError(caught, "Unable to update the fine."));
        }
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <section>
                <p className="text-sm text-gray-500">Accounts</p>
                <h1 className="mt-1 text-2xl font-semibold text-gray-900">Fines</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Librarians and admins can record a cash payment. Only an admin can waive a fine. UPI payment is not available on the server yet.
                </p>
            </section>

            {message && <Notice tone="success">{message}</Notice>}
            {error && <Notice tone="error">{error}</Notice>}

            <section className="space-y-3">
                <h2 className="text-lg font-semibold text-gray-900">Pending</h2>
                {loading ? (
                    <p className="text-sm text-gray-500">Loading fines...</p>
                ) : pending.length === 0 ? (
                    <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-600">
                        No pending fines.
                    </div>
                ) : (
                    pending.map((fine) => (
                        <article key={fine._id} className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="font-medium text-gray-900">{formatMoney(fine.amount)}</p>
                                    <p className="text-sm text-gray-500">
                                        {fine.userId} · {fine.reason} · {formatDate(fine.createdAt)}
                                    </p>
                                </div>
                                <span className="text-xs uppercase tracking-wide text-amber-700 bg-amber-50 px-2 py-1 rounded-full">
                                    {fine.status}
                                </span>
                            </div>
                            <input
                                className={inputClass}
                                placeholder={canWaive ? "Remark (required to waive)" : "Optional remark"}
                                value={remarks[fine._id] || ""}
                                onChange={(event) =>
                                    setRemarks((current) => ({ ...current, [fine._id]: event.target.value }))
                                }
                            />
                            <div className="flex gap-3">
                                <button type="button" className={buttonClass} onClick={() => settle(fine, "cash")}>
                                    Record cash payment
                                </button>
                                {canWaive && (
                                    <button type="button" className={secondaryButtonClass} onClick={() => settle(fine, "waive")}>
                                        Waive fine
                                    </button>
                                )}
                            </div>
                        </article>
                    ))
                )}
            </section>

            <section>
                <h2 className="text-lg font-semibold text-gray-900">History</h2>
                <div className="mt-3 bg-white border border-gray-200 rounded-xl overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="text-left text-gray-500 border-b border-gray-100">
                            <tr>
                                <th className="px-4 py-3 font-medium">User</th>
                                <th className="px-4 py-3 font-medium">Amount</th>
                                <th className="px-4 py-3 font-medium">Reason</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.map((fine) => (
                                <tr key={fine._id} className="border-b border-gray-50">
                                    <td className="px-4 py-3">{fine.userId}</td>
                                    <td className="px-4 py-3">{formatMoney(fine.amount)}</td>
                                    <td className="px-4 py-3">{fine.reason}</td>
                                    <td className="px-4 py-3 capitalize">{fine.status}</td>
                                </tr>
                            ))}
                            {history.length === 0 && (
                                <tr>
                                    <td className="px-4 py-6 text-gray-500" colSpan={4}>No fine history yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}
