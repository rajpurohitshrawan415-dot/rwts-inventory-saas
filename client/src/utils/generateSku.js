
const skuPrefixes = {
  consumable: "CON",
  "non-consumable": "NON",
  "individual-asset": "AST",
};

export function generateSku(type, items = []) {
  const prefix = skuPrefixes[type];

  if (!prefix) return "";

  const existingNumbers = items
    .map((item) => item.sku)
    .filter((sku) => sku?.startsWith(`${prefix}-`))
    .map((sku) => Number(sku.split("-")[1]))
    .filter((number) => Number.isInteger(number) && number > 0);

  const nextNumber = Math.max(0, ...existingNumbers) + 1;

  return `${prefix}-${String(nextNumber).padStart(3, "0")}`;
}
