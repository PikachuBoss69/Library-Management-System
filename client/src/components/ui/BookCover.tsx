import { useState } from "react";

interface BookCoverProps {
    title: string;
    author: string;
    isbn?: string;
    category?: string;
    coverImage?: string;
    className?: string;
    compact?: boolean;
}

const PALETTES = [
    { bg: "from-[#112925] via-[#183933] to-[#0B1C19]", accent: "text-[#E7B574]", border: "border-[#E7B574]/30" },
    { bg: "from-[#3D1D24] via-[#542831] to-[#271116]", accent: "text-[#F0C896]", border: "border-[#F0C896]/30" },
    { bg: "from-[#1C2841] via-[#263659] to-[#121A2B]", accent: "text-[#9BC4E2]", border: "border-[#9BC4E2]/30" },
    { bg: "from-[#4A2E1B] via-[#653F24] to-[#2F1D10]", accent: "text-[#F3CE94]", border: "border-[#F3CE94]/30" },
    { bg: "from-[#20332C] via-[#2C473D] to-[#15221D]", accent: "text-[#C9DFC7]", border: "border-[#C9DFC7]/30" },
    { bg: "from-[#2E2538] via-[#40334D] to-[#1D1724]", accent: "text-[#D9C6EC]", border: "border-[#D9C6EC]/30" },
];

function pickPalette(seed: string) {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    }
    return PALETTES[hash % PALETTES.length];
}

export default function BookCover({
    title,
    author,
    isbn,
    category,
    coverImage,
    className = "h-56 w-full",
    compact = false,
}: BookCoverProps) {
    const cleanIsbn = isbn?.replace(/[^0-9Xx]/g, "") ?? "";
    const resolvedSrc =
        coverImage?.trim() ||
        (cleanIsbn.length >= 10
            ? `https://covers.openlibrary.org/b/isbn/${cleanIsbn}-L.jpg?default=false`
            : "");

    const [imgFailed, setImgFailed] = useState(false);
    const [imgLoaded, setImgLoaded] = useState(false);
    const palette = pickPalette(`${category ?? ""}:${title}`);

    const showImage = Boolean(resolvedSrc) && !imgFailed;

    return (
        <div
            className={`relative overflow-hidden bg-gradient-to-br ${palette.bg} select-none ${className}`}
        >
            {/* Subtle cloth book spine groove on the left */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/35 via-white/10 to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 left-3 w-px bg-black/25 z-10" />

            {/* Fallback / Underlay Foil-Stamped Cloth Cover */}
            <div
                className={`absolute inset-0 flex flex-col justify-between ${
                    compact ? "p-3.5 pl-5" : "p-5 pl-6"
                } transition-opacity duration-300 ${
                    showImage && imgLoaded ? "opacity-0" : "opacity-100"
                }`}
            >
                <div className="flex items-center justify-between gap-2">
                    <span
                        className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${palette.accent} opacity-90 truncate`}
                    >
                        {category || "Library Edition"}
                    </span>
                    <span className={`h-1.5 w-1.5 rounded-full bg-current ${palette.accent} opacity-70`} />
                </div>

                <div className={`border-y ${palette.border} py-2.5 my-auto`}>
                    <p
                        className={`font-display font-semibold text-[#FAF6EE] leading-snug ${
                            compact ? "text-sm line-clamp-3" : "text-base line-clamp-3"
                        }`}
                    >
                        {title}
                    </p>
                </div>

                <p className="text-xs text-white/75 font-medium truncate">
                    {author}
                </p>
            </div>

            {/* Real Book Preview Thumbnail */}
            {showImage && (
                <img
                    src={resolvedSrc}
                    alt={`${title} cover`}
                    loading="lazy"
                    onLoad={() => setImgLoaded(true)}
                    onError={() => setImgFailed(true)}
                    className={`relative z-0 h-full w-full object-cover transition-all duration-500 ${
                        imgLoaded ? "opacity-100 scale-100" : "opacity-0 scale-105"
                    } group-hover:scale-105`}
                />
            )}
        </div>
    );
}
