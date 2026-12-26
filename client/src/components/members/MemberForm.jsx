import { useState } from "react";

function MemberForm({
  member, roles, departments, canAssignAdmin, onSave, onClose,
}) {
  const [email, setEmail] = useState(member?.email || "");
  const [role, setRole] = useState(member?.role || "member");
  const [departmentId, setDepartmentId] = useState(member?.departmentId || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const availableRoles = roles.filter((item) =>
    canAssignAdmin || !["owner", "admin"].includes(item.value)
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const result = await onSave({
      email, role, departmentId,
    });

    setSaving(false);
    if (result.success) onClose();
    else setError(result.message || "Unable to save member.");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">
          {member ? "Edit Member" : "Add Workspace Member"}
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          {member
            ? "Update this member's workspace role and department."
            : "Enter the email of an existing, verified RWTS account."}
        </p>

        <div className="mt-5 space-y-4">
          {!member && (
            <Field label="RWTS Account Email">
              <input required type="email" value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="person@example.com"
                className="w-full rounded-lg border p-2.5 text-sm" />
            </Field>
          )}

          {member && (
            <div className="rounded-lg bg-slate-50 p-3 text-sm">
              <p className="font-medium text-slate-800">{member.name}</p>
              <p className="text-slate-500">{member.email}</p>
            </div>
          )}

          <Field label="Department">
            <select value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full rounded-lg border p-2.5 text-sm">
              <option value="">No department</option>
              {departments.filter((d) => d.status === "Active").map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </Field>

          <Field label="Workspace Role">
            <select required value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border p-2.5 text-sm">
              {availableRoles.map((item) => (
                <option key={item.value} value={item.value}>{item.name}</option>
              ))}
            </select>
          </Field>
        </div>

        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" disabled={saving} onClick={onClose}
            className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
          <button type="submit" disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-60">
            {saving ? "Saving..." : member ? "Update Member" : "Add Member"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}

export default MemberForm;