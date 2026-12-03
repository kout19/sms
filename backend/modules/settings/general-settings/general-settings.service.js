const repository = require("./general-settings.repository");
const validation = require("./general-settings.validation");
const { DEFAULT_GENERAL_SETTINGS } = require("./general-settings.constants");
const AppError = require("../../../utils/AppError");

const merge = (fallback, value) =>
  value && typeof value === "object" && !Array.isArray(value)
    ? { ...fallback, ...value }
    : fallback;

const toSectionPayload = (section, payload) => {
  if (section === "school") return validation.validateProfile(payload);
  if (section === "academic") return validation.validateAcademic(payload);
  if (section === "localization") return validation.validateLocalization(payload);
  if (section === "attendance") return validation.validateAttendance(payload);
  if (section === "notifications") return validation.validateNotifications(payload);
  if (section === "security") return validation.validateSecurity(payload);
  throw new AppError("Unsupported settings section", 400);
};

exports.getGeneralSettings = async (schoolId) => {
  if (!schoolId) throw new AppError("Your account is not assigned to a school", 403);
  const school = await repository.findSchoolById(schoolId);
  if (!school) throw new AppError("School not found", 404);
  const academicYears = await repository.findActiveAcademicYears(schoolId);
  const stored = merge({}, school.preferences);
  const academic = merge(DEFAULT_GENERAL_SETTINGS.academic, stored.academic);
  if (!academic.academicYear) {
    academic.academicYear =
      academicYears.find((year) => year.isCurrent)?.name || academicYears[0]?.name || "";
  }
  return {
    school: {
      id: school.id,
      logoUrl: school.logoUrl,
      name: school.name,
      code: school.code || "",
      email: school.email || "",
      phone: school.phone || "",
      website: school.website || "",
      country: school.country || "Ethiopia",
      address: school.address || "",
      city: school.city || "",
      region: school.region || "",
    },
    academic,
    localization: merge(DEFAULT_GENERAL_SETTINGS.localization, stored.localization),
    attendance: merge(DEFAULT_GENERAL_SETTINGS.attendance, stored.attendance),
    notifications: merge(DEFAULT_GENERAL_SETTINGS.notifications, stored.notifications),
    security: merge(DEFAULT_GENERAL_SETTINGS.security, stored.security),
  };
};

exports.updateSection = async (schoolId, section, payload) => {
  if (!schoolId) throw new AppError("Your account is not assigned to a school", 403);
  const current = await exports.getGeneralSettings(schoolId);
  const value = toSectionPayload(section, payload);
  const preferences = {
    academic: current.academic,
    localization: current.localization,
    attendance: current.attendance,
    notifications: current.notifications,
    security: current.security,
  };

  let schoolData = {};
  if (section === "school") {
    schoolData = { ...value };
  } else {
    preferences[section] = value;
  }

  if (section === "academic" && value.academicYear) {
    const year = await repository.findAcademicYearByName(schoolId, value.academicYear);
    if (!year) throw new AppError("Academic year does not belong to this school", 400);
  }

  try {
    await repository.updateSchoolAndAcademicYear(
      schoolId,
      schoolData,
      preferences,
      section === "academic" ? value : null,
    );
  } catch (error) {
    if (error?.code === "P2002") throw new AppError("The school code is already in use", 409);
    throw error;
  }
  return exports.getGeneralSettings(schoolId);
};

exports.updateAll = async (schoolId, payload = {}) => {
  if (!schoolId) throw new AppError("Your account is not assigned to a school", 403);
  const school = toSectionPayload("school", payload.school || {});
  const academic = toSectionPayload("academic", payload.academic || {});
  const localization = toSectionPayload("localization", payload.localization || {});
  const attendance = toSectionPayload("attendance", payload.attendance || {});
  const notifications = toSectionPayload("notifications", payload.notifications || {});
  const security = toSectionPayload("security", payload.security || {});

  if (academic.academicYear) {
    const year = await repository.findAcademicYearByName(schoolId, academic.academicYear);
    if (!year) throw new AppError("Academic year does not belong to this school", 400);
  }

  try {
    await repository.updateSchoolAndAcademicYear(
      schoolId,
      school,
      { academic, localization, attendance, notifications, security },
      academic,
    );
  } catch (error) {
    if (error?.code === "P2002") throw new AppError("The school code is already in use", 409);
    throw error;
  }
  return exports.getGeneralSettings(schoolId);
};
