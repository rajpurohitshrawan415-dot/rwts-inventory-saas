
import { useState } from "react";
import { permissionGroups } from "../../data/roleData";

function RoleForm({ role, onSave, onClose }) {
  const [name, setName] = useState(role?.name || "");
  const [description, setDescription] = useState(
    role?.description || ""
  );
  const [permissions, setPermissions] = useState(
    role?.permissions || []
  );
  const [error, setError] = useState("");

  function togglePermission(id) {
    setPermissions((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function handleSubmit(event) {
    event.preventDefault();

    const result = onSave({
      name,
      description,
      permissions,
    });

    if (result.success) {
      onClose();
    } else {
      setError(result.message);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
      >
        <h2 className="text-lg font-semibold text-slate-900">
          {role ? "View Role Permissions" : "Create Custom Role"}
        </h2>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Role Name *
            </label>
            <input
              required
              disabled={role?.isSystem}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Inventory Supervisor"
              className="w-full rounded-lg border p-2.5 disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Description
            </label>
            <textarea
              disabled={role?.isSystem}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Describe this role..."
              className="w-full rounded-lg border p-2.5 disabled:bg-slate-100"
            />
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <h3 className="font-semibold text-slate-800">
            Permissions
          </h3>

          {permissionGroups.map((group) => (
            <div
              key={group.name}
              className="rounded-lg border border-slate-200 p-4"
            >
              <h4 className="mb-3 text-sm font-semibold text-slate-800">
                {group.name}
              </h4>

              <div className="grid gap-3 sm:grid-cols-2">
                {group.permissions.map((permission) => (
                  <label
                    key={permission.id}
                    className="flex items-center gap-2 text-sm text-slate-600"
                  >
                    <input
                      type="checkbox"
                      checked={permissions.includes(permission.id)}
                      disabled={role?.isSystem}
                      onChange={() => togglePermission(permission.id)}
                      className="h-4 w-4 rounded"
                    />
                    {permission.label}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Close
          </button>

          {!role?.isSystem && (
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              {role ? "Update Role" : "Create Role"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default RoleForm;
