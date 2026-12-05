const express = require("express");
const authenticate = require("../../../middlewares/authenticate");
const tenantScope = require("../../../middlewares/tenantScope");
const authorize = require("../../../middlewares/authorize");
const { PERMISSIONS } = require("@packages/shared");
const controller = require("./user-management.controller");

const router = express.Router();
router.use(authenticate, tenantScope);

router.get("/", authorize(PERMISSIONS.VIEW_USERS), controller.list);
router.get("/summary", authorize(PERMISSIONS.VIEW_USERS), controller.summary);
router.get("/roles", authorize(PERMISSIONS.VIEW_USERS), controller.listRoles);
router.post("/", authorize(PERMISSIONS.MANAGE_USERS), controller.create);
router.get("/:userId", authorize(PERMISSIONS.VIEW_USERS), controller.getById);
router.patch("/:userId", authorize(PERMISSIONS.MANAGE_USERS), controller.update);
router.patch("/:userId/status", authorize(PERMISSIONS.MANAGE_USERS), controller.changeStatus);
router.patch("/:userId/role", authorize(PERMISSIONS.MANAGE_USERS), controller.changeRole);
router.post("/:userId/reset-password", authorize(PERMISSIONS.MANAGE_USERS), controller.resetPassword);
router.delete("/:userId", authorize(PERMISSIONS.MANAGE_USERS), controller.softDelete);

module.exports = router;
