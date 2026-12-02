import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import { register } from "../../api/auth.api";
import { apiError } from "../../api/axios";
import { buttonClass, inputClass } from "../../components/ui/Feedback";

export default function Register() {
    const navigate = useNavigate();

    const [rollNumber, setRollNumber] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");

        if (!rollNumber.trim()) {
            setError("Please enter your roll number.");
            return;
        }

        setLoading(true);

        try {
            const result = await register(rollNumber.trim());

            if (result.status === "Success") {
                navigate("/verify-otp", {
                    replace: true,
                    state: {
                        rollNumber: rollNumber.trim(),
                        emailOtp: result.emailOtp || "",
                        phoneOtp: result.phoneOtp || "",
                    },
                });
            } else {
                setError(result.message);
            }
        } catch (caught) {
            setError(
                apiError(
                    caught,
                    "Unable to register with this roll number. It must already be in the student registry."
                )
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Register using your university roll number"
        >
            <form className="space-y-5" onSubmit={handleSubmit}>
                <div>
                    <label
                        htmlFor="rollNumber"
                        className="block text-sm font-medium text-[#3B362E] mb-1.5"
                    >
                        Roll Number
                    </label>

                    <input
                        id="rollNumber"
                        name="rollNumber"
                        type="text"
                        value={rollNumber}
                        onChange={(event) => setRollNumber(event.target.value)}
                        placeholder="Enter your university roll number"
                        disabled={loading}
                        className={inputClass}
                    />

                    <p className="mt-2 text-xs text-[#787064]">
                        Use the roll number registered with the university.
                    </p>

                    {error && (
                        <p className="mt-2 text-sm text-red-600">{error}</p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className={`${buttonClass} w-full py-3`}
                >
                    {loading ? "Checking..." : "Continue"}
                </button>
            </form>

            <div className="mt-6 text-center text-sm text-[#6E675C]">
                Already have an account?{" "}
                <button
                    type="button"
                    className="font-semibold text-[#112925] hover:underline cursor-pointer"
                    onClick={() => navigate("/login")}
                >
                    Sign in
                </button>
            </div>
        </AuthLayout>
    );
}