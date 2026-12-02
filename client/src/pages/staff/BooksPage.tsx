import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    createBook,
    deleteBook,
    getAllBooks,
    updateBook,
    type Book,
} from "../../api/book.api";
import { apiError } from "../../api/axios";
import {
    ErrorBlock,
    LoadingBlock,
    Notice,
    buttonClass,
    inputClass,
    secondaryButtonClass,
} from "../../components/ui/Feedback";

const emptyForm = {
    title: "",
    author: "",
    isbn: "",
    category: "",
    year: "",
    language: "",
    description: "",
    totalCopies: "0",
};

export default function BooksPage() {
    const [books, setBooks] = useState<Book[]>([]);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    async function load(nextPage = page, nextSearch = search) {
        try {
            setLoading(true);
            setError("");
            const result = await getAllBooks({
                page: nextPage,
                limit: 10,
                search: nextSearch,
            });
            setBooks(result.data);
            setPages(Math.max(result.meta.pages || 1, 1));
        } catch (caught) {
            setError(apiError(caught, "Unable to load books."));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load(1, "");
    }, []);

    function updateField(key: keyof typeof emptyForm, value: string) {
        setForm((current) => ({ ...current, [key]: value }));
    }

    function beginEdit(book: Book) {
        setEditingId(book._id);
        setNotice("");
        setForm({
            title: book.title,
            author: book.author,
            isbn: book.isbn,
            category: book.category,
            year: String(new Date(book.publicationYear).getFullYear()),
            language: book.language,
            description: book.description || "",
            totalCopies: String(book.totalCopies),
        });
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setNotice("");
        setError("");

        if (form.isbn.trim().length < 10) {
            setError("ISBN must be at least 10 characters.");
            return;
        }

        const year = Number(form.year);
        if (!year || year < 1000) {
            setError("Enter a valid publication year.");
            return;
        }

        const payload = {
            title: form.title.trim(),
            author: form.author.trim(),
            isbn: form.isbn.trim(),
            category: form.category.trim(),
            publicationYear: `${year}-01-01`,
            language: form.language.trim(),
            description: form.description.trim(),
        };

        setSaving(true);
        try {
            if (editingId) {
                await updateBook(editingId, payload);
                setNotice("Book updated.");
            } else {
                await createBook({
                    ...payload,
                    totalCopies: Number(form.totalCopies) || 0,
                });
                setNotice("Book added. Add a physical copy before it can be issued.");
            }
            setForm(emptyForm);
            setEditingId(null);
            await load(page, search);
        } catch (caught) {
            setError(apiError(caught, "Unable to save the book."));
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(book: Book) {
        if (!window.confirm(`Delete “${book.title}”?`)) return;
        setError("");
        setNotice("");
        try {
            await deleteBook(book._id);
            setNotice("Book deleted.");
            await load(page, search);
        } catch (caught) {
            setError(apiError(caught, "Unable to delete the book."));
        }
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <section>
                <p className="text-sm text-gray-500">Catalogue</p>
                <h1 className="mt-1 text-2xl font-semibold text-gray-900">Books</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Librarians and admins can add, edit, and delete titles. Students can only browse them.
                </p>
            </section>

            <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
                <h2 className="font-medium text-gray-900">
                    {editingId ? "Edit book" : "Add a book"}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input className={inputClass} placeholder="Title" value={form.title} onChange={(event) => updateField("title", event.target.value)} required />
                    <input className={inputClass} placeholder="Author" value={form.author} onChange={(event) => updateField("author", event.target.value)} required />
                    <input className={inputClass} placeholder="ISBN" value={form.isbn} onChange={(event) => updateField("isbn", event.target.value)} required />
                    <input className={inputClass} placeholder="Category" value={form.category} onChange={(event) => updateField("category", event.target.value)} required />
                    <input className={inputClass} placeholder="Publication year" value={form.year} onChange={(event) => updateField("year", event.target.value)} required />
                    <input className={inputClass} placeholder="Language" value={form.language} onChange={(event) => updateField("language", event.target.value)} required />
                    {!editingId && (
                        <input className={inputClass} type="number" min={0} placeholder="Starting copy count" value={form.totalCopies} onChange={(event) => updateField("totalCopies", event.target.value)} />
                    )}
                </div>
                <textarea className={inputClass} placeholder="Description" value={form.description} onChange={(event) => updateField("description", event.target.value)} rows={3} />
                <div className="flex gap-3">
                    <button type="submit" className={buttonClass} disabled={saving}>
                        {saving ? "Saving..." : editingId ? "Save changes" : "Add book"}
                    </button>
                    {editingId && (
                        <button
                            type="button"
                            className={secondaryButtonClass}
                            onClick={() => {
                                setEditingId(null);
                                setForm(emptyForm);
                            }}
                        >
                            Cancel edit
                        </button>
                    )}
                </div>
            </form>

            {notice && <Notice tone="success">{notice}</Notice>}
            {error && <Notice tone="error">{error}</Notice>}

            <form
                className="flex gap-3"
                onSubmit={(event) => {
                    event.preventDefault();
                    setPage(1);
                    load(1, search);
                }}
            >
                <input className={inputClass} placeholder="Search title, author, or ISBN" value={search} onChange={(event) => setSearch(event.target.value)} />
                <button className={buttonClass} type="submit">Search</button>
            </form>

            {loading ? (
                <LoadingBlock label="Loading books..." />
            ) : books.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-600">
                    No books match this search.
                </div>
            ) : (
                <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="text-left text-gray-500 border-b border-gray-100">
                            <tr>
                                <th className="px-4 py-3 font-medium">Title</th>
                                <th className="px-4 py-3 font-medium">ISBN</th>
                                <th className="px-4 py-3 font-medium">Available</th>
                                <th className="px-4 py-3 font-medium" />
                            </tr>
                        </thead>
                        <tbody>
                            {books.map((book) => (
                                <tr key={book._id} className="border-b border-gray-50">
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-gray-900">{book.title}</p>
                                        <p className="text-gray-500">{book.author} · {book.category}</p>
                                    </td>
                                    <td className="px-4 py-3 text-gray-700">{book.isbn}</td>
                                    <td className="px-4 py-3 text-gray-700">
                                        {book.availableCopies} / {book.totalCopies}
                                    </td>
                                    <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                                        <Link to={`${book._id}`} className="text-slate-900 font-medium">View</Link>
                                        <button type="button" className="text-slate-900 font-medium" onClick={() => beginEdit(book)}>Edit</button>
                                        <button type="button" className="text-red-700 font-medium" onClick={() => handleDelete(book)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="flex items-center justify-between text-sm text-gray-500">
                <span>Page {page} of {pages}</span>
                <div className="flex gap-2">
                    <button type="button" className={secondaryButtonClass} disabled={page <= 1} onClick={() => { setPage(page - 1); load(page - 1, search); }}>Previous</button>
                    <button type="button" className={secondaryButtonClass} disabled={page >= pages} onClick={() => { setPage(page + 1); load(page + 1, search); }}>Next</button>
                </div>
            </div>
        </div>
    );
}
