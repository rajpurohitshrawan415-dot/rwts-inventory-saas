
import { useState } from "react";

function AssignAssetForm({ item, onClose, onSave }) {
  const [assignedTo, setAssignedTo] = useState(
    item.assignedTo === "Unassigned" ? "" : item.assignedTo
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isAssigned = item.assignedTo !== "Unassigned";

  async function handleSubmit() {
    if (!assignedTo.trim()) {
      setError("Please enter an employee name.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const result = await onSave({ assignedTo: assignedTo.trim() });
      if (result?.success) onClose();
      else setError(result?.message || "Unable to update assignment.");
    } catch (err) {
      setError(err.message || "Unable to update assignment.");
    } finally {
      setSaving(false);
    }
  }

  async function handleUnassign() {
    setSaving(true);
    setError("");

    try {
      const result = await onSave({ assignedTo: "Unassigned" });
      if (result?.success) onClose();
      else setError(result?.message || "Unable to return asset.");
    } catch (err) {
      setError(err.message || "Unable to return asset.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold">
          {!isAssigned ? "Assign Asset" : "Reassign Asset"}
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Asset: {item.name} ({item.assetTag})
        </p>

        <div className="mt-4 rounded-lg bg-slate-50 p-3">
          <p className="text-xs text-slate-500">Currently Assigned To</p>
          <p className="mt-1 text-sm font-medium text-slate-800">{item.assignedTo}</p>
        </div>

        <label className="mt-5 mb-2 block text-sm font-medium">Employee Name</label>
        <input
          value={assignedTo}
          onChange={(e) => {
            setAssignedTo(e.target.value);
            setError("");
          }}
          placeholder="Enter employee name"
          className="w-full rounded-lg border p-2.5"
        />

        {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          {isAssigned && (
            <button onClick={handleUnassign} disabled={saving}
              className="mr-auto rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50">
              {saving ? "Saving..." : "Unassign Asset"}
            </button>
          )}

          <button onClick={onClose} disabled={saving}
            className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50">
            Cancel
          </button>

          <button onClick={handleSubmit}
            disabled={saving || !assignedTo.trim() || assignedTo.trim() === item.assignedTo}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50">
            {saving ? "Saving..." : "Save Assignment"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AssignAssetForm;
