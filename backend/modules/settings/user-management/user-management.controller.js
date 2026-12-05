const service = require("./user-management.service");
const { sendSuccess } = require("../../../utils/response");

exports.list = async (req, res, next) => {
  try { sendSuccess(res, "Users retrieved", await service.list(req, req.query)); } catch (error) { next(error); }
};
exports.summary = async (req, res, next) => {
  try {
    res.set("Cache-Control", "no-store");
    sendSuccess(res, "User summary retrieved", await service.summary(req));
  } catch (error) { next(error); }
};
exports.getById = async (req, res, next) => {
  try { sendSuccess(res, "User retrieved", await service.getById(req, req.params.userId)); } catch (error) { next(error); }
};
exports.listRoles = async (req, res, next) => {
  try { sendSuccess(res, "Assignable roles retrieved", await service.listRoles(req)); } catch (error) { next(error); }
};
exports.create = async (req, res, next) => {
  try { sendSuccess(res, "User created", await service.create(req), 201); } catch (error) { next(error); }
};
exports.update = async (req, res, next) => {
  try { sendSuccess(res, "User updated", await service.update(req)); } catch (error) { next(error); }
};
exports.changeStatus = async (req, res, next) => {
  try { sendSuccess(res, "User status updated", await service.changeStatus(req)); } catch (error) { next(error); }
};
exports.changeRole = async (req, res, next) => {
  try { sendSuccess(res, "User role updated", await service.changeRole(req)); } catch (error) { next(error); }
};
exports.resetPassword = async (req, res, next) => {
  try { sendSuccess(res, "Temporary password generated", await service.resetPassword(req)); } catch (error) { next(error); }
};
exports.softDelete = async (req, res, next) => {
  try { sendSuccess(res, "User account deactivated", await service.softDelete(req)); } catch (error) { next(error); }
};
