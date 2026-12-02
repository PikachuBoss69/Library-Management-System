interface StatCardProps {
    title: string;
    value: number | string;
    description: string;
}

export default function StatCard({
    title,
    value,
    description,
}: StatCardProps) {
    return (
        <div className="bg-white border border-[#E7E1D5] rounded-2xl p-5 shadow-xs hover:border-[#D5CBB8] transition">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#787064]">
                {title}
            </p>

            <p className="mt-2 font-display text-3xl font-semibold text-[#1A1917]">
                {value}
            </p>

            <p className="mt-1.5 text-xs text-[#6E675C]">
                {description}
            </p>
        </div>
    );
}