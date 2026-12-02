import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import type { LatestArrival } from "../../api/dashboard.api";
import type { Role } from "../../auth/session";
import BookCover from "../../components/ui/BookCover";

export default function DashboardHeader({ title, role, books, children }: {
    title: string;
    role: Role;
    books: LatestArrival[];
    children: ReactNode;
}) {
    const [position, setPosition] = useState(0);
    const index = position % Math.max(books.length, 1);
    const book = books[index];
    return <header className="desk-banner">
        <div className="desk-intro">
            <p className="desk-date">{new Intl.DateTimeFormat("en-IN", { dateStyle: "full" }).format(new Date())}</p>
            <h1>{title}</h1>
            {children}
        </div>
        {book && <section className="desk-feature" aria-label="Featured new arrivals">
            <Link to={`/${role}/books/${book.bookId}`} className="desk-volume" aria-label={`Open ${book.title}`}>
                <div key={book.bookId} className="desk-jacket"><BookCover {...book} className="h-full w-full" compact /></div>
            </Link>
            <div className="desk-selection">
                <p className="desk-label">New on the shelf</p>
                <div aria-live="polite" aria-atomic="true">
                    <Link className="desk-title" to={`/${role}/books/${book.bookId}`}>{book.title}</Link>
                    <p className="desk-author">{book.author}</p>
                </div>
                {books.length > 1 && <div className="desk-pager">
                    <button aria-label="Previous featured book" onClick={() => setPosition((index + books.length - 1) % books.length)}>‹</button>
                    <span>{index + 1} / {books.length}</span>
                    <button aria-label="Next featured book" onClick={() => setPosition((index + 1) % books.length)}>›</button>
                </div>}
            </div>
        </section>}
    </header>;
}
