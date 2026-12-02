import { useEffect, useState } from "react";
import { getOverdueBooks, type BorrowRecord } from "../../api/borrow.api";
import { apiError } from "../../api/axios";
import { ErrorBlock, LoadingBlock, secondaryButtonClass } from "../../components/ui/Feedback";
import { RecordTable } from "./CirculationPage";

export default function OverduePage() {
    const [records, setRecords] = useState<BorrowRecord[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function load(nextPage = page) {
        try {
            setLoading(true);
            setError("");
            const result = await getOverdueBooks({ page: nextPage, limit: 10 });
            setRecords(result.data || []);
        } catch (caught) {
            setError(apiError(caught, "Unable to load overdue books."));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load(1);
    }, []);

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <section>
                <p className="text-sm text-gray-500">Circulation</p>
                <h1 className="mt-1 text-2xl font-semibold text-gray-900">Overdue books</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Late fees accrue at ₹10 per day after a five-day grace period and are finalized on return.
                </p>
            </section>

            {loading ? <LoadingBlock label="Loading overdue books..." /> : error ? <ErrorBlock message={error} onRetry={() => load(page)} /> : <RecordTable records={records} />}

            <div className="flex justify-end gap-2">
                <button className={secondaryButtonClass} type="button" disabled={page <= 1} onClick={() => { setPage(page - 1); load(page - 1); }}>Previous</button>
                <button className={secondaryButtonClass} type="button" disabled={records.length < 10} onClick={() => { setPage(page + 1); load(page + 1); }}>Next</button>
            </div>
        </div>
    );
}
