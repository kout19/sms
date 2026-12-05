const repository = require("./roles-permissions.repository");
const validation = require("./roles-permissions.validation");
const { PERMISSION_CATALOG, SYSTEM_ROLE_KEYS, MATRIX_MODULES, MATRIX_ACTIONS } = require("./roles-permissions.constants");
const { rolePermissions } = require("@packages/shared");
const AppError = require("../../../utils/AppError");
const { randomUUID } = require("crypto");

const initializationPromises = new Map();
const initializedSchools = new Set();

const assertNotProtectedForSchool = (schoolId, role, isPlatformAdmin = false) => {
  if (role?.key === "super_admin" && (!isPlatformAdmin || schoolId)) {
    throw new AppError("Super admin role is platform-level and cannot be managed by a school administrator", 403);
  }
};

const ensureSchool = async (schoolId) => {
  if (!schoolId) return;
  if (!(await repository.findSchoolById(schoolId))) throw new AppError("School not found", 404);
};

const permissionRows = () =>
  PERMISSION_CATALOG.map(([module, action, permissionKey]) => {
    const key = `${action}:${module}`;
    const name = `${action[0].toUpperCase()}${action.slice(1)} ${module}`;
    return {
      id: randomUUID(),
      key,
      module,
      action,
      name,
      description: `Permission key: ${permissionKey}`,
    };
  });

const ensureCatalog = async () => {
  await repository.syncPermissionCatalog(permissionRows());
  return repository.listPermissions();
};

const listCatalog = () => repository.listPermissions();

const initializeOnce = async (schoolId) => {
  const existing = initializationPromises.get(schoolId);
  if (existing) return existing;
  const task = (async () => {
    await ensureSchool(schoolId);
    await ensureCatalog();
    const roles = Object.entries(rolePermissions).filter(([key]) => key !== "super_admin").map(([key, info]) => ({
      key,
      name: info.displayName,
      description: info.description,
    }));
    await repository.syncSystemRoles(schoolId, roles);
    for (const [key, info] of Object.entries(rolePermissions).filter(([key]) => key !== "super_admin")) {
      const permissionKeys = info.permissions.includes("all")
        ? permissionRows().map((permission) => permission.key)
        : info.permissions.flatMap((permission) => {
            const [action, module] = String(permission).split(":");
            if (!module) return [];
            if (action === "view") return [`view:${module}`];
            if (["manage", "mark", "edit", "post", "issue", "send"].includes(action)) {
              if (module === "own_grades" || module === "child_grades") return ["view:grades"];
              if (module === "own_attendance" || module === "child_attendance") return ["view:attendance"];
              if (module === "own_schedule" || module === "child_schedule") return ["view:schedule"];
              return [`manage:${module}`];
            }
            return [];
          }).filter((permission) => permission && permissionRows().some((row) => row.key === permission));
      await repository.syncRolePermissionsByKeys(
        schoolId,
        key,
        [...new Set(permissionKeys)],
      );
    }
  })();
  initializationPromises.set(schoolId, task);
  try {
    await task;
    initializedSchools.add(schoolId);
  } finally {
    initializationPromises.delete(schoolId);
  }
};

const buildMatrix = (assigned, permissions) => {
  const result = {};
  for (const module of MATRIX_MODULES) {
    result[module] = {};
    for (const action of MATRIX_ACTIONS) result[module][action] = false;
  }
  for (const row of permissions) {
    if (!result[row.module]) continue;
    if (row.action === "view") result[row.module].view = assigned.has(row.id);
    if (row.action === "manage") {
      const selected = assigned.has(row.id);
      result[row.module].create = selected;
      result[row.module].edit = selected;
      result[row.module].delete = selected;
      result[row.module].approve = selected;
      result[row.module].export = selected;
      result[row.module].publish = selected;
      result[row.module].send = selected;
      result[row.module].generate = selected;
      result[row.module].upload = selected;
      result[row.module].download = selected;
      result[row.module].suspend = selected;
      result[row.module].changeRole = selected;
    }
  }
  return result;
};

exports.ensureInitialized = async (schoolId) => {
  await ensureSchool(schoolId);
  if (initializedSchools.has(schoolId)) return;
  const roles = Object.entries(rolePermissions).filter(([key]) => key !== "super_admin").map(([key, info]) => ({
    key,
    name: info.displayName,
    description: info.description,
  }));
  const permissionKeys = permissionRows().map((permission) => permission.key);
  const state = await repository.getInitializationState(
    schoolId,
    Object.keys(rolePermissions).filter((key) => key !== "super_admin"),
    permissionKeys,
  );
  const catalogNeedsMetadataSync =
    await repository.catalogNeedsMetadataSync(permissionRows());
  if (!state.catalogComplete || !state.systemRolesComplete || catalogNeedsMetadataSync) {
    await initializeOnce(schoolId);
  }
};

exports.listRoles = async (schoolId) => {
  await exports.ensureInitialized(schoolId);
  const { roles, countMap } = await repository.listRoles(schoolId);
  const permissions = await listCatalog();
  return roles.map((role) => ({
    id: role.id,
    key: role.key,
    name: role.name,
    description: role.description || "",
    isSystem: role.isSystem,
    isActive: role.isActive,
    userCount: countMap.get(role.key) || 0,
    updatedAt: role.updatedAt,
    permissions: buildMatrix(
      new Set(role.permissions.map((link) => link.permissionId)),
      permissions,
    ),
  }));
};

exports.getRole = async (schoolId, roleId, isPlatformAdmin = false) => {
  await ensureSchool(schoolId);
  const role = await repository.findRole(schoolId, roleId);
  if (!role) throw new AppError("Role not found", 404);
  assertNotProtectedForSchool(schoolId, role, isPlatformAdmin);
  const permissions = await listCatalog();
  return {
    id: role.id,
    key: role.key,
    name: role.name,
    description: role.description || "",
    isSystem: role.isSystem,
    isActive: role.isActive,
    updatedAt: role.updatedAt,
    permissions: buildMatrix(
      new Set(role.permissions.map((link) => link.permissionId)),
      permissions,
    ),
  };
};

exports.listPermissions = async (schoolId) => {
  await ensureSchool(schoolId);
  const permissions = await listCatalog();
  return permissions.map((row) => ({
    id: row.id,
    key: row.key,
    module: row.module,
    action: row.action,
    name: row.name,
    description: row.description,
  }));
};

exports.createRole = async (schoolId, payload) => {
  await ensureSchool(schoolId);
  const value = validation.validateCreateRole(payload);
  const key = value.name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  if (!key) throw new AppError("Invalid role name", 400);
  if (SYSTEM_ROLE_KEYS.has(key)) throw new AppError("System role keys cannot be created", 409);
  if (await repository.findRoleByKey(schoolId, key)) {
    throw new AppError("A role with this name already exists", 409);
  }
  const role = await repository.createRole(schoolId, {
    key,
    name: value.name,
    description: value.description,
  });
  return exports.getRole(schoolId, role.id);
};

exports.updateRole = async (schoolId, roleId, payload, isPlatformAdmin = false) => {
  await ensureSchool(schoolId);
  const value = validation.validateUpdateRole(payload);
  const role = await repository.findRole(schoolId, roleId);
  if (!role) throw new AppError("Role not found", 404);
  assertNotProtectedForSchool(schoolId, role, isPlatformAdmin);
  if (role.isSystem) throw new AppError("System roles cannot be modified", 403);
  await repository.updateRole(roleId, schoolId, value);
  return exports.getRole(schoolId, roleId, isPlatformAdmin);
};

exports.deleteRole = async (schoolId, roleId, isPlatformAdmin = false) => {
  await ensureSchool(schoolId);
  const role = await repository.findRole(schoolId, roleId);
  if (!role) throw new AppError("Role not found", 404);
  assertNotProtectedForSchool(schoolId, role, isPlatformAdmin);
  if (role.isSystem) throw new AppError("System roles cannot be deleted", 403);
  const result = await repository.deleteRole(roleId, schoolId);
  if (result === false) throw new AppError("Cannot delete a role that is assigned to users", 409);
  if (result === null) throw new AppError("Role not found", 404);
  return { id: roleId };
};

exports.updatePermissions = async (schoolId, roleId, payload, isPlatformAdmin = false) => {
  await ensureSchool(schoolId);
  const value = validation.validatePermissions(payload);
  const role = await repository.findRole(schoolId, roleId);
  if (!role) throw new AppError("Role not found", 404);
  assertNotProtectedForSchool(schoolId, role, isPlatformAdmin);
  const permissions = await listCatalog();
  const knownKeys = new Set(permissions.map((permission) => permission.key));
  const ids = [];
  for (const key of value.permissions) {
    if (!knownKeys.has(key)) throw new AppError(`Unknown permission: ${key}`, 400);
    const permission = permissions.find((row) => row.key === key);
    if (!ids.includes(permission.id)) ids.push(permission.id);
  }
  await repository.replaceRolePermissions(role.id, ids);
  return exports.getRole(schoolId, role.id, isPlatformAdmin);
};
