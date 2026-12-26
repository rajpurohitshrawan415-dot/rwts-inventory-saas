
import { NavLink } from "react-router-dom";

function NavItem({ icon: Icon, label, to }) {
  const classes = ({ isActive }) =>
    `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
      isActive
        ? "bg-blue-50 font-medium text-blue-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  if (!to) {
    return (
      <div
        title="Coming soon"
        className="flex w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400"
      >
        <Icon size={18} strokeWidth={1.8} />
        <span>{label}</span>
      </div>
    );
  }

  return (
    <NavLink to={to} end={to === "."} className={classes}>
      <Icon size={18} strokeWidth={1.8} />
      <span>{label}</span>
    </NavLink>
  );
}

export default NavItem;
