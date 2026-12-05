import apiAxios from "@shared/api/axios";

const BASE = "/settings/users";

export const getUsers = async (filters = {}) => {
  const response = await apiAxios.get(BASE, { params: filters });
  return response.data.data;
};

export const getUserById = async (id) => {
  const response = await apiAxios.get(`${BASE}/${encodeURIComponent(id)}`);
  return response.data.data;
};

export const getUserSummary = async () => {
  const response = await apiAxios.get(`${BASE}/summary`);
  return response.data.data;
};

export const getAssignableRoles = async () => {
  const response = await apiAxios.get(`${BASE}/roles`);
  return response.data.data;
};

export const createUser = async (payload) => {
  const response = await apiAxios.post(BASE, payload);
  return response.data.data;
};

export const updateUser = async (id, payload) => {
  const response = await apiAxios.patch(`${BASE}/${encodeURIComponent(id)}`, payload);
  return response.data.data;
};

export const changeUserRole = async (id, roleId) => {
  const response = await apiAxios.patch(`${BASE}/${encodeURIComponent(id)}/role`, { roleId });
  return response.data.data;
};

export const changeUserStatus = async (id, status) => {
  const response = await apiAxios.patch(`${BASE}/${encodeURIComponent(id)}/status`, { status });
  return response.data.data;
};

export const toggleSuspendUser = async (id) => {
  const current = await getUserById(id);
  return changeUserStatus(id, current.isActive ? "suspended" : "active");
};

export const resetUserPassword = async (id) => {
  const response = await apiAxios.post(`${BASE}/${encodeURIComponent(id)}/reset-password`);
  return response.data.data;
};

export const deleteUser = async (id) => {
  const response = await apiAxios.delete(`${BASE}/${encodeURIComponent(id)}`);
  return response.data.data;
};
