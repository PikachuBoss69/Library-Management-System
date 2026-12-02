import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import LibraryOwl from "./LibraryOwl";

export default function AuthLayout({ children, title, subtitle }: {
    children: ReactNode;
    title: string;
    subtitle: string;
}) {
    return (
        <main className="library-entry">
            <aside className="library-plate">
                <Link to="/" className="library-imprint"><span aria-hidden="true">B</span> BTKIT Central Library</Link>
                <LibraryOwl />
                <div className="library-caption">
                    <h2 className="font-display">The reading room</h2>
                    <p>Explore the collection, check borrowing dates, and manage your library account.</p>
                </div>
            </aside>
            <section className="entry-desk">
                <div className="entry-form">
                    <h1 className="font-display text-4xl font-semibold tracking-tight">{title}</h1>
                    <p className="mt-3 mb-8 text-[#605f56] leading-relaxed">{subtitle}</p>
                    {children}
                </div>
            </section>
        </main>
    );
}
