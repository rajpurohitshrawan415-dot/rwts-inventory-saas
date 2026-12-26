
import { useCallback, useEffect, useRef, useState } from "react";
import { inventoryAPI } from "../services/api";
import { useWorkspace } from "../context/WorkspaceContext";

function getItemStatus(item) {
  if (item.type === "individual-asset") {
    return item.assignedTo && item.assignedTo !== "Unassigned"
      ? "Assigned"
      : "Available";
  }

  if (item.quantity <= 0) return "Out of Stock";
  if (item.quantity <= item.minStock) return "Low Stock";
  return "In Stock";
}

function mapItem(item) {
  const mapped = {
    id: item.id,
    name: item.name,
    sku: item.sku,
    type: item.type,
    category: item.category,
    quantity: Number(item.quantity),
    unit: item.unit,
    location: item.location,
    minStock: Number(item.min_stock),
    assetTag: item.asset_tag || "",
    condition: item.condition || "Good",
    assignedTo: item.assigned_to || "Unassigned",
  };

  return { ...mapped, status: getItemStatus(mapped) };
}

function mapMovement(movement) {
  return {
    id: movement.id,
    itemId: movement.item_id,
    itemName: movement.item_name,
    sku: movement.sku,
    type: movement.type,
    quantity: Number(movement.quantity),
    change: Number(movement.change),
    previousBalance: Number(movement.previous_balance),
    newBalance: Number(movement.new_balance),
    unit: movement.unit,
    reason: movement.reason,
    createdBy: movement.created_by,
    date: movement.created_at,
  };
}

function createItemPayload(data) {
  return {
    name: data.itemName.trim(),
    sku: data.sku.trim(),
    type: data.itemType,
    category: data.category.trim(),
    quantity: Number(data.quantity),
    unit: data.unit,
    location: data.location.trim(),
    min_stock: Number(data.minStock),
    asset_tag: data.itemType === "individual-asset"
      ? data.assetTag.trim()
      : null,
    condition: data.itemType === "individual-asset"
      ? data.condition
      : null,
    assigned_to: data.itemType === "individual-asset"
      ? data.assignedTo || "Unassigned"
      : "Unassigned",
  };
}

function updateItemPayload(data) {
  return {
    name: data.itemName.trim(),
    sku: data.sku.trim(),
    category: data.category.trim(),
    unit: data.unit,
    location: data.location.trim(),
    min_stock: Number(data.minStock),
    ...(data.itemType === "individual-asset"
      ? {
          asset_tag: data.assetTag.trim(),
          condition: data.condition,
        }
      : {}),
  };
}

function useInventory() {
  const { activeWorkspace, loading: workspaceLoading } = useWorkspace();

  const [items, setItems] = useState([]);
  const [stockMovements, setStockMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestId = useRef(0);

  const refreshInventory = useCallback(async () => {
    if (!activeWorkspace?.id) {
      setItems([]);
      setStockMovements([]);
      setLoading(false);
      return;
    }

    const currentRequest = ++requestId.current;
    setLoading(true);
    setError("");

    try {
      const [itemsData, movementsData] = await Promise.all([
        inventoryAPI.getAll(),
        inventoryAPI.getMovements(),
      ]);

      if (currentRequest !== requestId.current) return;

      setItems(itemsData.map(mapItem));
      setStockMovements(movementsData.map(mapMovement));
    } catch (err) {
      if (currentRequest !== requestId.current) return;
      setError(err.message || "Unable to load inventory.");
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [activeWorkspace?.id]);

  useEffect(() => {
    if (workspaceLoading) return;

    refreshInventory();

    return () => {
      requestId.current += 1;
    };
  }, [workspaceLoading, refreshInventory]);

  async function addItem(data) {
    try {
      await inventoryAPI.create(createItemPayload(data));
      await refreshInventory();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  async function updateItem(itemId, data) {
    try {
      await inventoryAPI.update(itemId, updateItemPayload(data));
      await refreshInventory();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  async function deleteItem(itemId) {
    try {
      await inventoryAPI.delete(itemId);
      await refreshInventory();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  async function assignAsset(itemId, assignedTo) {
    try {
      await inventoryAPI.assign(itemId, assignedTo);
      await refreshInventory();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  async function addStockMovement(itemId, data) {
    try {
      const payload = {
        type: data.type,
        reason: data.reason.trim(),
        ...(data.type === "ADJUSTMENT"
          ? { new_balance: Number(data.newBalance) }
          : { quantity: Number(data.quantity) }),
      };

      await inventoryAPI.addMovement(itemId, payload);
      await refreshInventory();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  return {
    items,
    stockMovements,
    loading,
    error,
    refreshInventory,
    addItem,
    updateItem,
    deleteItem,
    assignAsset,
    addStockMovement,
  };
}

export default useInventory;
