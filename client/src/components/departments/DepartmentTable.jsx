
import { Pencil, Trash2 } from "lucide-react";

function DepartmentTable({ departments, onEdit, onDelete }) {
  if (departments.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        No departments found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3">Department</th>
            <th className="px-4 py-3">Code</th>
            <th className="px-4 py-3">Description</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {departments.map((department) => (
            <tr key={department.id} className="hover:bg-slate-50">
              <td className="px-4 py-4 font-medium text-slate-800">
                {department.name}
              </td>
              <td className="px-4 py-4 text-slate-500">
                {department.code}
              </td>
              <td className="max-w-xs px-4 py-4 text-slate-600">
                {department.description || "—"}
              </td>
              <td className="px-4 py-4">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  department.status === "Active"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}>
                  {department.status}
                </span>
              </td>
              <td className="px-4 py-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => onEdit(department)}
                    title="Edit department"
                    className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => onDelete(department)}
                    title="Delete department"
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DepartmentTable;
