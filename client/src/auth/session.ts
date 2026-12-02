export type Role = "student" | "librarian" | "admin";

export interface SessionUser {
    id: string;
    userId: string;
    role: Role;
    rollNumber?: string;
    employeId?: string;
    isFirstLogin: boolean;
}

const STORAGE_KEY = "lms.session";

export function homePath(role: Role): string {
    if (role === "admin") return "/admin/dashboard";
    if (role === "librarian") return "/librarian/dashboard";
    return "/student/dashboard";
}

export function readSession(): SessionUser | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    try {
        const parsed = JSON.parse(raw) as SessionUser;
        if (!parsed.userId || !parsed.role) return null;
        return parsed;
    } catch {
        return null;
    }
}

export function writeSession(user: SessionUser): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearSession(): void {
    localStorage.removeItem(STORAGE_KEY);
}
