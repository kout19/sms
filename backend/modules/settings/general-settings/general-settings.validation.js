const Joi = require("joi");
const {
  LANGUAGES,
  TIMEZONES,
  CURRENCIES,
  DATE_FORMATS,
  TIME_FORMATS,
  GRADING_SYSTEMS,
} = require("./general-settings.constants");

const optionalText = (max) => Joi.string().trim().allow("", null).max(max).default(null);
const profileSchema = Joi.object({
  name: Joi.string().trim().min(2).max(200).required(),
  code: optionalText(50),
  email: Joi.string().trim().email().allow("", null).max(254).default(null),
  phone: optionalText(50),
  website: Joi.string().trim().uri().allow("", null).max(500).default(null),
  logoUrl: Joi.string().allow(null, "").max(200000).default(null),
  address: optionalText(300),
  city: optionalText(100),
  region: optionalText(100),
  country: Joi.string().trim().allow("").max(100).default(null),
}).unknown(false);

const validate = (schema, payload) => {
  const { error, value } = schema.validate(payload, { abortEarly: false, convert: true });
  if (error) {
    const AppError = require("../../../utils/AppError");
    throw new AppError("Validation failed", 400, error.details.map((item) => item.message));
  }
  return value;
};

exports.validateProfile = (payload) => validate(profileSchema, payload);
exports.validateAcademic = (payload) => validate(Joi.object({
  academicYear: Joi.string().allow("").max(100).required(),
  currentTerm: Joi.string().valid("Term 1", "Term 2", "Term 3", "Term 4").required(),
  numberOfTerms: Joi.number().integer().min(2).max(4).required(),
  gradingSystem: Joi.string().valid(...GRADING_SYSTEMS).required(),
  passingScore: Joi.number().integer().min(0).max(100).required(),
  startDate: Joi.string().allow("").isoDate().default(null),
  endDate: Joi.string().allow("").isoDate().default(null),
}).unknown(false), payload);
exports.validateLocalization = (payload) => validate(Joi.object({
  language: Joi.string().valid(...LANGUAGES).required(),
  timeZone: Joi.string().valid(...TIMEZONES).required(),
  currency: Joi.string().valid(...CURRENCIES).required(),
  dateFormat: Joi.string().valid(...DATE_FORMATS).required(),
  timeFormat: Joi.string().valid(...TIME_FORMATS).required(),
}).unknown(false), payload);
exports.validateAttendance = (payload) => validate(Joi.object({
  enableAttendance: Joi.boolean().required(),
  allowTeachersToMark: Joi.boolean().required(),
  lateThresholdMinutes: Joi.number().integer().min(0).max(240).required(),
  absenceNotification: Joi.boolean().required(),
  parentAttendanceNotifications: Joi.boolean().required(),
}).unknown(false), payload);
exports.validateNotifications = (payload) => validate(Joi.object({
  Announcements: Joi.object({ email: Joi.boolean(), inApp: Joi.boolean(), sms: Joi.boolean() }).required(),
  Messages: Joi.object({ email: Joi.boolean(), inApp: Joi.boolean(), sms: Joi.boolean() }).required(),
  Attendance: Joi.object({ email: Joi.boolean(), inApp: Joi.boolean(), sms: Joi.boolean() }).required(),
  Assignments: Joi.object({ email: Joi.boolean(), inApp: Joi.boolean(), sms: Joi.boolean() }).required(),
  Grades: Joi.object({ email: Joi.boolean(), inApp: Joi.boolean(), sms: Joi.boolean() }).required(),
  Payments: Joi.object({ email: Joi.boolean(), inApp: Joi.boolean(), sms: Joi.boolean() }).required(),
  "System Notifications": Joi.object({ email: Joi.boolean(), inApp: Joi.boolean(), sms: Joi.boolean() }).required(),
}).unknown(false), payload);
exports.validateSecurity = (payload) => validate(Joi.object({
  sessionTimeoutMinutes: Joi.number().integer().min(5).max(1440).required(),
  requireStrongPasswords: Joi.boolean().required(),
  twoFactorAuth: Joi.boolean().valid(false).required(),
  loginNotifications: Joi.boolean().required(),
  passwordExpirationDays: Joi.number().integer().min(0).max(365).required(),
  failedLoginAttempts: Joi.number().integer().min(1).max(20).required(),
}).unknown(false), payload);
