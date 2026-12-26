
import { useState } from "react";
import { Building2, X } from "lucide-react";

function DepartmentForm({ department, onSave, onClose }) {
  const [name, setName] = useState(department?.name || "");
  const [code, setCode] = useState(department?.code || "");
  const [description, setDescription] = useState(department?.description || "");
  const [status, setStatus] = useState(department?.status || "Active");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const result = await onSave({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        description: description.trim(),
        status,
      });

      if (result?.success) onClose();
      else setError(result?.message || "Unable to save department.");
    } catch (err) {
      setError(err.message || "Unable to save department.");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
      <form
        onSubmit={handleSubmit}
        className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-slate-200 p-6 sm:p-7">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Building2 size={25} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {department ? "Edit Department" : "Create Department"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Organise your workspace into departments.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close form"
          >
            <X size={21} />
          </button>
        </div>

        <div className="space-y-6 p-6 sm:p-7">
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Department information
            </h3>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Department Name">
                <input
                  required
                  maxLength={150}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Human Resources"
                  className={inputClass}
                />
              </Field>
              <Field label="Department Code">
                <input
                  required
                  maxLength={30}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. HR"
                  className={inputClass}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Description" optional>
                  <textarea
                    maxLength={500}
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the department's purpose and responsibilities..."
                    className={`${inputClass} resize-y`}
                  />
                </Field>
              </div>
            </div>
          </section>

          <section className="border-t border-slate-200 pt-5">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Department settings
            </h3>
            <Field label="Department Status">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={inputClass}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </Field>
          </section>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 rounded-b-2xl border-t border-slate-200 bg-slate-50 p-6 sm:flex-row sm:px-7">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-base font-medium text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            disabled={saving}
            type="submit"
            className="rounded-lg bg-blue-600 px-6 py-3 text-base font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : department ? "Save Changes" : "Create Department"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, optional, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        {optional ? (
          <span className="ml-1 font-normal text-slate-400">(Optional)</span>
        ) : (
          <span className="ml-1 text-red-500">*</span>
        )}
      </span>
      {children}
    </label>
  );
}

export default DepartmentForm;
