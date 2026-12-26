
import {
  Pencil,
  Trash2,
  UserRound,
  ArrowLeftRight,
} from "lucide-react";

function InventoryTable({
  items,
  onEdit,
  onDelete,
  onAssign,
  onManageStock,
}) {
  if (items.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        No inventory items found in this category.
      </div>
    );
  }

  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3">Item Name</th>
            <th className="px-4 py-3">SKU</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Stock / Asset Details</th>
            <th className="px-4 py-3">Location</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50">
              <td className="px-4 py-4 font-medium text-slate-800">
                {item.name}
              </td>

              <td className="px-4 py-4 text-slate-500">
                {item.sku}
              </td>

              <td className="px-4 py-4 text-slate-600">
                {item.category}
              </td>

              <td className="px-4 py-4 text-slate-600">
                {item.type === "individual-asset" ? (
                  <div className="space-y-1">
                    <p className="font-medium text-slate-800">
                      {item.assetTag || "No Asset Tag"}
                    </p>
                    <p className="text-xs text-slate-500">
                      Assigned: {item.assignedTo || "Unassigned"}
                    </p>
                    <p className="text-xs text-slate-500">
                      Condition: {item.condition || "Not specified"}
                    </p>
                  </div>
                ) : (
                  <span>
                    {item.quantity} {item.unit}
                  </span>
                )}
              </td>

              <td className="px-4 py-4 text-slate-600">
                {item.location}
              </td>

              <td className="px-4 py-4">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                  {item.status}
                </span>
              </td>

              <td className="px-4 py-4">
                <div className="flex items-center gap-2">
                  {item.type === "individual-asset" ? (
                    <button
                      onClick={() => onAssign(item)}
                      title="Assign or reassign asset"
                      className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                    >
                      <UserRound size={16} />
                    </button>
                  ) : (
                    <button
                      onClick={() => onManageStock(item)}
                      title="Manage stock"
                      className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                    >
                      <ArrowLeftRight size={16} />
                    </button>
                  )}

                  <button
                    onClick={() => onEdit(item)}
                    title="Edit item"
                    className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => onDelete(item)}
                    title="Delete item"
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default InventoryTable;
