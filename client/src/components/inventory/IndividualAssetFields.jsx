
function IndividualAssetFields({
  assetTag,
  setAssetTag,
  condition,
  setCondition,
  assignedTo,
  setAssignedTo,
}) {
  return (
    <div className="sm:col-span-2 mt-2 border-t border-slate-200 pt-4">
      <h3 className="mb-4 text-sm font-semibold text-slate-800">
        Individual Asset Details
      </h3>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm">Asset Tag</label>
          <input
            value={assetTag}
            onChange={(e) => setAssetTag(e.target.value)}
            placeholder="e.g. RWTS-LAP-001"
            className="w-full rounded-lg border p-2.5"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm">Condition</label>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="w-full rounded-lg border p-2.5"
          >
            <option>Good</option>
            <option>Fair</option>
            <option>Poor</option>
            <option>Damaged</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm">Assigned To</label>
          <input
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            placeholder="Enter employee name or Unassigned"
            className="w-full rounded-lg border p-2.5"
          />
        </div>
      </div>
    </div>
  );
}

export default IndividualAssetFields;
