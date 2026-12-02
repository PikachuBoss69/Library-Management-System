export default function SampleReader({ isbn, title }: { isbn: string; title: string }) {
    const clean = isbn.replace(/[^0-9X]/gi, "").toUpperCase();
    return <section className="sample-reader">
        <h2>Sample pages</h2>
        <iframe title={`Sample pages of ${title}`} src={`/book-reader.html?isbn=${encodeURIComponent(clean)}`}
            sandbox="allow-scripts allow-forms allow-popups" referrerPolicy="no-referrer" />
        <a href={`https://books.google.com/books?vid=ISBN${encodeURIComponent(clean)}`} target="_blank" rel="noreferrer">View this edition on Google Books</a>
    </section>;
}
