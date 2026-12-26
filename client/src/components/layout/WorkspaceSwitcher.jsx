
import { useState } from "react";
import { Building2, ChevronDown, Plus, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

function WorkspaceSwitcher() {
  const {
    workspaces,
    activeWorkspace,
    setActiveWorkspace,
    createWorkspace,
    loading,
    error,
  } = useWorkspace();

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    setFormError("");

    const result = await createWorkspace(name);

    setSaving(false);

    if (result.success) {
      setName("");
      setShowCreate(false);
    } else {
      setFormError(result.message);
    }
  }

  function handleChange(event) {
    const selected = workspaces.find((item) => item.id === event.target.value);
    if (selected) setActiveWorkspace(selected);
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <Building2 size={20} />
        </div>

        <div className="relative min-w-0 flex-1">
          <select
            value={activeWorkspace?.id || ""}
            onChange={handleChange}
            disabled={loading || workspaces.length === 0}
            className="w-full appearance-none truncate bg-transparent pr-6 text-sm font-semibold text-slate-800 outline-none"
            aria-label="Switch workspace"
          >
            {workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>
          <ChevronDown
            size={15}
            className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <p className="mt-1 text-xs capitalize text-slate-500">
            {activeWorkspace?.role || "Workspace"} · Active
          </p>
        </div>
      </div>

      <button
        onClick={() => setShowCreate(true)}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-indigo-300 px-3 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
      >
        <Plus size={17} /> Create workspace
      </button>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      {showCreate && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Create workspace</h2>
              <button type="button" onClick={() => setShowCreate(false)} aria-label="Close">
                <X size={21} />
              </button>
            </div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Workspace name
            </label>
            <input
              autoFocus
              required
              minLength={2}
              maxLength={150}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Jaipur Branch"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-2 text-xs text-slate-500">
              You'll become the owner of this workspace.
            </p>

            {formError && <p className="mt-3 text-sm text-red-600">{formError}</p>}

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setShowCreate(false)} className="rounded-lg border px-4 py-2.5 text-sm">
                Cancel
              </button>
              <button disabled={saving} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                {saving ? "Creating..." : "Create workspace"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default WorkspaceSwitcher;
