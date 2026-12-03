const express = require("express");
const authenticate = require("../../../middlewares/authenticate");
const tenantScope = require("../../../middlewares/tenantScope");
const authorize = require("../../../middlewares/authorize");
const { PERMISSIONS } = require("@packages/shared");
const controller = require("./roles-permissions.controller");

const router = express.Router();
router.use(authenticate, tenantScope);

router.get("/roles", authorize(PERMISSIONS.VIEW_ROLES), controller.listRoles);
router.get("/roles/:roleId", authorize(PERMISSIONS.VIEW_ROLES), controller.getRole);
router.post("/roles", authorize(PERMISSIONS.MANAGE_ROLES), controller.createRole);
router.patch("/roles/:roleId", authorize(PERMISSIONS.MANAGE_ROLES), controller.updateRole);
router.delete("/roles/:roleId", authorize(PERMISSIONS.MANAGE_ROLES), controller.deleteRole);
router.get("/permissions", authorize(PERMISSIONS.VIEW_ROLES), controller.listPermissions);
router.get("/roles/:roleId/permissions", authorize(PERMISSIONS.VIEW_ROLES), controller.getRolePermissions);
router.put("/roles/:roleId/permissions", authorize(PERMISSIONS.MANAGE_ROLES), controller.updatePermissions);
router.get("/summary", authorize(PERMISSIONS.VIEW_ROLES), controller.summary);

module.exports = router;
