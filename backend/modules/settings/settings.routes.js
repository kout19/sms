const express = require("express");
const generalSettingsRoutes = require("./general-settings/general-settings.routes");
const rolesPermissionsRoutes = require("./roles-permissions/roles-permissions.routes");

const router = express.Router();
router.use("/general", generalSettingsRoutes);
router.use("/roles-permissions", rolesPermissionsRoutes);

module.exports = router;
