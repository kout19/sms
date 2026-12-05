const { rolePermissions } = require("@packages/shared");

const ACCOUNT_STATUSES = new Set(["active", "inactive", "suspended", "pending"]);
const SYSTEM_ROLE_KEYS = new Set(Object.keys(rolePermissions));

module.exports = { ACCOUNT_STATUSES, SYSTEM_ROLE_KEYS };
