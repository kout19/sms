const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

test("permission catalog synchronization contains no interactive transaction", () => {
  const file = path.join(__dirname, "roles-permissions.repository.js");
  const source = fs.readFileSync(file, "utf8");
  const syncStart = source.indexOf("exports.syncPermissionCatalog");
  const syncEnd = source.indexOf("exports.findSchoolById", syncStart);
  const implementation = source.slice(syncStart, syncEnd);

  assert.equal(implementation.includes("$transaction"), false);
  assert.equal(implementation.includes("createMany"), true);
  assert.equal(implementation.includes("skipDuplicates"), true);
});

test("catalog initialization is cached in the service and shares concurrent requests", () => {
  const file = path.join(__dirname, "roles-permissions.service.js");
  const source = fs.readFileSync(file, "utf8");

  assert.equal(source.includes("initializationPromises"), true);
  assert.equal(source.includes("initializedSchools"), true);
  assert.equal(source.includes("await exports.ensureInitialized(schoolId);"), true);
});
