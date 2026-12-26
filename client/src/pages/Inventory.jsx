
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Plus, Search, ArrowUpDown, Filter, History } from "lucide-react";
import InventoryStats from "../components/inventory/InventoryStats";
import InventoryTabs from "../components/inventory/InventoryTabs";
import InventoryTable from "../components/inventory/InventoryTable";
import AddInventoryForm from "../components/inventory/AddInventoryForm";
import AssignAssetForm from "../components/inventory/AssignAssetForm";
import StockMovementForm from "../components/inventory/StockMovementForm";
import StockMovementHistory from "../components/inventory/StockMovementHistory";
import { sortInventory } from "../utils/sortInventory";
import { filterInventory } from "../utils/filterInventory";
import useInventory from "../hooks/useInventory";

function Inventory() {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("default");
  const [activeStatus, setActiveStatus] = useState("all");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [assigningItem, setAssigningItem] = useState(null);
  const [managingStock, setManagingStock] = useState(null);

  const {
    items,
    stockMovements,
    loading,
    error,
    addItem,
    updateItem,
    deleteItem,
    assignAsset,
    addStockMovement,
  } = useInventory();

  useEffect(() => {
    const state = location.state;

    if (!state) return;

    if (state.searchTerm !== undefined) {
      setSearchTerm(state.searchTerm);
    }

    if (state.activeStatus) {
      setActiveStatus(state.activeStatus);
    }

    if (state.openAddForm) {
      setEditingItem(null);
      setShowAddForm(true);
    }

    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [location.key]);

  const filteredItems = filterInventory(
    items,
    activeCategory,
    searchTerm,
    activeStatus
  );

  const sortedItems = sortInventory(filteredItems, sortOrder);

  function handleEdit(item) {
    setEditingItem(item);
    setShowAddForm(true);
  }

  function closeForm() {
    setShowAddForm(false);
    setEditingItem(null);
  }

  async function handleSave(formData) {
    if (editingItem) {
      return await updateItem(editingItem.id, formData);
    }

    return await addItem(formData);
  }

  async function handleAssignment(data) {
    if (!assigningItem) {
      return { success: false, message: "No asset selected." };
    }

    const result = await assignAsset(
      assigningItem.id,
      data.assignedTo
    );

    if (result?.success) setAssigningItem(null);

    return result;
  }

  async function handleStockMovement(data) {
    if (!managingStock) {
      return {
        success: false,
        message: "No inventory item selected.",
      };
    }

    const result = await addStockMovement(
      managingStock.id,
      data
    );

    if (result?.success) setManagingStock(null);

    return result;
  }

  async function handleDelete() {
    if (!deletingItem) return;

    const result = await deleteItem(deletingItem.id);

    if (result?.success) setDeletingItem(null);
  }

  return (
    <div className="space-y-6">
      {loading && (
        <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
          Loading inventory...
        </p>
      )}

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button
          onClick={() => {
            setEditingItem(null);
            setShowAddForm(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm text-white hover:bg-blue-700"
        >
          <Plus size={17} />
          Add Item
        </button>
      </div>

      <InventoryStats items={items} />

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <InventoryTabs
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        <div className="mt-5 flex flex-col gap-3 lg:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-lg border border-slate-200 px-3 py-2">
            <Search size={18} className="shrink-0 text-slate-400" />

            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search inventory..."
              className="w-full text-sm outline-none"
            />

            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="text-xs text-slate-500 hover:text-slate-800"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <Filter size={17} className="text-slate-400" />

            <select
              value={activeStatus}
              onChange={(event) => setActiveStatus(event.target.value)}
              className="w-full bg-transparent text-sm outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
              <option value="Assigned">Assigned</option>
              <option value="Available">Available</option>
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <ArrowUpDown size={17} className="text-slate-400" />

            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              className="w-full bg-transparent text-sm outline-none"
            >
              <option value="default">Default Order</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
              <option value="quantity-asc">Quantity: Low to High</option>
              <option value="quantity-desc">Quantity: High to Low</option>
            </select>
          </div>
        </div>

        <InventoryTable
          items={sortedItems}
          onEdit={handleEdit}
          onDelete={setDeletingItem}
          onAssign={setAssigningItem}
          onManageStock={setManagingStock}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <History size={20} className="text-slate-500" />

            <div>
              <h2 className="font-semibold text-slate-900">
                Recent Stock Movements
              </h2>

              <p className="text-xs text-slate-500">
                Your five latest stock transactions
              </p>
            </div>
          </div>

          <Link
            to="/stock-movements"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View All Movements →
          </Link>
        </div>

        <StockMovementHistory
          movements={stockMovements.slice(0, 5)}
        />
      </div>

      {showAddForm && (
        <AddInventoryForm
          items={items}
          initialItem={editingItem}
          onClose={closeForm}
          onSave={handleSave}
        />
      )}

      {assigningItem && (
        <AssignAssetForm
          item={assigningItem}
          onClose={() => setAssigningItem(null)}
          onSave={handleAssignment}
        />
      )}

      {managingStock && (
        <StockMovementForm
          item={managingStock}
          onClose={() => setManagingStock(null)}
          onSave={handleStockMovement}
        />
      )}

      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900">
              Delete Inventory Item?
            </h2>

            <p className="mt-3 text-sm text-slate-600">
              Are you sure you want to delete
              <strong> {deletingItem.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeletingItem(null)}
                className="rounded-lg border px-4 py-2 text-sm"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
              >
                Delete Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;
