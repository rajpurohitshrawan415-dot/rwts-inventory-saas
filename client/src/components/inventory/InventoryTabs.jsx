
const categories = [
  { label: "All Items", value: "all" },
  { label: "Consumables", value: "consumable" },
  { label: "Non-consumables", value: "non-consumable" },
  { label: "Individual Assets", value: "individual-asset" },
];

function InventoryTabs({ activeCategory, onCategoryChange }) {
  return (
    <div className="flex gap-6 overflow-x-auto border-b border-slate-200">
      {categories.map((category) => (
        <button
          key={category.value}
          onClick={() => onCategoryChange(category.value)}
          className={`shrink-0 border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
            activeCategory === category.value
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          {category.label}
        </button>
      ))}
    </div>
  );
}

export default InventoryTabs;
