
import { X } from "lucide-react";
import SidebarBrand from "./SidebarBrand";
import WorkspaceSwitcher from "./WorkspaceSwitcher";
import NavGroup from "./NavGroup";
import UserProfile from "./UserProfile";
import { navigationGroups } from "./navigationData";

function Sidebar({ isOpen, onClose }) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="relative">
        <SidebarBrand />
        <button
          onClick={onClose}
          className="absolute right-3 top-5 rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      <div className="border-b border-slate-200 p-4">
        <WorkspaceSwitcher />
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto p-4">
        {navigationGroups.map((group) => (
          <NavGroup
            key={group.title}
            title={group.title}
            items={group.items}
          />
        ))}
      </nav>

      <div className="border-t border-slate-200 p-4">
        <UserProfile />
      </div>
    </aside>
  );
}

export default Sidebar;
