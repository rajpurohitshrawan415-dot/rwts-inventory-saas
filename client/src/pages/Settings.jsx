
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound, ShieldCheck, Building2, LogOut, Save, X,
} from "lucide-react";
import { userAPI, workspaceAPI } from "../services/api";

function Settings() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [workspace, setWorkspace] = useState("");
  const [workspaceId, setWorkspaceId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const [user, workspaces] = await Promise.all([
          userAPI.getMe(),
          workspaceAPI.getAll(),
        ]);

        const savedId = localStorage.getItem("rwts_active_workspace_id");
        const selected = workspaces.find((w) => w.id === savedId)
          || workspaces[0];

        setName(user.full_name || "");
        setEmail(user.email || "");

        localStorage.setItem("rwts_user", JSON.stringify(user));

        if (selected) {
          setWorkspace(selected.name);
          setWorkspaceId(selected.id);
          localStorage.setItem("rwts_active_workspace_id", selected.id);
          localStorage.setItem("rwts_workspace_name", selected.name);
        }

        window.dispatchEvent(new Event("rwts-profile-updated"));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const updated = await userAPI.updateMe(name.trim());
      setName(updated.full_name);
      localStorage.setItem("rwts_user", JSON.stringify(updated));
      window.dispatchEvent(new Event("rwts-profile-updated"));
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveWorkspace(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const updated = await workspaceAPI.update(
        workspaceId,
        workspace.trim()
      );

      setWorkspace(updated.name);
      localStorage.setItem("rwts_workspace_name", updated.name);
      window.dispatchEvent(new Event("rwts-profile-updated"));
      setMessage("Workspace updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function logout() {
    localStorage.removeItem("rwts_access_token");
    localStorage.removeItem("rwts_user");
    localStorage.removeItem("rwts_workspace_name");
    localStorage.removeItem("rwts_active_workspace_id");

    sessionStorage.removeItem("rwts_registration");
    sessionStorage.removeItem("rwts_verified_registration");

    navigate("/login", { replace: true });
  }

  const section = "rounded-2xl border border-slate-200 bg-white p-5 sm:p-6";
  const field = "mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500";

  if (loading) {
    return <p className="p-6 text-sm text-slate-500">Loading settings...</p>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account and workspace preferences.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {message && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}

      <form onSubmit={saveProfile} className={section}>
        <div className="mb-5 flex items-center gap-3">
          <UserRound className="text-blue-600" />
          <div>
            <h2 className="font-semibold text-slate-800">Account Settings</h2>
            <p className="text-xs text-slate-500">Your personal information</p>
          </div>
        </div>

        <label className="text-sm font-medium text-slate-700">
          Full Name
          <input
            className={field}
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            maxLength={150}
            required
          />
        </label>

        <label className="mt-4 block text-sm font-medium text-slate-700">
          Email Address
          <input className={`${field} bg-slate-50 text-slate-500`}
            value={email} readOnly />
        </label>

        <button disabled={saving}
          className="mt-6 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          <Save size={16} /> Save Profile
        </button>
      </form>

      <form onSubmit={saveWorkspace} className={section}>
        <div className="mb-5 flex items-center gap-3">
          <Building2 className="text-indigo-600" />
          <div>
            <h2 className="font-semibold text-slate-800">Workspace Settings</h2>
            <p className="text-xs text-slate-500">Manage your organization</p>
          </div>
        </div>

        <label className="text-sm font-medium text-slate-700">
          Workspace Name
          <input
            className={field}
            value={workspace}
            onChange={(e) => setWorkspace(e.target.value)}
            minLength={2}
            maxLength={150}
            required
          />
        </label>

        <button disabled={saving || !workspaceId}
          className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          <Save size={16} className="mr-2 inline" />
          Save Workspace
        </button>
      </form>

      <div className={section}>
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-green-600" />
          <div>
            <h2 className="font-semibold text-slate-800">Security</h2>
            <p className="text-sm text-slate-500">
              Password and authentication management.
            </p>
          </div>
        </div>
        <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
          Additional security settings will be available soon.
        </p>
      </div>

      <div className={`${section} border-red-200`}>
        <div className="flex items-center gap-3">
          <LogOut className="text-red-600" />
          <div>
            <h2 className="font-semibold text-slate-800">Logout</h2>
            <p className="text-sm text-slate-500">
              Sign out of your RWTS Inventory account.
            </p>
          </div>
        </div>

        <button type="button" onClick={() => setShowLogout(true)}
          className="mt-4 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700">
          Logout
        </button>
      </div>

      {showLogout && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">Confirm Logout</h2>
              <button type="button" onClick={() => setShowLogout(false)}>
                <X size={20} />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-600">
              Are you sure you want to logout from RWTS Inventory?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setShowLogout(false)}
                className="rounded-lg border px-4 py-2 text-sm">
                Cancel
              </button>
              <button type="button" onClick={logout}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white">
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;
