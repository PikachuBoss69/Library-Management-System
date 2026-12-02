import {
    createContext,
    useContext,
    useMemo,
    useEffect,
    useState,
    type ReactNode,
} from "react";
import * as authApi from "../api/auth.api";
import {
    clearSession,
    readSession,
    writeSession,
    type SessionUser,
} from "./session";

interface AuthContextValue {
    user: SessionUser | null;
    signIn: (userId: string, password: string) => Promise<SessionUser>;
    completeStudentSignup: (user: SessionUser) => void;
    markPasswordChanged: () => void;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toSession(user: authApi.AuthUser, fallbackUserId?: string): SessionUser {
    return {
        id: user._id,
        userId: user.userId || fallbackUserId || "",
        role: user.role,
        rollNumber: user.rollNumber,
        employeId: user.employeId,
        isFirstLogin: Boolean(user.isFirstLogin),
    };
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<SessionUser | null>(() => readSession());

    useEffect(() => {
        const expire = () => setUser(null);
        window.addEventListener("library-session-expired", expire);
        return () => window.removeEventListener("library-session-expired", expire);
    }, []);

    const value = useMemo<AuthContextValue>(() => {
        return {
            user,
            async signIn(userId, password) {
                const result = await authApi.login(userId, password);
                const session = toSession(result.user, userId.trim());
                writeSession(session);
                setUser(session);
                return session;
            },
            completeStudentSignup(session) {
                writeSession(session);
                setUser(session);
            },
            markPasswordChanged() {
                setUser((current) => {
                    if (!current) return current;
                    const next = { ...current, isFirstLogin: false };
                    writeSession(next);
                    return next;
                });
            },
            async signOut() {
                try {
                    await authApi.logout();
                } finally {
                    clearSession();
                    setUser(null);
                }
            },
        };
    }, [user]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return context;
}
