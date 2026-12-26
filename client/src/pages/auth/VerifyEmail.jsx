import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ShieldCheck } from "lucide-react";
import { authAPI } from "../../services/api";

function VerifyEmail() {
  const navigate = useNavigate();
  const registration = JSON.parse(
    sessionStorage.getItem("rwts_registration") || "null"
  );

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await authAPI.verifyOTP({
        email: registration.email,
        otp,
        purpose: "registration",
      });

      sessionStorage.setItem(
        "rwts_verified_registration",
        JSON.stringify(registration)
      );
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!registration) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <div className="rounded-xl bg-white p-8 text-center shadow-lg">
          <p className="text-slate-700">No registration found.</p>
          <Link to="/register" className="mt-4 inline-block text-blue-600">
            Start registration
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
          {success ? <ShieldCheck size={30} /> : <Mail size={30} />}
        </div>

        <h1 className="text-2xl font-bold text-slate-900">
          {success ? "Email verified!" : "Verify your email"}
        </h1>
        <p className="mt-3 text-sm text-slate-500">
          {success
            ? "Your email has been verified successfully."
            : `Enter the six-digit OTP sent to ${registration.email}`}
        </p>

        {!success && (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <input
              required
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Enter 6-digit OTP"
              className="w-full rounded-lg border p-4 text-center text-2xl tracking-[10px] outline-none focus:border-blue-500"
            />

            {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

            <button
              disabled={loading || otp.length !== 6}
              className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>
        )}

        {success && (
          <button
            onClick={() => navigate("/set-password")}
            className="mt-7 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Continue to password setup
          </button>
        )}
      </div>
    </div>
  );
}

export default VerifyEmail;