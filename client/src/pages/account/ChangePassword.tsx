import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import { Notice, buttonClass, inputClass } from "../../components/ui/Feedback";
import { changePassword } from "../../api/auth.api";
import { apiError } from "../../api/axios";
import { useAuth } from "../../auth/AuthContext";
import { homePath } from "../../auth/session";

export default function ChangePassword() {
    const { user, markPasswordChanged, signOut } = useAuth();
    const returnTo = useLocation().state?.returnTo;
    const navigate = useNavigate();

    const [newPassword, setNewPassword] = useState("");
    const [retypePassword, setRetypePassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        if (newPassword.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        if (newPassword !== retypePassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);
        try {
            const result = await changePassword(newPassword, retypePassword);
            if (result.status !== "Success") {
                setError(result.message || "Unable to change password.");
                return;
            }

            markPasswordChanged();
            navigate(typeof returnTo === "string" && /^\/books\/[a-f\d]{24}\/preview$/i.test(returnTo) ? returnTo : user ? homePath(user.role) : "/login", { replace: true });
        } catch (caught) {
            setError(apiError(caught, "Unable to change password."));
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            title="Set a new password"
            subtitle={
                user?.isFirstLogin
                    ? "Your account is using a temporary password. Choose a new one before continuing."
                    : "Update the password for your library account."
            }
        >
            <form className="space-y-5" onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                        New password
                    </label>
                    <input
                        id="newPassword"
                        type="password"
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        className={inputClass}
                        autoComplete="new-password"
                        disabled={loading}
                    />
                </div>

                <div>
                    <label htmlFor="retypePassword" className="block text-sm font-medium text-gray-700 mb-2">
                        Retype password
                    </label>
                    <input
                        id="retypePassword"
                        type="password"
                        value={retypePassword}
                        onChange={(event) => setRetypePassword(event.target.value)}
                        className={inputClass}
                        autoComplete="new-password"
                        disabled={loading}
                    />
                </div>

                {error && <Notice tone="error">{error}</Notice>}

                <button type="submit" disabled={loading} className={`${buttonClass} w-full py-3`}>
                    {loading ? "Saving..." : "Save password"}
                </button>
                <button type="button" disabled={loading} className="w-full text-sm underline underline-offset-4" onClick={async () => {
                    if (user && !user.isFirstLogin) {
                        navigate(homePath(user.role), { replace: true });
                        return;
                    }
                    try {
                        await signOut();
                    } finally {
                        navigate("/login", { replace: true });
                    }
                }}>
                    {user?.isFirstLogin ? "Back to sign in" : "Back to dashboard"}
                </button>
            </form>
        </AuthLayout>
    );
}
