import { ShieldCheck } from "lucide-react";
import useRoles from "../hooks/useRoles";

function Roles() {
  const { roles } = useRoles();

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-2xl font-bold text-slate-900">
          Roles & Permissions
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Understand the access levels supported by RWTS.
        </p>
      </section>

      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
        RWTS currently uses four built-in roles. Access is enforced by the
        server; custom permission sets are not enabled yet.
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        {roles.map((role) => (
          <article key={role.id}
            className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <ShieldCheck size={22} className="text-blue-600" />
              <h3 className="font-semibold text-slate-900">{role.name}</h3>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              {role.description}
            </p>
            <ul className="mt-4 space-y-2">
              {role.permissions.map((permission) => (
                <li key={permission}
                  className="flex gap-2 text-sm text-slate-700">
                  <span className="text-emerald-600">✓</span>
                  {permission}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </div>
  );
}

export default Roles;