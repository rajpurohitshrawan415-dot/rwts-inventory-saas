
import { useState } from "react";

function StockMovementForm({ item, onClose, onSave }) {
  const [movementType, setMovementType] = useState("IN");
  const [quantity, setQuantity] = useState("");
  const [newBalance, setNewBalance] = useState(String(item.quantity));
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit() {
    if (!reason.trim()) {
      setError("Please enter a reason for this stock movement.");
      return;
    }

    if (movementType !== "ADJUSTMENT" && Number(quantity) <= 0) {
      setError("Quantity must be greater than zero.");
      return;
    }

    if (movementType === "ADJUSTMENT" &&
        (newBalance === "" || Number(newBalance) < 0)) {
      setError("Enter a valid stock balance.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const result = await onSave({
        type: movementType,
        quantity: Number(quantity),
        newBalance: Number(newBalance),
        reason: reason.trim(),
      });

      if (result?.success) onClose();
      else setError(result?.message || "Unable to save stock movement.");
    } catch (err) {
      setError(err.message || "Unable to save stock movement.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">Manage Stock</h2>

        <p className="mt-2 text-sm text-slate-500">{item.name} · {item.sku}</p>

        <div className="mt-4 rounded-lg bg-slate-50 p-3">
          <p className="text-xs text-slate-500">Current Stock</p>
          <p className="text-xl font-bold text-slate-900">{item.quantity} {item.unit}</p>
        </div>

        <label className="mt-5 mb-2 block text-sm font-medium">Operation</label>
        <select value={movementType} onChange={(e) => {
          setMovementType(e.target.value);
          setError("");
        }} className="w-full rounded-lg border p-2.5">
          <option value="IN">Stock In</option>
          <option value="OUT">Stock Out</option>
          <option value="ADJUSTMENT">Stock Adjustment</option>
        </select>

        <label className="mt-4 mb-2 block text-sm font-medium">
          {movementType === "ADJUSTMENT" ? "Actual Physical Stock" : "Quantity"}
        </label>
        <input
          type="number"
          min="0"
          step="any"
          value={movementType === "ADJUSTMENT" ? newBalance : quantity}
          onChange={(e) => {
            if (movementType === "ADJUSTMENT") setNewBalance(e.target.value);
            else setQuantity(e.target.value);
            setError("");
          }}
          placeholder={movementType === "ADJUSTMENT" ? "Enter actual stock count" : "Enter quantity"}
          className="w-full rounded-lg border p-2.5"
        />

        <label className="mt-4 mb-2 block text-sm font-medium">Reason / Description</label>
        <textarea
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            setError("");
          }}
          rows={3}
          placeholder="e.g. New purchase, issued to department..."
          className="w-full rounded-lg border p-2.5"
        />

        {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} disabled={saving}
            className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50">
            {saving ? "Saving..." : "Save Movement"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default StockMovementForm;
