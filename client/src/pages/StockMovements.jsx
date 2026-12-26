
import { useState } from "react";
import { Search, ArrowLeftRight } from "lucide-react";
import useInventory from "../hooks/useInventory";
import StockMovementHistory from "../components/inventory/StockMovementHistory";

function StockMovements() {
  const { stockMovements } = useInventory();

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const filteredMovements = stockMovements.filter((movement) => {
    const text = `${movement.itemName} ${movement.sku} ${movement.reason}`.toLowerCase();

    const matchesSearch = text.includes(search.toLowerCase());
    const matchesType = type === "all" || movement.type === type;

    const movementDate = movement.date.slice(0, 10);
    const matchesFrom = !fromDate || movementDate >= fromDate;
    const matchesTo = !toDate || movementDate <= toDate;

    return matchesSearch && matchesType && matchesFrom && matchesTo;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Stock Movements
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track and review all inventory stock transactions.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="flex items-center gap-2 rounded-lg border px-3">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item, SKU or reason..."
              className="w-full py-2.5 text-sm outline-none"
            />
          </div>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-lg border px-3 py-2.5 text-sm"
          >
            <option value="all">All Movements</option>
            <option value="OPENING">Opening Stock</option>
            <option value="IN">Stock In</option>
            <option value="OUT">Stock Out</option>
            <option value="ADJUSTMENT">Adjustments</option>
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-lg border px-3 py-2.5 text-sm"
            aria-label="From date"
          />

          <input
            type="date"
            value={toDate}
            min={fromDate || undefined}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-lg border px-3 py-2.5 text-sm"
            aria-label="To date"
          />
        </div>

        <div className="mt-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ArrowLeftRight size={18} className="text-slate-500" />
            <h2 className="font-semibold text-slate-800">
              Transaction Records
            </h2>
          </div>

          <span className="text-xs text-slate-500">
            {filteredMovements.length} records
          </span>
        </div>

        <StockMovementHistory movements={filteredMovements} />
      </div>
    </div>
  );
}

export default StockMovements;
