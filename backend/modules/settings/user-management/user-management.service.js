const repository = require("./user-management.repository");
const validation = require("./user-management.validation");
const { hashPassword } = require("../../users/user.helpers");
const AppError = require("../../../utils/AppError");
const { rolePermissions, PERMISSIONS } = require("@packages/shared");
const crypto = require("crypto");

const requireSchoolId = (req) => req.tenant?.schoolId || null;

const toDto = (user) => {
  if (!user) return null;
  const roleInfo = rolePermissions[user.role];
  return {
    id: user.id,
    schoolId: user.schoolId,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.email?.split("@")[0] || "",
    email: user.email,
    phone: user.phone,
    role: user.role,
    roleName: roleInfo?.displayName || user.role,
    department: user.teacherProfile?.department?.name || null,
    profileType: user.teacherProfile ? "teacher" : user.studentProfile ? "student" : null,
    status: user.isActive ? (user.isEmailVerified ? "active" : "pending") : "inactive",
    isActive: user.isActive,
    lastLoginAt: user.lastLogin,
    createdAt: user.createdAt,
    permissionsSummary: {
      view: user.role === "super_admin" || user.role === "admin" ? 40 : 18,
      create: user.role === "super_admin" || user.role === "admin" ? 40 : 10,
      edit: user.role === "super_admin" || user.role === "admin" ? 40 : 12,
      delete: user.role === "super_admin" || user.role === "admin" ? 40 : 4,
    },
    recentActivity: [],
  };
};

const assertRoleAssignable = (req, role) => {
  if (!role) throw new AppError("Role not found", 404);
  if (role.key === "super_admin" && req.tenant?.isPlatformAdmin !== true) {
    throw new AppError("School administrators cannot assign the super admin role", 403);
  }
};

exports.list = async (req, query) => {
  const value = validation.validateList(query);
  const result = await repository.list({ schoolId: requireSchoolId(req), ...value });
  return { items: result.items.map(toDto), total: result.total, page: value.page, pageSize: value.pageSize };
};

exports.summary = async (req) => {
  const schoolId = requireSchoolId(req);
  const [active, inactive, all, roles] = await Promise.all([
    repository.list({ schoolId, status: "active", page: 1, pageSize: 1 }),
    repository.list({ schoolId, status: "inactive", page: 1, pageSize: 1 }),
    repository.list({ schoolId, status: "all", page: 1, pageSize: 1 }),
    repository.listRoles(schoolId),
  ]);
  return {
    totalUsers: all.total,
    activeUsers: active.total,
    inactiveUsers: inactive.total,
    roleCount: roles.length,
  };
};

exports.getById = async (req, userId) => {
  const user = await repository.findById(userId, requireSchoolId(req));
  if (!user) throw new AppError("User not found", 404);
  return toDto(user);
};

exports.listRoles = async (req) => {
  const roles = await repository.listRoles(requireSchoolId(req));
  return roles.map((role) => ({
    id: role.id,
    key: role.key,
    name: role.name,
    description: role.description || "",
    isSystem: role.isSystem,
  }));
};

exports.create = async (req) => {
  const value = validation.validateCreate(req.body);
  const schoolId = requireSchoolId(req);
  if (!schoolId && !req.tenant?.isPlatformAdmin) throw new AppError("Your account is not assigned to a school", 403);

  const role = await repository.findRoleById(schoolId, value.roleId);
  assertRoleAssignable(req, role);
  if (await repository.findByEmail(value.email.trim().toLowerCase())) {
    throw new AppError("Email address is already in use", 409);
  }

  const password = crypto.randomUUID().replace(/-/g, "").slice(0, 16) + "A1!";
  const passwordHash = await hashPassword(password);
  const user = await repository.create({
    schoolId: schoolId || null,
    firstName: value.firstName,
    lastName: value.lastName,
    email: value.email.trim().toLowerCase(),
    phone: value.phone || null,
    role: role.key,
    passwordHash,
    isActive: value.status === "active",
    isEmailVerified: value.status === "active",
  });
  return { user: toDto(user), temporaryPassword: password };
};

exports.update = async (req) => {
  const value = validation.validateUpdate(req.body);
  const schoolId = requireSchoolId(req);
  const existing = await repository.findById(req.params.userId, schoolId);
  if (!existing) throw new AppError("User not found", 404);
  if (existing.id === req.user.id && value.roleId) {
    const nextRole = await repository.findRoleById(schoolId, value.roleId);
    if (nextRole && nextRole.key !== existing.role) {
      throw new AppError("You cannot change your own role", 403);
    }
  }

  const data = {};
  for (const field of ["firstName", "lastName", "phone"]) if (value[field] !== undefined) data[field] = value[field] || null;
  if (value.email) {
    const email = value.email.trim().toLowerCase();
    if (await repository.findByEmail(email, existing.id)) throw new AppError("Email address is already in use", 409);
    data.email = email;
  }
  if (value.roleId) {
    const role = await repository.findRoleById(schoolId, value.roleId);
    assertRoleAssignable(req, role);
    data.role = role.key;
  } else if (value.role) {
    const role = await repository.findRoleByKey(schoolId, value.role);
    assertRoleAssignable(req, role);
    data.role = role.key;
  }
  if (value.status) {
    if (value.status === "pending") throw new AppError("Pending status is not supported by the account schema", 400);
    data.isActive = value.status === "active";
  }
  if (data.isActive === false) data.refreshTokenVersion = { increment: 1 };
  const user = await repository.update(existing.id, schoolId, data);
  if (!user) throw new AppError("User not found", 404);
  return toDto(user);
};

exports.changeStatus = async (req) => {
  const value = validation.validateStatus(req.body);
  const schoolId = requireSchoolId(req);
  const user = await repository.findById(req.params.userId, schoolId);
  if (!user) throw new AppError("User not found", 404);
  if (user.id === req.user.id && value.status !== "active") throw new AppError("You cannot deactivate your own account", 403);
  if (value.status === "pending") throw new AppError("Pending status is not supported by the account schema", 400);
  const isActive = value.status === "active";
  if (!isActive && user.role === "admin" && schoolId) {
    const activeAdmins = await repository.countActiveAdmins(schoolId);
    if (activeAdmins <= 1) throw new AppError("Cannot deactivate the last active school administrator", 409);
  }
  const statusData = { isActive };
  if (!isActive) statusData.refreshTokenVersion = { increment: 1 };
  const updated = await repository.update(user.id, schoolId, statusData);
  if (!updated) throw new AppError("User not found", 404);
  return toDto(updated);
};

exports.changeRole = async (req) => {
  const value = validation.validateRole(req.body);
  const schoolId = requireSchoolId(req);
  const user = await repository.findById(req.params.userId, schoolId);
  if (!user) throw new AppError("User not found", 404);
  if (user.id === req.user.id) throw new AppError("You cannot change your own role", 403);
  const role = await repository.findRoleById(schoolId, value.roleId);
  assertRoleAssignable(req, role);
  const updated = await repository.update(user.id, schoolId, { role: role.key });
  if (!updated) throw new AppError("User not found", 404);
  return toDto(updated);
};

exports.resetPassword = async (req) => {
  const schoolId = requireSchoolId(req);
  const user = await repository.findById(req.params.userId, schoolId);
  if (!user) throw new AppError("User not found", 404);
  const temporaryPassword = crypto.randomUUID().replace(/-/g, "").slice(0, 16) + "A1!";
  const passwordHash = await hashPassword(temporaryPassword);
  await repository.update(user.id, schoolId, {
    passwordHash,
    passwordChangedAt: new Date(),
    refreshTokenVersion: { increment: 1 },
  });
  return { temporaryPassword };
};

exports.softDelete = async (req) => {
  const schoolId = requireSchoolId(req);
  const user = await repository.findById(req.params.userId, schoolId);
  if (!user) throw new AppError("User not found", 404);
  if (user.id === req.user.id) throw new AppError("You cannot deactivate your own account", 403);
  if (user.role === "admin" && schoolId) {
    const activeAdmins = await repository.countActiveAdmins(schoolId);
    if (activeAdmins <= 1) throw new AppError("Cannot deactivate the last active school administrator", 409);
  }
  return toDto(await repository.softDelete(user.id, schoolId));
};
