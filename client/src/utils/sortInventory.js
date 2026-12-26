
export function sortInventory(items, sortOrder) {
  const sortedItems = [...items];

  switch (sortOrder) {
    case "name-asc":
      return sortedItems.sort((a, b) =>
        a.name.localeCompare(b.name)
      );

    case "name-desc":
      return sortedItems.sort((a, b) =>
        b.name.localeCompare(a.name)
      );

    case "quantity-asc":
      return sortedItems.sort(
        (a, b) => a.quantity - b.quantity
      );

    case "quantity-desc":
      return sortedItems.sort(
        (a, b) => b.quantity - a.quantity
      );

    default:
      return sortedItems;
  }
}
