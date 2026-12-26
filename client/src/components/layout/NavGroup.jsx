
import NavItem from "./NavItem";

function NavGroup({ title, items }) {
  return (
    <div className="space-y-1">
      <h2 className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {title}
      </h2>

      {items.map((item) => (
        <NavItem
          key={item.label}
          icon={item.icon}
          label={item.label}
          to={item.to}
        />
      ))}
    </div>
  );
}

export default NavGroup;
