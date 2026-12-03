exports.DEFAULT_GENERAL_SETTINGS = {
  academic: {
    academicYear: "",
    currentTerm: "Term 1",
    numberOfTerms: 3,
    gradingSystem: "Percentage",
    passingScore: 50,
    startDate: "",
    endDate: "",
  },
  localization: {
    language: "English",
    timeZone: "Africa/Addis_Ababa",
    currency: "ETB",
    dateFormat: "DD/MM/YYYY",
    timeFormat: "12-hour",
  },
  attendance: {
    enableAttendance: true,
    allowTeachersToMark: true,
    lateThresholdMinutes: 15,
    absenceNotification: true,
    parentAttendanceNotifications: true,
  },
  notifications: {
    Announcements: { email: true, inApp: true, sms: false },
    Messages: { email: true, inApp: true, sms: false },
    Attendance: { email: true, inApp: true, sms: true },
    Assignments: { email: false, inApp: true, sms: false },
    Grades: { email: true, inApp: true, sms: false },
    Payments: { email: true, inApp: true, sms: true },
    "System Notifications": { email: true, inApp: false, sms: false },
  },
  security: {
    sessionTimeoutMinutes: 30,
    requireStrongPasswords: true,
    twoFactorAuth: false,
    loginNotifications: true,
    passwordExpirationDays: 90,
    failedLoginAttempts: 5,
  },
};

exports.LANGUAGES = ["English", "Amharic", "Oromo"];
exports.TIMEZONES = ["Africa/Addis_Ababa", "Africa/Nairobi", "Africa/Lagos", "UTC"];
exports.CURRENCIES = ["ETB", "USD", "KES", "NGN"];
exports.DATE_FORMATS = ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"];
exports.TIME_FORMATS = ["12-hour", "24-hour"];
exports.GRADING_SYSTEMS = ["Percentage", "Letter Grade (A-F)", "GPA (4.0 scale)"];
