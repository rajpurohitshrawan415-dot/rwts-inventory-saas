const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function getErrorMessage(detail) {
  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail.map((error) => {
      const field = error.loc?.slice(1).join(".");
      return field ? `${field}: ${error.msg}` : error.msg;
    }).join(", ");
  }

  if (detail && typeof detail === "object") {
    return detail.message || JSON.stringify(detail);
  }

  return "Something went wrong. Please try again.";
}

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("rwts_access_token");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getErrorMessage(data.detail));
  }

  return data;
}

function getWorkspaceHeaders() {
  const workspaceId = localStorage.getItem("rwts_active_workspace_id");

  if (!workspaceId) {
    throw new Error("Please select a workspace first.");
  }

  return { "X-Workspace-ID": workspaceId };
}

export const authAPI = {
  requestOTP: (data) =>
    apiRequest("/auth/otp/request", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  verifyOTP: (data) =>
    apiRequest("/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  register: (data) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  loginWithOTP: (data) =>
    apiRequest("/auth/otp/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  resetPassword: (data) =>
    apiRequest("/auth/password-reset/complete", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export const userAPI = {
  getMe: () => apiRequest("/users/me"),

  updateMe: (data) =>
    apiRequest("/users/me", {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};


export const workspaceAPI = {
  getAll: () => apiRequest("/workspaces"),

  create: (data) =>
    apiRequest("/workspaces", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (workspaceId, data) =>
    apiRequest(`/workspaces/${workspaceId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};


export const inventoryAPI = {
  getAll: () =>
    apiRequest("/inventory", { headers: getWorkspaceHeaders() }),

  create: (data) =>
    apiRequest("/inventory", {
      method: "POST",
      headers: getWorkspaceHeaders(),
      body: JSON.stringify(data),
    }),

  update: (itemId, data) =>
    apiRequest(`/inventory/${itemId}`, {
      method: "PATCH",
      headers: getWorkspaceHeaders(),
      body: JSON.stringify(data),
    }),

  delete: (itemId) =>
    apiRequest(`/inventory/${itemId}`, {
      method: "DELETE",
      headers: getWorkspaceHeaders(),
    }),

  assign: (itemId, assignedTo) =>
    apiRequest(`/inventory/${itemId}/assignment`, {
      method: "PATCH",
      headers: getWorkspaceHeaders(),
      body: JSON.stringify({ assigned_to: assignedTo }),
    }),

  getMovements: () =>
    apiRequest("/inventory/movements", {
      headers: getWorkspaceHeaders(),
    }),

  addMovement: (itemId, data) =>
    apiRequest(`/inventory/${itemId}/movements`, {
      method: "POST",
      headers: getWorkspaceHeaders(),
      body: JSON.stringify(data),
    }),
};

export const departmentAPI = {
  getAll: () =>
    apiRequest("/departments", { headers: getWorkspaceHeaders() }),

  create: (data) =>
    apiRequest("/departments", {
      method: "POST",
      headers: getWorkspaceHeaders(),
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    apiRequest(`/departments/${id}`, {
      method: "PATCH",
      headers: getWorkspaceHeaders(),
      body: JSON.stringify(data),
    }),

  delete: (id) =>
    apiRequest(`/departments/${id}`, {
      method: "DELETE",
      headers: getWorkspaceHeaders(),
    }),
};

export const memberAPI = {
  getAll: () =>
    apiRequest("/members", { headers: getWorkspaceHeaders() }),

  create: (data) =>
    apiRequest("/members", {
      method: "POST",
      headers: getWorkspaceHeaders(),
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    apiRequest(`/members/${id}`, {
      method: "PATCH",
      headers: getWorkspaceHeaders(),
      body: JSON.stringify(data),
    }),

  updateStatus: (id, status) =>
    apiRequest(`/members/${id}/status`, {
      method: "PATCH",
      headers: getWorkspaceHeaders(),
      body: JSON.stringify({ status }),
    }),

  delete: (id) =>
    apiRequest(`/members/${id}`, {
      method: "DELETE",
      headers: getWorkspaceHeaders(),
    }),
};