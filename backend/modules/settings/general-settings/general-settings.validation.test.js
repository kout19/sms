const test = require("node:test");
const assert = require("node:assert/strict");
const { validateProfile, validateAcademic, validateLocalization } = require("./general-settings.validation");

test("general profile validation rejects invalid school email", () => {
  assert.throws(
    () => validateProfile({ name: "Test School", email: "not-an-email" }),
    (error) => error.statusCode === 400,
  );
});

test("general academic validation rejects passing scores outside 0-100", () => {
  assert.throws(
    () => validateAcademic({
      academicYear: "2026-2027",
      currentTerm: "Term 1",
      numberOfTerms: 3,
      gradingSystem: "Percentage",
      passingScore: 101,
      startDate: "",
      endDate: "",
    }),
    (error) => error.statusCode === 400,
  );
});

test("general localization validation accepts supported values", () => {
  const value = validateLocalization({
    language: "English",
    timeZone: "Africa/Addis_Ababa",
    currency: "ETB",
    dateFormat: "DD/MM/YYYY",
    timeFormat: "12-hour",
  });
  assert.equal(value.currency, "ETB");
});
