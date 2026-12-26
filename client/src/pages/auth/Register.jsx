import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Package, Mail, User, ArrowRight } from "lucide-react";
import { authAPI } from "../../services/api";

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const registration = {
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
      };

      await authAPI.requestOTP({
        email: registration.email,
        purpose: "registration",
      });

      sessionStorage.setItem("rwts_registration", JSON.stringify(registration));
      navigate("/verify-email");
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
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Package size={30} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
          <p className="mt-2 text-sm text-slate-500">Get started with RWTS Inventory</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Full name</label>
            <div className="flex items-center rounded-lg border px-3">
              <User size={18} className="text-slate-400" />
              <input
                required
                minLength={2}
                maxLength={150}
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="Enter your full name"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Email address</label>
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

          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

          <button
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Sending OTP..." : "Continue"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-blue-600">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;