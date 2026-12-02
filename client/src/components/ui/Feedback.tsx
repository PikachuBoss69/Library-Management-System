export const inputClass =
    "w-full px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed";

export const buttonClass =
    "inline-flex items-center justify-center px-4 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed";

export const secondaryButtonClass =
    "inline-flex items-center justify-center px-4 py-2.5 bg-white text-gray-700 text-sm font-medium rounded-lg border border-gray-200 hover:bg-gray-50 transition disabled:opacity-50";

export function LoadingBlock({ label }: { label: string }) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <div className="w-8 h-8 border-2 border-gray-300 border-t-slate-900 rounded-full animate-spin mx-auto" />
            <p className="mt-4 text-sm text-gray-500">{label}</p>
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
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm font-medium text-red-700">{message}</p>
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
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
        error: "bg-red-50 border-red-200 text-red-700",
        success: "bg-green-50 border-green-200 text-green-800",
        info: "bg-slate-50 border-slate-200 text-slate-700",
    };

    return (
        <div className={`rounded-lg border px-4 py-3 text-sm ${styles[tone]}`} role="status">
            {children}
        </div>
    );
}
