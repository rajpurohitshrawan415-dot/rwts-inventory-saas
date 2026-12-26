
import { useState } from "react";
import {
  Bell,
  Search,
  Plus,
  Menu,
  Package,
  Building2,
  AlertTriangle,
  AlertCircle,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import useInventory from "../../hooks/useInventory";

function Topbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { items } = useInventory();

  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  const pageInfo = {
    "/app": ["Dashboard", "Overview of your inventory and operations"],
    "/app/inventory": ["Inventory", "Manage your organization's inventory"],
    "/app/stock-movements": ["Stock Movements", "Track inventory transactions"],
    "/app/departments": ["Departments", "Manage your departments"],
    "/app/members": ["Members", "Manage workspace members and access"],
    "/app/roles": ["Roles & Permissions", "Manage workspace roles"],
    "/app/settings": ["Settings", "Manage your account and workspace"],
  };

  const [title, subtitle] = pageInfo[location.pathname] || [
    "RWTS Inventory",
    "Inventory Management",
  ];

  const alerts = items
    .filter(
      (item) =>
        item.type !== "individual-asset" &&
        (item.status === "Low Stock" || item.status === "Out of Stock")
    )
    .sort((a, b) => a.quantity - b.quantity);

  const results = search.trim()
    ? items
        .filter((item) =>
          `${item.name} ${item.sku} ${item.category}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
        )
        .slice(0, 6)
    : [];

  function closeMenus() {
    setShowSearch(false);
    setShowNotifications(false);
    setShowQuickAdd(false);
  }

  function openInventory(searchTerm = "", status = "all") {
    closeMenus();
    setSearch("");
    navigate("/app/inventory", {
      state: { searchTerm, activeStatus: status },
    });
  }

  function openQuickAdd(path) {
    closeMenus();

    navigate(path, {
      state: { openAddForm: true },
    });
  }

  function selectSearchResult(item) {
    openInventory(item.name);
  }

  return (
    <header className="relative z-30 flex min-h-[72px] items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={21} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold text-slate-900">
            {title}
          </h1>
          <p className="hidden text-xs text-slate-500 sm:block">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="relative">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
            <Search size={17} className="text-slate-400" />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setShowSearch(true);
                setShowNotifications(false);
                setShowQuickAdd(false);
              }}
              onFocus={() => setShowSearch(true)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && search.trim()) {
                  openInventory(search.trim());
                }

                if (event.key === "Escape") {
                  setShowSearch(false);
                }
              }}
              placeholder="Search inventory..."
              className="w-28 bg-transparent text-sm outline-none placeholder:text-slate-400 sm:w-40 lg:w-48"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={15} className="text-slate-400" />
              </button>
            )}
          </div>

          {showSearch && search.trim() && (
            <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl sm:w-80">
              {results.length ? (
                results.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => selectSearchResult(item)}
                    className="flex w-full items-center gap-3 rounded-lg p-3 text-left hover:bg-slate-50"
                  >
                    <Package size={18} className="text-blue-600" />

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-800">
                        {item.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        {item.sku} · {item.category}
                      </span>
                    </span>
                  </button>
                ))
              ) : (
                <p className="p-3 text-sm text-slate-500">
                  No matching inventory found.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowQuickAdd(false);
              setShowSearch(false);
            }}
            className="relative rounded-lg border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
            aria-label="Notifications"
          >
            <Bell size={18} />

            {alerts.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {alerts.length > 99 ? "99+" : alerts.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
              <h3 className="font-semibold text-slate-900">
                Stock notifications
              </h3>

              <p className="mb-3 mt-1 text-xs text-slate-500">
                Live alerts from your active workspace
              </p>

              {alerts.length ? (
                alerts.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    onClick={() =>
                      openInventory(
                        item.name,
                        item.status
                      )
                    }
                    className="flex w-full items-center gap-3 border-t border-slate-100 py-3 text-left hover:bg-slate-50"
                  >
                    {item.quantity === 0 ? (
                      <AlertCircle size={19} className="text-red-600" />
                    ) : (
                      <AlertTriangle size={19} className="text-amber-600" />
                    )}

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {item.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        {item.quantity} {item.unit} remaining · {item.status}
                      </span>
                    </span>
                  </button>
                ))
              ) : (
                <p className="py-5 text-center text-sm text-slate-500">
                  You're all caught up. No stock alerts.
                </p>
              )}

              {alerts.length > 6 && (
                <button
                  onClick={() => openInventory("", "Low Stock")}
                  className="mt-2 w-full border-t border-slate-100 pt-3 text-sm font-medium text-blue-600"
                >
                  View inventory alerts
                </button>
              )}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => {
              setShowQuickAdd(!showQuickAdd);
              setShowNotifications(false);
              setShowSearch(false);
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-blue-700 sm:px-4"
          >
            <Plus size={17} />
            <span className="hidden sm:inline">Quick Add</span>
          </button>

          {showQuickAdd && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
              <button
                onClick={() => openQuickAdd("/app/inventory")}
                className="flex w-full items-center gap-3 rounded-lg p-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Package size={18} className="text-blue-600" />
                Add inventory
              </button>

              <button
                onClick={() => openQuickAdd("/app/departments")}
                className="flex w-full items-center gap-3 rounded-lg p-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Building2 size={18} className="text-blue-600" />
                Add department
              </button>
            </div>
          )}
        </div>
      </div>

      {(showSearch || showNotifications || showQuickAdd) && (
        <button
          aria-label="Close menus"
          className="fixed inset-0 z-[-1] cursor-default"
          onClick={closeMenus}
        />
      )}
    </header>
  );
}

export default Topbar;
