import { useEffect, useState } from "react";
import {
    addBookCopy,
    deleteBookCopy,
    getBookCopy,
    updateBookCopy,
    type BookCopy,
} from "../../api/bookCopy.api";
import { getAllBooks, type Book } from "../../api/book.api";
import { apiError } from "../../api/axios";
import {
    Notice,
    buttonClass,
    inputClass,
    secondaryButtonClass,
} from "../../components/ui/Feedback";
import { formatDate, formatMoney } from "../../lib/format";

export default function CopiesPage() {
    const [books, setBooks] = useState<Book[]>([]);
    const [bookId, setBookId] = useState("");
    const [accessionNumber, setAccessionNumber] = useState("");
    const [condition, setCondition] = useState<BookCopy["condition"]>("new");
    const [purchaseDate, setPurchaseDate] = useState("");
    const [price, setPrice] = useState("");
    const [lookupId, setLookupId] = useState("");
    const [copy, setCopy] = useState<BookCopy | null>(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        getAllBooks({ page: 1, limit: 100 })
            .then((result) => {
                setBooks(result.data);
                if (result.data[0]) setBookId(result.data[0]._id);
            })
            .catch((caught) => setError(apiError(caught, "Unable to load books.")));
    }, []);

    async function handleAdd(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setMessage("");
        setSaving(true);
        try {
            const result = await addBookCopy({
                bookId,
                accessionNumber: accessionNumber.trim(),
                condition,
                purchaseDate,
                price: Number(price),
            });
            setCopy(result.bookCopy);
            setLookupId(result.bookCopy._id);
            setMessage(
                `Copy ${result.bookCopy.accessionNumber} added. Use this copy id when issuing: ${result.bookCopy._id}`
            );
            setAccessionNumber("");
            setPrice("");
        } catch (caught) {
            setError(apiError(caught, "Unable to add the copy."));
        } finally {
            setSaving(false);
        }
    }

    async function handleLookup(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setMessage("");
        try {
            const result = await getBookCopy(lookupId.trim());
            setCopy(result.data);
        } catch (caught) {
            setCopy(null);
            setError(apiError(caught, "Copy not found."));
        }
    }

    async function handleUpdate(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!copy) return;
        setSaving(true);
        setError("");
        try {
            const result = await updateBookCopy(copy._id, {
                condition: copy.condition,
                price: Number(copy.price),
            });
            setCopy(result.data);
            setMessage("Copy updated.");
        } catch (caught) {
            setError(apiError(caught, "Unable to update the copy."));
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!copy) return;
        if (!window.confirm("Delete this copy?")) return;
        setError("");
        try {
            await deleteBookCopy(copy._id);
            setMessage("Copy deleted.");
            setCopy(null);
            setLookupId("");
        } catch (caught) {
            setError(apiError(caught, "Unable to delete the copy. It may be borrowed."));
        }
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <section>
                <p className="text-sm text-gray-500">Catalogue</p>
                <h1 className="mt-1 text-2xl font-semibold text-gray-900">Book copies</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Each physical copy has an accession number and a copy id. Circulation uses the copy id.
                </p>
            </section>

            {message && <Notice tone="success">{message}</Notice>}
            {error && <Notice tone="error">{error}</Notice>}

            <form onSubmit={handleAdd} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
                <h2 className="font-medium text-gray-900">Add a copy</h2>
                <select className={inputClass} value={bookId} onChange={(event) => setBookId(event.target.value)} required>
                    {books.length === 0 && <option value="">No books yet</option>}
                    {books.map((book) => (
                        <option key={book._id} value={book._id}>
                            {book.title} — {book.author}
                        </option>
                    ))}
                </select>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input className={inputClass} placeholder="Accession number" value={accessionNumber} onChange={(event) => setAccessionNumber(event.target.value)} required />
                    <input className={inputClass} type="number" min={0} placeholder="Price" value={price} onChange={(event) => setPrice(event.target.value)} required />
                    <select className={inputClass} value={condition} onChange={(event) => setCondition(event.target.value as BookCopy["condition"])}>
                        <option value="new">New</option>
                        <option value="good">Good</option>
                        <option value="damaged">Damaged</option>
                    </select>
                    <input className={inputClass} type="date" value={purchaseDate} onChange={(event) => setPurchaseDate(event.target.value)} required />
                </div>
                <button className={buttonClass} disabled={saving || !bookId} type="submit">
                    {saving ? "Saving..." : "Add copy"}
                </button>
            </form>

            <form onSubmit={handleLookup} className="flex gap-3">
                <input className={inputClass} placeholder="Look up a copy by id" value={lookupId} onChange={(event) => setLookupId(event.target.value)} />
                <button className={buttonClass} type="submit">Find</button>
            </form>

            {copy && (
                <form onSubmit={handleUpdate} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
                    <div>
                        <p className="font-medium text-gray-900">{copy.accessionNumber}</p>
                        <p className="text-sm text-gray-500">Copy id {copy._id}</p>
                        <p className="text-sm text-gray-500 capitalize">Status {copy.status} · Purchased {formatDate(copy.purchaseDate)}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <select
                            className={inputClass}
                            value={copy.condition}
                            onChange={(event) =>
                                setCopy({ ...copy, condition: event.target.value as BookCopy["condition"] })
                            }
                        >
                            <option value="new">New</option>
                            <option value="good">Good</option>
                            <option value="damaged">Damaged</option>
                        </select>
                        <input
                            className={inputClass}
                            type="number"
                            min={0}
                            value={copy.price}
                            onChange={(event) => setCopy({ ...copy, price: Number(event.target.value) })}
                        />
                    </div>
                    <p className="text-sm text-gray-500">Current price {formatMoney(Number(copy.price))}</p>
                    <div className="flex gap-3">
                        <button className={buttonClass} type="submit" disabled={saving}>Save copy</button>
                        <button className={secondaryButtonClass} type="button" onClick={handleDelete}>Delete copy</button>
                    </div>
                </form>
            )}
        </div>
    );
}
