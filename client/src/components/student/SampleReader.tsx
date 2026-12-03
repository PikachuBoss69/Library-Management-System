import { api } from "../../api/axios";

export default function SampleReader({ bookId, isbn, title }: { bookId: string; isbn: string; title: string }) {
    const clean = isbn.replace(/[^0-9X]/gi, "").toUpperCase();
    return <section className="sample-reader">
        <h2>Sample pages</h2>
        <iframe title={`Sample pages of ${title}`} src={api.getUri({ url: `/book/${bookId}/reader` })}
            sandbox="allow-scripts allow-forms allow-popups" referrerPolicy="no-referrer" />
        <a href={`https://books.google.com/books?vid=ISBN${encodeURIComponent(clean)}`} target="_blank" rel="noreferrer">View this edition on Google Books</a>
    </section>;
}
