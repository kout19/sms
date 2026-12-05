import apiAxios from "@shared/api/axios";

const BASE = "/settings/roles-permissions";

export const getRoles = async () => {
  const response = await apiAxios.get(`${BASE}/roles`);
  return response.data.data;
};

export const getPermissions = async () => {
  const response = await apiAxios.get(`${BASE}/permissions`);
  return response.data.data;
};

export const updateRolePermissions = async (roleId, permissions) => {
  const keys = [];
  if (Array.isArray(permissions)) {
    keys.push(...permissions);
  } else if (permissions && typeof permissions === "object") {
    for (const [module, actions] of Object.entries(permissions)) {
      const selectedActions = Object.entries(actions || {}).filter(([, selected]) => selected);
      if (selectedActions.some(([action]) => action === "view")) keys.push(`view:${module}`);
      if (selectedActions.some(([action]) => action !== "view")) keys.push(`manage:${module}`);
    }
  }
  const response = await apiAxios.put(`${BASE}/roles/${encodeURIComponent(roleId)}/permissions`, {
    permissions: [...new Set(keys)],
  });
  return response.data.data;
};

export const createRole = async ({ name, description }) => {
  const response = await apiAxios.post(`${BASE}/roles`, { name, description });
  return response.data.data;
};

export const updateRoleDetails = async (roleId, { name, description }) => {
  const response = await apiAxios.patch(`${BASE}/roles/${encodeURIComponent(roleId)}`, {
    name,
    description,
  });
  return response.data.data;
};

export const deleteRole = async (roleId) => {
  await apiAxios.delete(`${BASE}/roles/${encodeURIComponent(roleId)}`);
  return roleId;
};
