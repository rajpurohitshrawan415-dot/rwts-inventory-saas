
import { AlertTriangle, AlertCircle } from "lucide-react";

function StockAlerts({ items = [] }) {
  const alerts = items
    .filter(
      (item) =>
        item.type !== "individual-asset" &&
        (item.status === "Low Stock" ||
          item.status === "Out of Stock")
    )
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 5);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="font-semibold text-slate-900">
        Stock Alerts
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Items requiring attention
      </p>

      <div className="mt-5 space-y-4">
        {alerts.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No stock alerts. Everything looks good!
          </p>
        ) : (
          alerts.map((item) => {
            const critical = item.quantity === 0;
            const Icon = critical
              ? AlertCircle
              : AlertTriangle;

            return (
              <div
                key={item.id}
                className="flex items-center gap-3"
              >
                <div
                  className={`rounded-lg p-2.5 ${
                    critical
                      ? "bg-red-50 text-red-600"
                      : "bg-amber-50 text-amber-600"
                  }`}
                >
                  <Icon size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.category}
                  </p>
                </div>

                <div className="text-right">
                  <p
                    className={`text-sm font-semibold ${
                      critical
                        ? "text-red-600"
                        : "text-amber-600"
                    }`}
                  >
                    {item.quantity} left
                  </p>
                  <p className="text-xs text-slate-400">
                    Reorder: {item.minStock}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default StockAlerts;
