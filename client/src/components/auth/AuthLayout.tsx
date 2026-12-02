import type { ReactNode } from "react";

interface AuthLayoutProps {
    children: ReactNode;
    title: string;
    subtitle: string;
}

export default function AuthLayout({
    children,
    title,
    subtitle,
}: AuthLayoutProps) {
    return (
        <div className="min-h-screen bg-[#F8F5EE] flex">
            {/* Left Section */}
            <div className="hidden lg:flex lg:w-1/2 bg-[#112925] text-[#FAF6EE] flex-col justify-between p-14 relative overflow-hidden">
                <div className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full bg-[#C26D2D]/15 blur-3xl" />
                <div className="pointer-events-none absolute -left-24 bottom-0 w-96 h-96 rounded-full bg-[#24524A]/40 blur-3xl" />

                <div className="relative flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#C26D2D] flex items-center justify-center font-display font-bold text-xl text-white shadow-md">
                        B
                    </div>
                    <div>
                        <p className="font-display font-semibold text-lg leading-none">
                            BTKIT Central Library
                        </p>
                        <p className="text-xs text-[#9BB5AF] mt-1">
                            Academic Knowledge Commons
                        </p>
                    </div>
                </div>

                <div className="relative max-w-lg my-auto">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#E7B574] font-semibold mb-4">
                        Catalogue · Circulation · Research
                    </p>
                    <h1 className="font-display text-4xl xl:text-5xl font-semibold leading-tight text-[#FAF6EE]">
                        Every shelf, every edition, one quiet desk.
                    </h1>
                    <p className="mt-5 text-base text-[#C7D8D4] leading-relaxed">
                        Browse physical volumes with live availability, track your issued
                        books and due dates, and manage library circulation effortlessly.
                    </p>

                    <div className="mt-10 grid grid-cols-3 gap-3">
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                            <p className="font-display text-lg font-semibold text-[#E7B574]">18+</p>
                            <p className="text-xs text-[#B6CCC7] mt-0.5">Curated Titles</p>
                        </div>
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                            <p className="font-display text-lg font-semibold text-[#E7B574]">Live</p>
                            <p className="text-xs text-[#B6CCC7] mt-0.5">Copy Tracking</p>
                        </div>
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                            <p className="font-display text-lg font-semibold text-[#E7B574]">30d</p>
                            <p className="text-xs text-[#B6CCC7] mt-0.5">Borrow Window</p>
                        </div>
                    </div>
                </div>

                <p className="relative text-xs text-[#88A59E]">
                    “A room without books is like a body without a soul.” — Cicero
                </p>
            </div>

            {/* Right Section */}
            <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
                <div className="w-full max-w-md bg-white border border-[#E7E1D5] rounded-2xl p-8 shadow-sm">
                    <div className="mb-7">
                        <h2 className="font-display text-3xl font-semibold text-[#1A1917]">
                            {title}
                        </h2>
                        <p className="mt-2 text-sm text-[#6E675C]">
                            {subtitle}
                        </p>
                    </div>

                    <div>{children}</div>
                </div>
            </div>
        </div>
    );
}