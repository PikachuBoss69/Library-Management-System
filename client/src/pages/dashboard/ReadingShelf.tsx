import { useState } from "react";
import { Link } from "react-router-dom";
import type { LatestArrival } from "../../api/dashboard.api";
import BookCover from "../../components/ui/BookCover";

type ShelfBook = Pick<LatestArrival, "bookId" | "title" | "author" | "isbn" | "coverImage" | "category">;

function readShelf(key: string): ShelfBook[] {
    try {
        const data: unknown = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data.filter(book => book && typeof book.bookId === "string" && typeof book.title === "string" && typeof book.author === "string") : [];
    } catch { return []; }
}

export default function ReadingShelf({ userId, arrivals }: { userId: string; arrivals: LatestArrival[] }) {
    const key = `lms.reading-shelf.${userId}`;
    const [saved, setSaved] = useState(() => readShelf(key));
    const [viewSaved, setViewSaved] = useState(false);
    const [notice, setNotice] = useState("");
    function toggle(book: ShelfBook) {
        const exists = saved.some(item => item.bookId === book.bookId);
        const next = exists ? saved.filter(item => item.bookId !== book.bookId) : [book, ...saved];
        try {
            localStorage.setItem(key, JSON.stringify(next));
            setSaved(next);
            setNotice(exists ? `Removed ${book.title} from your list.` : `Saved ${book.title} on this device.`);
        } catch { setNotice("Your browser could not save the reading list."); }
    }
    const books = viewSaved ? saved : arrivals;
    return <section className="desk-panel">
        <div className="desk-section-heading"><h2>Reading shelf</h2><Link to="/student/books">Browse catalog</Link></div>
        <div className="desk-switch" aria-label="Shelf view" role="group">
            <button aria-pressed={!viewSaved} onClick={() => setViewSaved(false)}>New arrivals</button>
            <button aria-pressed={viewSaved} onClick={() => setViewSaved(true)}>Saved ({saved.length})</button>
        </div>
        {books.length === 0 && <p className="desk-empty">{viewSaved ? "Save books from New arrivals to build your reading list on this device." : "No new arrivals yet."}</p>}
        <div className="desk-shelf" key={String(viewSaved)}>
            {books.map(book => {
                const isSaved = saved.some(item => item.bookId === book.bookId);
                return <article key={book.bookId} className="desk-shelf-item">
                    <Link to={`/student/books/${book.bookId}`} className="desk-small-jacket" aria-label={`View ${book.title}`}><BookCover {...book} className="w-full h-full" compact /></Link>
                    <div><Link to={`/student/books/${book.bookId}`} className="font-display font-semibold">{book.title}</Link>
                        <p className="text-sm text-stone-600 mt-1">{book.author}</p>
                        <button className="desk-save" aria-label={`${isSaved ? "Remove" : "Save"} ${book.title}`} aria-pressed={isSaved} onClick={() => toggle(book)}>{isSaved ? "✓ Saved" : "+ Save"}</button>
                    </div>
                </article>;
            })}
        </div>
        <p role="status" className={notice ? "mt-3 text-sm text-stone-600" : "sr-only"}>{notice}</p>
    </section>;
}
