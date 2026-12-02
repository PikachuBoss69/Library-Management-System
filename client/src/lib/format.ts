export function formatDate(value?: string | null): string {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export function formatMoney(amount: number): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount || 0);
}

export function copyIdOf(
    copy: string | { _id?: string; accessionNumber?: string }
): string {
    if (typeof copy === "string") return copy;
    return copy._id || copy.accessionNumber || "—";
}

export function userLabel(
    user: string | { userId?: string; rollNumber?: string }
): string {
    if (typeof user === "string") return user;
    return user.userId || user.rollNumber || "—";
}
