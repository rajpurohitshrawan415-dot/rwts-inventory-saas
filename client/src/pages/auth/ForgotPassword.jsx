import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Lock,
  Mail,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import { authAPI } from "../../services/api";

function ForgotPassword() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    otp: "",
    new_password: "",
    confirmPassword: "",
  });

  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const requestOTP = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      await authAPI.requestOTP({
        email: form.email.trim(),
        purpose: "password_reset",
      });

      setOtpSent(true);
      setMessage(
        "If your account is eligible, a password reset OTP has been sent."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (form.new_password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.new_password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      // Step 1: Reset password
      await authAPI.resetPassword({
        email: form.email.trim(),
        otp: form.otp,
        new_password: form.new_password,
      });

      // Step 2: Automatically login with the new password
      try {
        const data = await authAPI.login({
          email: form.email.trim(),
          password: form.new_password,
        });

        // Step 3: Save authenticated session
        localStorage.setItem("rwts_access_token", data.access_token);

        localStorage.setItem(
          "rwts_user",
          JSON.stringify({
            id: data.user_id,
            email: data.email,
            full_name: data.full_name,
          })
        );

        // Step 4: Redirect to dashboard
        navigate("/app", { replace: true });
      } catch (loginError) {
        setOtpSent(false);
        setMessage(
          "Password reset successfully! Automatic login failed. Please sign in using your new password."
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <ShieldCheck size={30} />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Reset your password
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            We'll send a verification code to your email.
          </p>
        </div>

        {!otpSent ? (
          <form onSubmit={requestOTP} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Email address
              </label>

              <div className="flex items-center rounded-lg border px-3">
                <Mail size={18} className="text-slate-400" />

                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="you@example.com"
                  className="w-full p-3 outline-none"
                />
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send reset OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={resetPassword} className="space-y-5">
            <p className="text-sm text-slate-500">
              Resetting password for {form.email}
            </p>

            <input
              required
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              value={form.otp}
              onChange={(e) =>
                setForm({
                  ...form,
                  otp: e.target.value.replace(/\D/g, "").slice(0, 6),
                })
              }
              placeholder="Six-digit OTP"
              className="w-full rounded-lg border p-3 text-center text-xl tracking-widest"
            />

            {/* New Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                New password
              </label>

              <div className="flex items-center rounded-lg border px-3">
                <Lock size={18} className="text-slate-400" />

                <input
                  required
                  type={showPassword ? "text" : "password"}
                  minLength={8}
                  maxLength={128}
                  value={form.new_password}
                  onChange={(e) =>
                    setForm({ ...form, new_password: e.target.value })
                  }
                  placeholder="New password"
                  className="w-full p-3 outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-500 hover:text-blue-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Confirm new password
              </label>

              <div className="flex items-center rounded-lg border px-3">
                <Lock size={18} className="text-slate-400" />

                <input
                  required
                  type={showConfirmPassword ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={(e) =>
                    setForm({ ...form, confirmPassword: e.target.value })
                  }
                  placeholder="Confirm new password"
                  className="w-full p-3 outline-none"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="text-slate-500 hover:text-blue-600"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <button
              disabled={loading || form.otp.length !== 6}
              className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white disabled:opacity-60"
            >
              {loading ? "Resetting..." : "Reset password"}
            </button>
          </form>
        )}

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {message && (
          <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}

        <p className="mt-6 text-center text-sm text-slate-500">
          <Link to="/login" className="font-semibold text-blue-600">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;