
export function filterInventory(
  items,
  activeCategory,
  searchTerm,
  activeStatus
) {
  return items.filter((item) => {
    const categoryMatch =
      activeCategory === "all" ||
      (activeCategory === "consumable" &&
        item.type === "consumable") ||
      (activeCategory === "non-consumable" &&
        (item.type === "non-consumable" ||
          item.classification === "non-consumable")) ||
      (activeCategory === "individual-asset" &&
        item.type === "individual-asset");

    const searchableText = [
      item.name,
      item.sku,
      item.category,
      item.location,
      item.assetTag,
    ].join(" ").toLowerCase();

    const searchMatch = searchableText.includes(
      searchTerm.toLowerCase().trim()
    );

    const statusMatch =
      activeStatus === "all" || item.status === activeStatus;

    return categoryMatch && searchMatch && statusMatch;
  });
}
