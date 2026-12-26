
import StockAlerts from "../components/dashboard/StockAlerts";
import RecentActivity from "../components/dashboard/RecentActivity";
import {
  Boxes,
  Package,
  AlertTriangle,
  ArrowLeftRight,
} from "lucide-react";
import StatCard from "../components/ui/StatCard";
import useInventory from "../hooks/useInventory";

function Dashboard() {
  const { items, stockMovements } = useInventory();

  const stats = [
    {
      title: "Total Items",
      value: items.length,
      subtitle: "Across all categories",
      icon: Boxes,
    },
    {
      title: "Total Assets",
      value: items.filter(
        (item) => item.type === "individual-asset"
      ).length,
      subtitle: "Individually tracked assets",
      icon: Package,
    },
    {
      title: "Low Stock",
      value: items.filter(
        (item) =>
          item.status === "Low Stock" ||
          item.status === "Out of Stock"
      ).length,
      subtitle: "Items requiring attention",
      icon: AlertTriangle,
    },
    {
      title: "Stock Movements",
      value: stockMovements.length,
      subtitle: "Recorded inventory transactions",
      icon: ArrowLeftRight,
    },
  ];

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-2xl font-bold text-slate-900">
          Welcome to RWTS Inventory
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Here's what's happening with your inventory today.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <RecentActivity movements={stockMovements} />
        <StockAlerts items={items} />
      </section>
    </div>
  );
}

export default Dashboard;
