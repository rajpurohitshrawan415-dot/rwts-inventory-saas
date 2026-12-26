
import { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { WorkspaceProvider } from "../../context/WorkspaceContext";

function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <WorkspaceProvider>
      <div className="flex min-h-screen bg-slate-50">
        {sidebarOpen && (
          <button
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          />
        )}

        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="min-w-0 flex-1">
          <Topbar onMenuClick={() => setSidebarOpen(true)} />
          <div className="p-4 sm:p-6">{children}</div>
        </main>
      </div>
    </WorkspaceProvider>
  );
}

export default AppLayout;
