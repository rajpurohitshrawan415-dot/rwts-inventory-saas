import { useCallback, useEffect, useRef, useState } from "react";
import { memberAPI } from "../services/api";
import { useWorkspace } from "../context/WorkspaceContext";

function mapMember(item) {
  const status = {
    active: "Active",
    suspended: "Inactive",
    invited: "Pending",
  }[item.status] || item.status;

  return {
    id: item.id,
    userId: item.user_id,
    name: item.full_name,
    email: item.email,
    role: item.role,
    department: item.department_name || "",
    departmentId: item.department_id || "",
    status,
    joinedAt: item.joined_at,
  };
}

function useMembers() {
  const { activeWorkspace, loading: workspaceLoading } = useWorkspace();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const refreshMembers = useCallback(async () => {
    if (!activeWorkspace?.id) {
      setMembers([]);
      setLoading(false);
      return;
    }

    const current = ++requestId.current;
    setLoading(true);
    setError("");

    try {
      const data = await memberAPI.getAll();
      if (current === requestId.current) {
        setMembers(data.map(mapMember));
      }
    } catch (err) {
      if (current === requestId.current) setError(err.message);
    } finally {
      if (current === requestId.current) setLoading(false);
    }
  }, [activeWorkspace?.id]);

  useEffect(() => {
    if (workspaceLoading) return;
    refreshMembers();

    return () => {
      requestId.current += 1;
    };
  }, [workspaceLoading, refreshMembers]);

  async function saveMember(data, id = null) {
    try {
      const payload = {
        role: data.role,
        department_id: data.departmentId || null,
      };

      if (id) {
        await memberAPI.update(id, payload);
      } else {
        await memberAPI.create({
          ...payload,
          email: data.email.trim(),
        });
      }

      await refreshMembers();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  async function toggleMemberStatus(member) {
    try {
      const status = member.status === "Active" ? "suspended" : "active";
      await memberAPI.updateStatus(member.id, status);
      await refreshMembers();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  async function deleteMember(id) {
    try {
      await memberAPI.delete(id);
      await refreshMembers();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  return {
    members,
    loading,
    error,
    refreshMembers,
    saveMember,
    toggleMemberStatus,
    deleteMember,
  };
}

export default useMembers;