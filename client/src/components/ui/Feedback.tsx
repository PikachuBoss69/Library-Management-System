export const inputClass =
    "w-full px-4 py-2.5 bg-white border border-[#E2DACB] rounded-xl text-sm text-[#1A1917] placeholder:text-[#8E8678] outline-none focus:ring-2 focus:ring-[#112925]/25 focus:border-[#112925] transition disabled:bg-[#F3EFE6] disabled:cursor-not-allowed";

export const buttonClass =
    "inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#112925] text-[#FAF6EE] text-sm font-medium rounded-xl hover:bg-[#1A3D37] active:scale-[0.99] transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm";

export const secondaryButtonClass =
    "inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-[#2E2B26] text-sm font-medium rounded-xl border border-[#E2DACB] hover:bg-[#F6F2E9] active:scale-[0.99] transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

export function LoadingBlock({ label }: { label: string }) {
    return (
        <div className="rounded-2xl border border-[#E7E1D5] bg-white p-12 text-center shadow-xs">
            <div className="w-8 h-8 border-2 border-[#E2DACB] border-t-[#C26D2D] rounded-full animate-spin mx-auto" />
            <p className="mt-4 text-sm text-[#6E675C]">{label}</p>
        </div>
    );
}

export function ErrorBlock({
    message,
    onRetry,
}: {
    message: string;
    onRetry?: () => void;
}) {
    return (
        <div className="rounded-2xl border border-red-200 bg-red-50/80 p-8 text-center">
            <p className="text-sm font-medium text-red-800">{message}</p>
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 px-4 py-2 text-sm font-medium bg-[#112925] text-[#FAF6EE] rounded-xl hover:bg-[#1A3D37] transition cursor-pointer"
                >
                    Try again
                </button>
            )}
        </div>
    );
}

export function Notice({
    tone,
    children,
}: {
    tone: "error" | "success" | "info";
    children: string;
}) {
    const styles = {
        error: "bg-red-50 border-red-200 text-red-800",
        success: "bg-emerald-50 border-emerald-200 text-emerald-900",
        info: "bg-[#F4EFE4] border-[#E2DACB] text-[#3B362E]",
    };

    return (
        <div className={`rounded-xl border px-4 py-3 text-sm ${styles[tone]}`} role="status">
            {children}
        </div>
    );
}
