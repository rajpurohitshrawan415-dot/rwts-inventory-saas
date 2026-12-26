
import { Pencil, Trash2, UserRound } from "lucide-react";

function MemberTable({
  members,
  onEdit,
  onDelete,
  onToggleStatus,
  actorRole,
}) {
  if (!members.length) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        No members found.
      </div>
    );
  }

  const statusStyle = {
    Active: "bg-emerald-50 text-emerald-700",
    Inactive: "bg-slate-100 text-slate-600",
    Pending: "bg-amber-50 text-amber-700",
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3">Member</th>
            <th className="px-4 py-3">Department</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {members.map((member) => {
            const isOwner = member.role === "owner";
            const protectedAdmin =
              actorRole === "admin" && member.role === "admin";

            const canManage =
              ["owner", "admin"].includes(actorRole) &&
              !isOwner &&
              !protectedAdmin;

            return (
              <tr key={member.id} className="hover:bg-slate-50">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-blue-50 p-2 text-blue-600">
                      <UserRound size={18} />
                    </div>

                    <div>
                      <p className="font-medium text-slate-800">
                        {member.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {member.email}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-4 text-slate-600">
                  {member.department || "—"}
                </td>

                <td className="px-4 py-4">
                  <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                    {member.role.charAt(0).toUpperCase() +
                      member.role.slice(1)}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <button
                    disabled={!canManage || member.status === "Pending"}
                    onClick={() => onToggleStatus(member)}
                    title={
                      !canManage
                        ? "This account is protected"
                        : "Change member status"
                    }
                    className={`rounded-full px-2.5 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-70 ${
                      statusStyle[member.status] || statusStyle.Inactive
                    }`}
                  >
                    {member.status}
                  </button>
                </td>

                <td className="px-4 py-4">
                  <div className="flex gap-2">
                    <button
                      disabled={!canManage}
                      onClick={() => onEdit(member)}
                      title="Edit member"
                      className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      disabled={!canManage}
                      onClick={() => onDelete(member)}
                      title="Remove member"
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default MemberTable;
