import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import { apiError } from "../../api/axios";
import { useAuth } from "../../auth/AuthContext";
import { buttonClass, inputClass } from "../../components/ui/Feedback";

export default function Login() {
    const location = useLocation();
    const intended = location.state?.from?.pathname;
    const returnTo = typeof intended === "string" && /^\/books\/[a-f\d]{24}\/preview$/i.test(intended) ? intended : "/";
    const navigate = useNavigate();
    const { signIn } = useAuth();

    const [userId, setUserId] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showResetHint, setShowResetHint] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        const trimmedUserId = userId.trim();

        if (!trimmedUserId) {
            setError("Please enter your User ID.");
            return;
        }

        if (!password) {
            setError("Please enter your password.");
            return;
        }

        setLoading(true);

        try {
            const session = await signIn(trimmedUserId, password);

            if (session.isFirstLogin) {
                navigate("/account/password", { replace: true, state: { returnTo } });
                return;
            }

            navigate(returnTo, { replace: true });
        } catch (caught) {
            setError(apiError(caught, "Unable to log in. Check the user id and password."));
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in with your university User ID (e.g. STU2024001)"
        >
            <form className="space-y-5" onSubmit={handleLogin}>
                <div>
                    <label
                        htmlFor="userId"
                        className="block text-sm font-medium text-[#3B362E] mb-1.5"
                    >
                        User ID
                    </label>

                    <input
                        id="userId"
                        name="userId"
                        type="text"
                        value={userId}
                        onChange={(event) => setUserId(event.target.value)}
                        placeholder="STU2024001 or ADM..."
                        disabled={loading}
                        autoComplete="username"
                        className={inputClass}
                    />
                </div>

                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <label
                            htmlFor="password"
                            className="block text-sm font-medium text-[#3B362E]"
                        >
                            Password
                        </label>

                        <button
                            type="button"
                            className="text-xs font-medium text-[#C26D2D] hover:underline cursor-pointer"
                            onClick={() => setShowResetHint((prev) => !prev)}
                        >
                            Forgot password?
                        </button>
                    </div>

                    <div className="relative">
                        <input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder="Enter your password"
                            disabled={loading}
                            autoComplete="current-password"
                            className={`${inputClass} pr-16`}
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword((previous) => !previous)}
                            disabled={loading}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#6E675C] hover:text-[#1A1917] disabled:cursor-not-allowed cursor-pointer"
                        >
                            {showPassword ? "Hide" : "Show"}
                        </button>
                    </div>

                    {showResetHint && (
                        <p className="mt-2 rounded-lg bg-[#F4EFE4] px-3 py-2 text-xs text-[#5B5449]">
                            Contact the Central Library admin desk to reset your temporary password.
                        </p>
                    )}
                </div>

                {error && (
                    <div
                        className="rounded-xl bg-red-50 border border-red-200 px-4 py-3"
                        role="alert"
                    >
                        <p className="text-sm text-red-700">{error}</p>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className={`${buttonClass} w-full py-3`}
                >
                    {loading ? "Signing in..." : "Sign in"}
                </button>

                <div className="text-center text-sm text-[#6E675C] pt-1">
                    New student?{" "}
                    <button
                        type="button"
                        onClick={() => navigate("/register")}
                        disabled={loading}
                        className="font-semibold text-[#112925] hover:underline disabled:cursor-not-allowed cursor-pointer"
                    >
                        Create an account
                    </button>
                </div>
            </form>
        </AuthLayout>
    );
}