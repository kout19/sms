const AppError = require("../utils/AppError");
const { hasPermission } = require("@packages/shared");
const prisma = require("../config/prisma");

const authorize = (...requiredPermissions) => {
  return async (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }
    let allowed = requiredPermissions.some((p) =>
      hasPermission(req.user.role, p),
    );
    if (!allowed && req.user.schoolId) {
      try {
        const role = await prisma.role.findFirst({
          where: { schoolId: req.user.schoolId, key: req.user.role, isActive: true },
          include: { permissions: { include: { permission: true } } },
        });
        if (role) {
          const keys = new Set(role.permissions.map((link) => link.permission.key));
          allowed = requiredPermissions.some((permission) => keys.has(permission));
        }
      } catch (error) {
        return next(error);
      }
    }
    if (!allowed) {
      return next(
        new AppError("You do not have permission to perform this action", 403),
      );
    }
    next();
  };
};

module.exports = authorize;
