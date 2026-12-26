
export function validateInventoryForm(data) {
  if (!data.itemName.trim()) {
    return "Please enter an item name.";
  }

  if (!data.category.trim()) {
    return "Please enter an item category.";
  }

  if (!data.sku.trim()) {
    return "Please enter an SKU.";
  }

  if (
    data.itemType !== "individual-asset" &&
    (!Number.isFinite(data.quantity) || data.quantity <= 0)
  ) {
    return "Quantity must be greater than zero.";
  }

  if (!Number.isFinite(data.minStock) || data.minStock < 0) {
    return "Minimum stock cannot be negative.";
  }

  if (
    data.itemType === "individual-asset" &&
    !data.assetTag.trim()
  ) {
    return "Please enter an asset tag.";
  }

  return "";
}
