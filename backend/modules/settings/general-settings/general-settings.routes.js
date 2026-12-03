const express = require("express");
const authenticate = require("../../../middlewares/authenticate");
const tenantScope = require("../../../middlewares/tenantScope");
const authorize = require("../../../middlewares/authorize");
const { PERMISSIONS } = require("@packages/shared");
const controller = require("./general-settings.controller");

const router = express.Router();
router.use(authenticate, tenantScope);
router.get("/", authorize(PERMISSIONS.MANAGE_SCHOOL_SETTINGS), controller.get);
router.patch("/", authorize(PERMISSIONS.MANAGE_SCHOOL_SETTINGS), controller.updateAll);
router.patch("/profile", authorize(PERMISSIONS.MANAGE_SCHOOL_SETTINGS), controller.updateProfile);
router.patch("/academic", authorize(PERMISSIONS.MANAGE_SCHOOL_SETTINGS), controller.updateAcademic);
router.patch("/localization", authorize(PERMISSIONS.MANAGE_SCHOOL_SETTINGS), controller.updateLocalization);
router.patch("/attendance", authorize(PERMISSIONS.MANAGE_SCHOOL_SETTINGS), controller.updateAttendance);
router.patch("/notifications", authorize(PERMISSIONS.MANAGE_SCHOOL_SETTINGS), controller.updateNotifications);
router.patch("/security", authorize(PERMISSIONS.MANAGE_SCHOOL_SETTINGS), controller.updateSecurity);

module.exports = router;
