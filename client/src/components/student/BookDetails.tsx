import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getBook, type Book } from "../../api/book.api";
import { getCopiesByBook, type BookCopy } from "../../api/bookCopy.api";
import { apiError } from "../../api/axios";
import { ErrorBlock, LoadingBlock, buttonClass } from "../ui/Feedback";
import { useAuth } from "../../auth/AuthContext";
import BookCover from "../ui/BookCover";
import IssueCopyForm from "./IssueCopyForm";
import SampleReader from "./SampleReader";

export default function BookDetails({ preview = false }: { preview?: boolean }) {
    const { bookId } = useParams();
    return bookId ? <Edition key={bookId} id={bookId} preview={preview} /> : <ErrorBlock message="Book not found." />;
}

function Edition({ id, preview }: { id: string; preview: boolean }) {
    const { user } = useAuth();
    const [book, setBook] = useState<Book | null>(null);
    const [copies, setCopies] = useState<BookCopy[]>([]);
    const [error, setError] = useState("");
    const [copyError, setCopyError] = useState("");
    const [selectedId, setSelectedId] = useState("");
    const [notice, setNotice] = useState("");
    const [version, setVersion] = useState(0);
    const member = Boolean(user && !user.isFirstLogin);
    const canManage = !user?.isFirstLogin && (user?.role === "librarian" || user?.role === "admin");
    const refresh = () => setVersion(n => n + 1);
    useEffect(() => {
        let current = true;
        setError(""); setCopyError("");
        getBook(id).then(res => { if (current) setBook(res.data); })
            .catch(e => { if (current) setError(apiError(e, "Unable to load this book.")); });
        if (user && !user.isFirstLogin) getCopiesByBook(id).then(res => { if (current) setCopies(res.data); })
            .catch(e => { if (current) setCopyError(apiError(e, "Unable to load physical copies.")); });
        return () => { current = false; };
    }, [id, user, version]);
    if (error) return <ErrorBlock message={error} onRetry={refresh} />;
    if (!book) return <LoadingBlock label="Opening this edition…" />;
    const base = `/books/${id}`;
    const selected = copies.find(copy => copy._id === selectedId && copy.status === "available");
    return <article className="edition">
        <Link to="/books" className="edition-back">Library catalogue</Link>
        <header className="edition-header">
            <div className="edition-cover"><BookCover {...book} className="h-full w-full" /></div>
            <div><p className="edition-category">{book.category}</p>
                <h1>{book.title}</h1><p className="edition-byline">{book.author}</p>
                <p className="edition-description">{book.description || "A description for this edition has yet to be added."}</p>
                <p className="edition-meta">{new Date(book.publicationYear).getFullYear()} · {book.language} · ISBN {book.isbn}</p>
                <Link className={buttonClass} to={preview ? base : base + "/preview"}>{preview ? "Back to edition" : member ? "Read preview" : "Sign in for previews and availability"}</Link>
            </div>
        </header>
        {member && preview && <SampleReader bookId={id} key={book.isbn} isbn={book.isbn} title={book.title} />}
        {member && <section className="holdings"><h2>In the library</h2>
            <p>{book.availableCopies} of {book.totalCopies} copies available</p>
            {notice && <p role="status" className="issue-notice">{notice}</p>}
            {copyError && <ErrorBlock message={copyError} onRetry={refresh} />}
            {user && !user.isFirstLogin && !copyError && copies.map(copy => <div key={copy._id} className="holding-row">
                <strong>{copy.accessionNumber}</strong><span className="capitalize">{copy.condition} · {copy.status}</span>
                {canManage && copy.status === "available" && !selected && <button onClick={() => { setNotice(""); setSelectedId(copy._id); }}>Issue this copy</button>}
                {canManage && selected?._id === copy._id && <IssueCopyForm copy={copy} onCancel={() => setSelectedId("")} onCheck={refresh} onIssued={borrower => {
                    setSelectedId(""); setCopies(items => items.map(item => item._id === copy._id ? { ...item, status: "borrowed" } : item));
                    setBook({ ...book, availableCopies: Math.max(0, (book.availableCopies ?? 1) - 1) });
                    setNotice(`Issued ${copy.accessionNumber} to ${borrower}.`); refresh();
                }} />}
            </div>)}
        </section>}
    </article>;
}
