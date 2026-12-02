import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import { verifyOtp } from "../../api/auth.api";
import { apiError } from "../../api/axios";
import { useAuth } from "../../auth/AuthContext";
import type { SessionUser } from "../../auth/session";

export default function VerifyOtp() {
    const location = useLocation();
    const navigate = useNavigate();
    const { completeStudentSignup } = useAuth();

    const rollNumber = location.state?.rollNumber as string | undefined;
    const [emailOtp, setEmailOtp] = useState(location.state?.emailOtp || "");
    const [phoneOtp, setPhoneOtp] = useState(location.state?.phoneOtp || "");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [account, setAccount] = useState<{
        session: SessionUser;
        temporaryPassword: string;
    } | null>(null);

    async function handleVerification() {
        setError("");

        if (!rollNumber) {
            setError("Registration information is missing. Please register again.");
            return;
        }

        if (emailOtp.length !== 6 || phoneOtp.length !== 6) {
            setError("Enter both 6-digit codes.");
            return;
        }

        setLoading(true);
        try {
            const response = await verifyOtp(rollNumber, emailOtp, phoneOtp);
            setAccount({
                temporaryPassword: response.temporaryPassword,
                session: {
                    id: response.user._id,
                    userId: response.user.userId,
                    role: response.user.role,
                    rollNumber: response.user.rollNumber,
                    isFirstLogin: true,
                },
            });
        } catch (caught) {
            setError(apiError(caught, "Unable to verify the codes."));
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            title="Verify your account"
            subtitle="Email and SMS delivery is turned off on the server, so the codes from registration are filled in below."
        >
            {account ? (
                <div className="space-y-5">
                    <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">
                        <p>Account created.</p>
                        <p className="mt-2">User id: <span className="font-medium">{account.session.userId}</span></p>
                        <p>Temporary password: <span className="font-medium">{account.temporaryPassword}</span></p>
                    </div>
                    <button
                        type="button"
                        className="w-full py-3 px-4 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800"
                        onClick={() => {
                            completeStudentSignup(account.session);
                            navigate("/account/password", { replace: true });
                        }}
                    >
                        Choose a new password
                    </button>
                </div>
            ) : (
                <div className="space-y-8">
                    <div>
                        <label htmlFor="emailOtp" className="block text-sm font-medium text-gray-700 mb-2">
                            Email OTP
                        </label>
                        <input
                            id="emailOtp"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={emailOtp}
                            onChange={(event) => setEmailOtp(event.target.value.replace(/\D/g, ""))}
                            disabled={loading}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-slate-900"
                        />
                    </div>

                    <div>
                        <label htmlFor="phoneOtp" className="block text-sm font-medium text-gray-700 mb-2">
                            Phone OTP
                        </label>
                        <input
                            id="phoneOtp"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={phoneOtp}
                            onChange={(event) => setPhoneOtp(event.target.value.replace(/\D/g, ""))}
                            disabled={loading}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-slate-900"
                        />
                    </div>

                    {error && <p className="text-sm text-red-600">{error}</p>}

                    <button
                        type="button"
                        onClick={handleVerification}
                        disabled={loading}
                        className="w-full py-3 px-4 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50"
                    >
                        {loading ? "Verifying..." : "Verify account"}
                    </button>
                </div>
            )}
        </AuthLayout>
    );
}
