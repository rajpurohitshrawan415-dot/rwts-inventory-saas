import { Boxes } from "lucide-react";

function SidebarBrand() {
  return (
    <div className="flex h-[72px] items-center gap-3 px-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
        <Boxes size={22} strokeWidth={2} />
      </div>

      <div>
        <h1 className="text-[17px] font-bold tracking-tight text-slate-900">
          RWTS Inventory
        </h1>
        <p className="text-xs text-slate-500">
          Inventory Management
        </p>
      </div>
    </div>
  );
}

export default SidebarBrand;