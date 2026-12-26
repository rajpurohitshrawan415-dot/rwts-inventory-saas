
import {
  Package,
  Boxes,
  Archive,
  AlertTriangle,
} from "lucide-react";

function InventoryStats({ items }) {
  const stats = [
    {
      title: "Total Items",
      value: items.length,
      icon: Package,
    },
    {
      title: "Consumables",
      value: items.filter(
        (item) => item.type === "consumable"
      ).length,
      icon: Boxes,
    },
    {
      title: "Non-consumables",
      value: items.filter(
        (item) =>
          item.type === "non-consumable" ||
          item.classification === "non-consumable"
      ).length,
      icon: Archive,
    },
    {
      title: "Low Stock Items",
      value: items.filter(
        (item) => item.status === "Low Stock"
      ).length,
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                {stat.title}
              </p>
              <Icon size={20} className="text-slate-400" />
            </div>

            <h3 className="mt-3 text-2xl font-bold text-slate-900">
              {stat.value}
            </h3>
          </div>
        );
      })}
    </div>
  );
}

export default InventoryStats;
