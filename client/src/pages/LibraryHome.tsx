import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllBooks, type Book } from "../api/book.api";
import { apiError } from "../api/axios";
import BookCover from "../components/ui/BookCover";
import { LoadingBlock, ErrorBlock } from "../components/ui/Feedback";

export default function LibraryHome() {
    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        let current = true;
        setLoading(true); setError("");
        getAllBooks({ page: 1, limit: 8 }).then(res => { if (current) setBooks(res.data); })
            .catch(e => { if (current) setError(apiError(e, "Unable to open the collection.")); })
            .finally(() => { if (current) setLoading(false); });
        return () => { current = false; };
    }, [attempt]);
    if (loading) return <LoadingBlock label="Opening the library…" />;
    if (error) return <ErrorBlock message={error} onRetry={() => setAttempt(n => n + 1)} />;
    const [lead, ...rest] = books;
    return <div className="reading-room">
        {lead ? <section className="library-lead">
            <div className="lead-copy"><p className="edition-category">From the collection</p>
                <h1><Link to={`/books/${lead._id}`}>{lead.title}</Link></h1>
                <p className="edition-byline">{lead.author}</p>
                {lead.description && <p className="lead-description">{lead.description}</p>}
                <Link className="ink-link" to={`/books/${lead._id}/preview`}>Preview this book</Link>
            </div>
            <Link className="lead-display" to={`/books/${lead._id}`} aria-label={`Open ${lead.title}`}>
                <div className="lead-cover"><BookCover {...lead} className="h-full w-full" /></div>
            </Link>
        </section> : <h1 className="font-display text-4xl">The library collection</h1>}
        <section><div className="collection-heading"><h2>On the shelves</h2><Link className="ink-link" to="/books">Explore the catalogue</Link></div>
            {!books.length && <p>The catalogue is empty.</p>}
            <div className="home-shelves">{rest.map(book => <Link className="shelf-entry" to={`/books/${book._id}`} key={book._id}>
                <div className="shelf-cover"><BookCover {...book} className="h-full w-full" compact /></div>
                <div><p className="edition-category">{book.category}</p><h3>{book.title}</h3><p>{book.author}</p></div>
            </Link>)}</div>
        </section>
    </div>;
}
