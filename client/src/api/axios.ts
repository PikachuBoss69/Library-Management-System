import axios from "axios";

const backend = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "").replace(/\/api$/, "");

export const api = axios.create({
    baseURL: import.meta.env.DEV ? "/api" : `${backend}/api`,
    withCredentials: true,
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;
        const url: string = error?.config?.url ?? "";
        const isAuthAttempt =
            url.includes("/auth/login") ||
            url.includes("/auth/register") ||
            url.includes("/auth/verify");

        if (status === 401 && !isAuthAttempt) {
            localStorage.removeItem("lms.session");
            window.dispatchEvent(new Event("library-session-expired"));
            const path = window.location.pathname;
            const isPublic =
                path === "/" || path === "/books" || path.startsWith("/books/") || path === "/register" ||
                path.startsWith("/login") ||
                path.startsWith("/verify-otp");

            if (!isPublic) {
                window.location.assign("/login");
            }
        }

        return Promise.reject(error);
    }
);

export function apiError(error: unknown, fallback: string): string {
    if (axios.isAxiosError(error)) {
        if (!error.response || [502, 503, 504].includes(error.response.status)) {
            return "The library server is unreachable. Please try again shortly.";
        }
        const message = error.response.data?.message;
        if (typeof message === "string" && message.trim()) {
            return message;
        }
    }

    return fallback;
}
