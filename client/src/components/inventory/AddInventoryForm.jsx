
import { useState } from "react";
import IndividualAssetFields from "./IndividualAssetFields";
import { generateSku } from "../../utils/generateSku";
import { validateInventoryForm } from "../../utils/validateInventoryForm";

function AddInventoryForm({ onClose, onSave, items = [], initialItem = null }) {
  const isEditing = Boolean(initialItem);

  const [itemType, setItemType] = useState(initialItem?.type || "consumable");
  const [itemName, setItemName] = useState(initialItem?.name || "");
  const [category, setCategory] = useState(initialItem?.category || "");
  const [sku, setSku] = useState(initialItem?.sku || generateSku("consumable", items));
  const [quantity, setQuantity] = useState(String(initialItem?.quantity ?? 1));
  const [unit, setUnit] = useState(initialItem?.unit || "Units");
  const [location, setLocation] = useState(initialItem?.location || "");
  const [minStock, setMinStock] = useState(String(initialItem?.minStock ?? 0));
  const [assetTag, setAssetTag] = useState(initialItem?.assetTag || "");
  const [condition, setCondition] = useState(initialItem?.condition || "Good");
  const [assignedTo, setAssignedTo] = useState(initialItem?.assignedTo || "Unassigned");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleTypeChange(type) {
    setItemType(type);
    if (type !== initialItem?.type) setSku(generateSku(type, items));
    setError("");
  }

  async function handleSubmit() {
    const formData = {
      itemName, itemType, category, sku,
      quantity: Number(quantity), unit, location,
      minStock: Number(minStock), assetTag, condition, assignedTo,
    };

    const validationError = validateInventoryForm(formData);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError("");

    try {
      const result = await onSave(formData);
      if (result?.success) onClose();
      else setError(result?.message || "Unable to save item. Please try again.");
    } catch (err) {
      setError(err.message || "Unable to save item. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {isEditing ? "Edit Inventory Item" : "Add Inventory Item"}
          </h2>
          <button onClick={onClose} disabled={saving} className="text-2xl text-slate-400">
            ×
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm">Item Name</label>
            <input value={itemName} onChange={(e) => setItemName(e.target.value)}
              className="w-full rounded-lg border p-2.5" placeholder="Item name" />
          </div>

          <div>
            <label className="mb-1 block text-sm">Inventory Type</label>
            <select value={itemType} onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full rounded-lg border p-2.5" disabled={isEditing}>
              <option value="consumable">Consumable</option>
              <option value="non-consumable">Non-consumable</option>
              <option value="individual-asset">Individual Asset</option>
            </select>
            {isEditing && <p className="mt-1 text-xs text-slate-500">
              Inventory type cannot be changed after creation.
            </p>}
          </div>

          <div>
            <label className="mb-1 block text-sm">Category</label>
            <input value={category} onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border p-2.5" placeholder="e.g. Electronics" />
          </div>

          <div>
            <label className="mb-1 block text-sm">SKU</label>
            <input value={sku} onChange={(e) => setSku(e.target.value)}
              className="w-full rounded-lg border p-2.5" />
            <p className="mt-1 text-xs text-slate-500">Auto-generated and editable.</p>
          </div>

          <div>
            <label className="mb-1 block text-sm">Quantity</label>
            <input type="number" min="1" value={quantity}
              onChange={(e) => setQuantity(e.target.value)} disabled={isEditing}
              className="w-full rounded-lg border p-2.5 disabled:bg-slate-100 disabled:text-slate-500" />
            <p className="mt-1 text-xs text-slate-500">
              {isEditing ? "Use Manage Stock to change the quantity." : "Opening quantity for this inventory item."}
            </p>
          </div>

          <div>
            <label className="mb-1 block text-sm">Unit</label>
            <select value={unit} onChange={(e) => setUnit(e.target.value)}
              className="w-full rounded-lg border p-2.5">
              {["Units", "Pieces", "Boxes", "Reams", "Litres", "Kilograms"].map((u) =>
                <option key={u}>{u}</option>
              )}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm">Storage Location</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-lg border p-2.5" placeholder="e.g. Main Store" />
          </div>

          <div>
            <label className="mb-1 block text-sm">Minimum Stock Level</label>
            <input type="number" min="0" value={minStock}
              onChange={(e) => setMinStock(e.target.value)}
              className="w-full rounded-lg border p-2.5" />
          </div>

          {itemType === "individual-asset" && (
            <IndividualAssetFields
              assetTag={assetTag} setAssetTag={setAssetTag}
              condition={condition} setCondition={setCondition}
              assignedTo={assignedTo} setAssignedTo={setAssignedTo}
            />
          )}
        </div>

        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} disabled={saving}
            className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50">
            {saving ? "Saving..." : isEditing ? "Update Item" : "Save Item"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddInventoryForm;
