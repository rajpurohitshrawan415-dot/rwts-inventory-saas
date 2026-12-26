
function StockMovementHistory({ movements }) {
  function formatDate(date) {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function getMovementLabel(type) {
    const labels = {
      OPENING: "Opening Stock",
      IN: "Stock In",
      OUT: "Stock Out",
      ADJUSTMENT: "Adjustment",
    };

    return labels[type] || type;
  }

  if (movements.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-slate-500">
        No stock movements recorded yet.
      </div>
    );
  }

  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Item</th>
            <th className="px-4 py-3">Operation</th>
            <th className="px-4 py-3">Change</th>
            <th className="px-4 py-3">Previous</th>
            <th className="px-4 py-3">New Balance</th>
            <th className="px-4 py-3">Reason</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {movements.map((movement) => (
            <tr key={movement.id} className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                {formatDate(movement.date)}
              </td>

              <td className="px-4 py-3 font-medium text-slate-800">
                {movement.itemName}
                <p className="text-xs text-slate-400">
                  {movement.sku}
                </p>
              </td>

              <td className="px-4 py-3">
                {getMovementLabel(movement.type)}
              </td>

              <td className="px-4 py-3 font-medium">
                <span
                  className={
                    movement.change > 0
                      ? "text-emerald-600"
                      : "text-red-600"
                  }
                >
                  {movement.change > 0 ? "+" : ""}
                  {movement.change} {movement.unit || ""}
                </span>
              </td>

              <td className="px-4 py-3 text-slate-600">
                {movement.previousBalance} {movement.unit || ""}
              </td>

              <td className="px-4 py-3 font-medium text-slate-800">
                {movement.newBalance} {movement.unit || ""}
              </td>

              <td className="px-4 py-3 text-slate-600">
                {movement.reason}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default StockMovementHistory;
