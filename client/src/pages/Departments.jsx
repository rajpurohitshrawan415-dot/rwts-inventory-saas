
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Plus, Building2 } from "lucide-react";
import useDepartments from "../hooks/useDepartments";
import DepartmentForm from "../components/departments/DepartmentForm";
import DepartmentTable from "../components/departments/DepartmentTable";

function Departments() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    departments,
    loading,
    error,
    saveDepartment,
    deleteDepartment,
  } = useDepartments();

  const [showForm, setShowForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (!location.state?.openAddForm) return;

    setEditingDepartment(null);
    setShowForm(true);

    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [location.key]);

  const filtered = departments.filter((department) => {
    const term = searchTerm.trim().toLowerCase();

    const matches = [department.name, department.code].some(
      (value) => (value || "").toLowerCase().includes(term)
    );

    return (
      matches &&
      (statusFilter === "all" || department.status === statusFilter)
    );
  });

  function closeForm() {
    setShowForm(false);
    setEditingDepartment(null);
  }

  async function handleDelete(department) {
    if (!window.confirm(`Delete "${department.name}"?`)) return;

    const result = await deleteDepartment(department.id);

    if (!result.success) {
      window.alert(result.message);
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Departments
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage your organization's departments.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingDepartment(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Department
        </button>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Departments"
          value={departments.length}
          icon
        />

        <StatCard
          title="Active Departments"
          value={departments.filter((d) => d.status === "Active").length}
        />

        <StatCard
          title="Inactive Departments"
          value={departments.filter((d) => d.status === "Inactive").length}
        />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search departments..."
            className="w-full rounded-lg border px-3 py-2.5 text-sm sm:max-w-xs"
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border px-3 py-2.5 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {error && <ErrorMessage message={error} />}

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading departments...
          </p>
        ) : (
          <DepartmentTable
            departments={filtered}
            onEdit={(item) => {
              setEditingDepartment(item);
              setShowForm(true);
            }}
            onDelete={handleDelete}
          />
        )}
      </section>

      {showForm && (
        <DepartmentForm
          key={editingDepartment?.id || "new"}
          department={editingDepartment}
          onSave={(data) =>
            saveDepartment(data, editingDepartment?.id)
          }
          onClose={closeForm}
        />
      )}
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      {icon && <Building2 size={21} className="text-blue-600" />}

      <p className="mt-3 text-sm text-slate-500">{title}</p>

      <h3 className="mt-1 text-2xl font-bold">{value}</h3>
    </div>
  );
}

function ErrorMessage({ message }) {
  return (
    <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
      {message}
    </p>
  );
}

export default Departments;
