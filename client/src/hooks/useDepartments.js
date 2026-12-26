import { useCallback, useEffect, useRef, useState } from "react";
import { departmentAPI } from "../services/api";
import { useWorkspace } from "../context/WorkspaceContext";

function mapDepartment(item) {
  return {
    id: item.id,
    name: item.name,
    code: item.code,
    description: item.description || "",
    status: item.is_active ? "Active" : "Inactive",
  };
}

function useDepartments() {
  const { activeWorkspace, loading: workspaceLoading } = useWorkspace();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const refreshDepartments = useCallback(async () => {
    if (!activeWorkspace?.id) {
      setDepartments([]);
      setLoading(false);
      return;
    }

    const current = ++requestId.current;
    setLoading(true);
    setError("");

    try {
      const data = await departmentAPI.getAll();
      if (current === requestId.current) {
        setDepartments(data.map(mapDepartment));
      }
    } catch (err) {
      if (current === requestId.current) setError(err.message);
    } finally {
      if (current === requestId.current) setLoading(false);
    }
  }, [activeWorkspace?.id]);

  useEffect(() => {
    if (workspaceLoading) return;
    refreshDepartments();

    return () => {
      requestId.current += 1;
    };
  }, [workspaceLoading, refreshDepartments]);

  async function saveDepartment(data, id = null) {
    try {
      const payload = {
        name: data.name.trim(),
        code: data.code.trim().toUpperCase(),
        description: data.description?.trim() || null,
        is_active: data.status === "Active",
      };

      if (id) await departmentAPI.update(id, payload);
      else await departmentAPI.create(payload);

      await refreshDepartments();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  async function deleteDepartment(id) {
    try {
      await departmentAPI.delete(id);
      await refreshDepartments();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  return {
    departments,
    loading,
    error,
    refreshDepartments,
    saveDepartment,
    deleteDepartment,
  };
}

export default useDepartments;