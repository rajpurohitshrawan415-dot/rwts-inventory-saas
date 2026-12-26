
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  PackagePlus,
  ArrowLeftRight,
} from "lucide-react";

const activityTypes = {
  OPENING: {
    title: "Opening stock recorded",
    icon: PackagePlus,
  },
  IN: {
    title: "New stock received",
    icon: ArrowDownToLine,
  },
  OUT: {
    title: "Stock issued",
    icon: ArrowUpFromLine,
  },
  ADJUSTMENT: {
    title: "Stock adjusted",
    icon: ArrowLeftRight,
  },
};

function formatTime(date) {
  const difference = Math.max(
    0,
    Date.now() - new Date(date).getTime()
  );

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  if (days < 7) return `${days} days ago`;

  return new Date(date).toLocaleDateString("en-IN");
}

function RecentActivity({ movements = [] }) {
  const activities = movements.slice(0, 5);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="font-semibold text-slate-900">
        Recent Activity
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Latest inventory updates
      </p>

      <div className="mt-5 space-y-5">
        {activities.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No inventory activity recorded yet.
          </p>
        ) : (
          activities.map((activity) => {
            const config =
              activityTypes[activity.type] ||
              activityTypes.ADJUSTMENT;
            const Icon = config.icon;

            return (
              <div
                key={activity.id}
                className="flex items-center gap-3"
              >
                <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                  <Icon size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800">
                    {config.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {activity.itemName} · {activity.sku}
                  </p>
                </div>

                <span className="whitespace-nowrap text-xs text-slate-400">
                  {formatTime(activity.date)}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default RecentActivity;
