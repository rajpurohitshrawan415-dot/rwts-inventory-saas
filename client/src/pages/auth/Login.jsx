import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Package, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { authAPI } from "../../services/api";

function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("password");
  const [form, setForm] = useState({ email: "", password: "", otp: "" });
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const saveSession = (data) => {
    localStorage.setItem("rwts_access_token", data.access_token);
    localStorage.setItem("rwts_user", JSON.stringify({
      id: data.user_id,
      email: data.email,
      full_name: data.full_name,
    }));
    navigate("/app", { replace: true });
  };

  const sendOTP = async () => {
    if (!form.email.trim()) {
      setError("Enter your email address first.");
      return;
    }

    setError("");
    setMessage("");
    setLoading(true);

    try {
      await authAPI.requestOTP({
        email: form.email.trim(),
        purpose: "login",
      });
      setOtpSent(true);
      setMessage("If your account is eligible, an OTP has been sent.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const data = mode === "password"
        ? await authAPI.login({
            email: form.email.trim(),
            password: form.password,
          })
        : await authAPI.loginWithOTP({
            email: form.email.trim(),
            otp: form.otp,
          });

      saveSession(data);
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setOtpSent(false);
    setForm({ ...form, password: "", otp: "" });
    setError("");
    setMessage("");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Package size={30} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-500">
            Sign in to your RWTS Inventory account
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => changeMode("password")}
            className={`rounded-md py-2 text-sm font-medium ${
              mode === "password" ? "bg-white text-blue-600 shadow" : "text-slate-500"
            }`}
          >
            Password
          </button>
          <button
            type="button"
            onClick={() => changeMode("otp")}
            className={`rounded-md py-2 text-sm font-medium ${
              mode === "otp" ? "bg-white text-blue-600 shadow" : "text-slate-500"
            }`}
          >
            Email OTP
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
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
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          {mode === "password" ? (
            <div>
              <div className="mb-2 flex justify-between">
                <label className="text-sm font-medium text-slate-700">Password</label>
                <Link to="/forgot-password" className="text-sm font-medium text-blue-600">
                  Forgot password?
                </Link>
              </div>
              <div className="flex items-center rounded-lg border px-3">
                <Lock size={18} className="text-slate-400" />
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter your password"
                  className="w-full p-3 outline-none"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Six-digit OTP
              </label>
              <input
                required
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={form.otp}
                onChange={(e) => setForm({
                  ...form,
                  otp: e.target.value.replace(/\D/g, "").slice(0, 6),
                })}
                placeholder="Enter OTP"
                className="w-full rounded-lg border p-3 text-center text-xl tracking-widest outline-none"
              />
              <button
                type="button"
                onClick={sendOTP}
                disabled={loading}
                className="mt-3 text-sm font-semibold text-blue-600 disabled:opacity-50"
              >
                {loading ? "Sending..." : otpSent ? "Resend OTP" : "Send OTP"}
              </button>
            </div>
          )}

          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
          {message && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}

          <button
            disabled={loading || (mode === "otp" && !otpSent)}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Please wait..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-blue-600">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;