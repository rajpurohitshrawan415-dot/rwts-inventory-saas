
import { Pencil, Trash2, ShieldCheck } from "lucide-react";

function RoleTable({ roles, onEdit, onDelete }) {
  if (roles.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        No roles available.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Description</th>
            <th className="px-4 py-3">Permissions</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {roles.map((role) => (
            <tr key={role.id} className="hover:bg-slate-50">
              <td className="px-4 py-4">
                <div className="flex items-center gap-2 font-medium text-slate-800">
                  <ShieldCheck size={17} className="text-blue-600" />
                  {role.name}
                </div>
              </td>

              <td className="px-4 py-4 text-slate-600">
                {role.description || "—"}
              </td>

              <td className="px-4 py-4 text-slate-600">
                {role.permissions.length} permissions
              </td>

              <td className="px-4 py-4">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  role.isSystem
                    ? "bg-blue-50 text-blue-700"
                    : "bg-purple-50 text-purple-700"
                }`}>
                  {role.isSystem ? "System" : "Custom"}
                </span>
              </td>

              <td className="px-4 py-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => onEdit(role)}
                    title="Edit permissions"
                    className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <Pencil size={16} />
                  </button>

                  {!role.isSystem && (
                    <button
                      onClick={() => onDelete(role)}
                      title="Delete role"
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default RoleTable;
