import { useEffect, useState } from "react";
import { apiError } from "../../api/axios";
import { findBorrowers, issueBook, type BorrowerOption } from "../../api/borrow.api";
import type { BookCopy } from "../../api/bookCopy.api";
import { buttonClass, inputClass, secondaryButtonClass } from "../ui/Feedback";

export default function IssueCopyForm({ copy, onCancel, onIssued, onCheck }: {
    copy: BookCopy;
    onCancel: () => void;
    onIssued: (borrower: string) => void;
    onCheck: () => void;
}) {
    const [query, setQuery] = useState("");
    const [selected, setSelected] = useState("");
    const [options, setOptions] = useState<BorrowerOption[]>([]);
    const [hint, setHint] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    useEffect(() => {
        const controller = new AbortController();
        const term = query.trim();
        if (selected || term.length < 2) return;
        const timer = window.setTimeout(async () => {
            try {
                const matches = await findBorrowers(term, controller.signal);
                if (!controller.signal.aborted) {
                    setOptions(matches);
                    setHint(matches.length ? "Select a borrower below." : "No matching borrowers.");
                }
            } catch (caught) {
                if (!controller.signal.aborted) setHint(apiError(caught, "Borrower search failed."));
            }
        }, 200);
        return () => { clearTimeout(timer); controller.abort(); };
    }, [query, selected]);
    return <form className="issue-slip" onSubmit={async event => {
        event.preventDefault();
        if (!selected || busy) return;
        setBusy(true);
        setError("");
        try {
            await issueBook(selected, copy._id);
            onIssued(selected);
        } catch (caught) {
            setError(apiError(caught, "Unable to issue this copy."));
            onCheck();
        } finally { setBusy(false); }
    }}>
        <h3 className="font-display text-xl">Issue copy {copy.accessionNumber}</h3>
        <label htmlFor="borrower-search">Find borrower by member ID, roll number or employee ID</label>
        <input autoFocus id="borrower-search" className={inputClass} value={query} disabled={busy} autoComplete="off" placeholder="Enter at least two characters" onChange={e => {
            setQuery(e.target.value); setSelected(""); setOptions([]); setError(""); setHint(e.target.value.trim().length >= 2 ? "Searching…" : "");
        }} />
        <p className="text-sm" role="status">{hint}</p>
        {!selected && options.map(option => <button className="borrower-choice" key={option.userId} type="button" onClick={() => {
            setQuery(option.userId); setSelected(option.userId); setHint("Borrower selected.");
        }}>{option.userId} <small>{option.rollNumber || option.employeId}</small></button>)}
        {error && <p role="alert">{error}</p>}
        <div className="flex flex-wrap gap-2"><button className={buttonClass} disabled={!selected || busy}>{busy ? "Issuing…" : "Confirm issue"}</button>
            <button className={secondaryButtonClass} disabled={busy} type="button" onClick={onCancel}>Cancel</button></div>
    </form>;
}
