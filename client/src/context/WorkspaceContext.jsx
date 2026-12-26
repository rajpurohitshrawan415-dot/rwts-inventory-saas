
import { createContext, useContext, useEffect, useState } from "react";
import { workspaceAPI } from "../services/api";

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspaceState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refreshWorkspaces() {
    try {
      setError("");
      const data = await workspaceAPI.getAll();
      setWorkspaces(data);

      const savedId = localStorage.getItem("rwts_active_workspace_id");
      const selected = data.find((item) => item.id === savedId) || data[0];

      if (selected) {
        setActiveWorkspaceState(selected);
        localStorage.setItem("rwts_active_workspace_id", selected.id);
        localStorage.setItem("rwts_workspace_name", selected.name);
      } else {
        setActiveWorkspaceState(null);
        localStorage.removeItem("rwts_active_workspace_id");
        localStorage.removeItem("rwts_workspace_name");
      }
    } catch (err) {
      setError(err.message || "Unable to load workspaces");
    } finally {
      setLoading(false);
    }
  }

  function setActiveWorkspace(workspace) {
    setActiveWorkspaceState(workspace);
    localStorage.setItem("rwts_active_workspace_id", workspace.id);
    localStorage.setItem("rwts_workspace_name", workspace.name);
    window.dispatchEvent(new Event("rwts-workspace-changed"));
  }

  async function createWorkspace(name) {
    try {
      const created = await workspaceAPI.create({ name: name.trim() });
      const workspace = { ...created, role: "owner", membership_status: "active" };

      setWorkspaces((previous) => [...previous, workspace]);
      setActiveWorkspace(workspace);

      return { success: true, workspace };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  useEffect(() => {
    refreshWorkspaces();
    window.addEventListener("rwts-profile-updated", refreshWorkspaces);

    return () => {
      window.removeEventListener("rwts-profile-updated", refreshWorkspaces);
    };
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        setActiveWorkspace,
        refreshWorkspaces,
        createWorkspace,
        loading,
        error,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }

  return context;
}
