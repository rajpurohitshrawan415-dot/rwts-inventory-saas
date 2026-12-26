
import { useState } from "react";
import { Plus, Search, Users } from "lucide-react";
import useMembers from "../hooks/useMembers";
import useDepartments from "../hooks/useDepartments";
import useRoles from "../hooks/useRoles";
import { useWorkspace } from "../context/WorkspaceContext";
import MemberTable from "../components/members/MemberTable";
import MemberForm from "../components/members/MemberForm";

function Members() {
  const {
    members, loading, error, saveMember,
    deleteMember, toggleMemberStatus,
  } = useMembers();

  const { departments } = useDepartments();
  const { roles } = useRoles();
  const { activeWorkspace } = useWorkspace();

  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Only workspace owners and admins can manage members.
  const canManageMembers = ["owner", "admin"].includes(
    activeWorkspace?.role
  );

  const filtered = members.filter((member) => {
    const term = searchTerm.trim().toLowerCase();

    const matches = [member.name, member.email]
      .some((value) => (value || "").toLowerCase().includes(term));

    return matches &&
      (roleFilter === "all" || member.role === roleFilter) &&
      (statusFilter === "all" || member.status === statusFilter);
  });

  function closeForm() {
    setShowForm(false);
    setEditingMember(null);
  }

  async function handleDelete(member) {
    if (!window.confirm(`Remove "${member.name}" from this workspace?`)) {
      return;
    }

    const result = await deleteMember(member.id);
    if (!result.success) window.alert(result.message);
  }

  async function handleToggle(member) {
    const result = await toggleMemberStatus(member);
    if (!result.success) window.alert(result.message);
  }

  const activeCount = members.filter(
    (m) => m.status === "Active"
  ).length;

  const inactiveCount = members.filter(
    (m) => m.status === "Inactive"
  ).length;

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Members & Access
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage workspace members and their access roles.
          </p>
        </div>

        {canManageMembers && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Member
          </button>
        )}
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Total Members" value={members.length} icon />
        <StatCard title="Active Members" value={activeCount} />
        <StatCard title="Inactive Members" value={inactiveCount} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex flex-wrap gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search members..."
              className="w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-lg border px-3 py-2.5 text-sm"
          >
            <option value="all">All Roles</option>
            {roles.map((role) => (
              <option key={role.value} value={role.value}>
                {role.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border px-3 py-2.5 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading members...
          </p>
        ) : (
          <MemberTable
            members={filtered}
            actorRole={activeWorkspace?.role}
            onEdit={(member) => {
              setEditingMember(member);
              setShowForm(true);
            }}
            onDelete={handleDelete}
            onToggleStatus={handleToggle}
          />
        )}
      </section>

      {showForm && canManageMembers && (
        <MemberForm
          key={editingMember?.id || "new"}
          member={editingMember}
          roles={roles}
          departments={departments}
          canAssignAdmin={activeWorkspace?.role === "owner"}
          onSave={(data) => saveMember(data, editingMember?.id)}
          onClose={closeForm}
        />
      )}
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      {icon && <Users size={21} className="text-blue-600" />}
      <p className="mt-3 text-sm text-slate-500">{title}</p>
      <h3 className="mt-1 text-2xl font-bold text-slate-900">
        {value}
      </h3>
    </div>
  );
}

export default Members;
