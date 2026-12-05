const service = require("./roles-permissions.service");
const { sendSuccess } = require("../../../utils/response");

const requireSchoolId = (req) => req.tenant?.schoolId;
const isPlatformAdmin = (req) => req.tenant?.isPlatformAdmin === true;

exports.listRoles = async (req, res, next) => {
  try {
    const data = await service.listRoles(requireSchoolId(req));
    sendSuccess(res, "Roles retrieved", data);
  } catch (error) { next(error); }
};

exports.getRole = async (req, res, next) => {
  try {
    const data = await service.getRole(requireSchoolId(req), req.params.roleId, isPlatformAdmin(req));
    sendSuccess(res, "Role retrieved", data);
  } catch (error) { next(error); }
};

exports.createRole = async (req, res, next) => {
  try {
    const data = await service.createRole(requireSchoolId(req), req.body);
    sendSuccess(res, "Role created", data, 201);
  } catch (error) { next(error); }
};

exports.updateRole = async (req, res, next) => {
  try {
    const data = await service.updateRole(requireSchoolId(req), req.params.roleId, req.body, isPlatformAdmin(req));
    sendSuccess(res, "Role updated", data);
  } catch (error) { next(error); }
};

exports.deleteRole = async (req, res, next) => {
  try {
    const data = await service.deleteRole(requireSchoolId(req), req.params.roleId, isPlatformAdmin(req));
    sendSuccess(res, "Role deleted", data);
  } catch (error) { next(error); }
};

exports.listPermissions = async (req, res, next) => {
  try {
    const data = await service.listPermissions(requireSchoolId(req));
    sendSuccess(res, "Permissions retrieved", data);
  } catch (error) { next(error); }
};

exports.updatePermissions = async (req, res, next) => {
  try {
    const data = await service.updatePermissions(requireSchoolId(req), req.params.roleId, req.body, isPlatformAdmin(req));
    sendSuccess(res, "Role permissions updated", data);
  } catch (error) { next(error); }
};

exports.getRolePermissions = exports.getRole;
exports.summary = async (req, res, next) => {
  try {
    const roles = await service.listRoles(requireSchoolId(req));
    const permissions = await service.listPermissions(requireSchoolId(req));
    sendSuccess(res, "Roles and permissions summary retrieved", {
      roleCount: roles.length,
      permissionCount: permissions.length,
      customRoleCount: roles.filter((role) => !role.isSystem).length,
    });
  } catch (error) { next(error); }
};
