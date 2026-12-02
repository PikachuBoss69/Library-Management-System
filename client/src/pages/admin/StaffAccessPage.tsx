import { useState } from "react";
import { registerStaff, verifyStaff } from "../../api/auth.api";
import { apiError } from "../../api/axios";
import {
    Notice,
    buttonClass,
    inputClass,
} from "../../components/ui/Feedback";

export default function StaffAccessPage() {
    const [employeId, setEmployeId] = useState("");
    const [role, setRole] = useState<"librarian" | "admin">("librarian");
    const [emailOtp, setEmailOtp] = useState("");
    const [phoneOtp, setPhoneOtp] = useState("");
    const [step, setStep] = useState<"id" | "otp" | "done">("id");
    const [created, setCreated] = useState<{ userId: string; temporaryPassword: string; role: string } | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function sendCodes(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setLoading(true);
        try {
            const result = await registerStaff(employeId.trim());
            setEmailOtp(result.emailOtp || "");
            setPhoneOtp(result.phoneOtp || "");
            setStep("otp");
        } catch (caught) {
            setError(apiError(caught, "This employee id is not in the staff registry, or the account already exists."));
        } finally {
            setLoading(false);
        }
    }

    async function confirm(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setLoading(true);
        try {
            const result = await verifyStaff({
                employeId: employeId.trim(),
                role,
                emailOtp,
                phoneOtp,
            });
            setCreated({
                userId: result.user.userId,
                temporaryPassword: result.temporaryPassword,
                role: result.user.role,
            });
            setStep("done");
        } catch (caught) {
            setError(apiError(caught, "Unable to verify the staff account."));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <section>
                <p className="text-sm text-gray-500">Administration</p>
                <h1 className="mt-1 text-2xl font-semibold text-gray-900">Staff accounts</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Only an admin can create a librarian or another admin. The employee id must already exist in the staff registry. Email delivery is off, so the verification codes appear here.
                </p>
            </section>

            {role === "admin" && step !== "done" && (
                <Notice tone="info">
                    Creating an admin replaces the current admin account. Prefer librarian unless you mean to hand over this login.
                </Notice>
            )}

            {error && <Notice tone="error">{error}</Notice>}

            {step === "id" && (
                <form onSubmit={sendCodes} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
                    <label className="block text-sm font-medium text-gray-700" htmlFor="employeId">
                        Employee id
                    </label>
                    <input id="employeId" className={inputClass} value={employeId} onChange={(event) => setEmployeId(event.target.value)} required />
                    <label className="block text-sm font-medium text-gray-700" htmlFor="role">
                        Role
                    </label>
                    <select id="role" className={inputClass} value={role} onChange={(event) => setRole(event.target.value as "librarian" | "admin")}>
                        <option value="librarian">Librarian</option>
                        <option value="admin">Admin</option>
                    </select>
                    <button className={buttonClass} disabled={loading} type="submit">
                        {loading ? "Sending..." : "Continue"}
                    </button>
                </form>
            )}

            {step === "otp" && (
                <form onSubmit={confirm} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
                    <p className="text-sm text-gray-600">
                        Codes for employee {employeId}. Share the finished login only with that person.
                    </p>
                    <input className={inputClass} inputMode="numeric" maxLength={6} value={emailOtp} onChange={(event) => setEmailOtp(event.target.value.replace(/\D/g, ""))} placeholder="Email code" required />
                    <input className={inputClass} inputMode="numeric" maxLength={6} value={phoneOtp} onChange={(event) => setPhoneOtp(event.target.value.replace(/\D/g, ""))} placeholder="Phone code" required />
                    <button className={buttonClass} disabled={loading} type="submit">
                        {loading ? "Creating..." : "Create account"}
                    </button>
                </form>
            )}

            {step === "done" && created && (
                <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-2">
                    <h2 className="font-medium text-gray-900">Account created</h2>
                    <p className="text-sm text-gray-600">You are still signed in as the current admin.</p>
                    <p className="text-sm text-gray-900">User id: <span className="font-medium">{created.userId}</span></p>
                    <p className="text-sm text-gray-900">Temporary password: <span className="font-medium">{created.temporaryPassword}</span></p>
                    <p className="text-sm text-gray-500 capitalize">Role: {created.role}. They should change this password on first login.</p>
                    <button
                        type="button"
                        className={buttonClass}
                        onClick={() => {
                            setStep("id");
                            setCreated(null);
                            setEmployeId("");
                            setEmailOtp("");
                            setPhoneOtp("");
                        }}
                    >
                        Register another
                    </button>
                </div>
            )}
        </div>
    );
}
