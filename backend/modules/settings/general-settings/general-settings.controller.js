const service = require("./general-settings.service");
const { sendSuccess } = require("../../../utils/response");

exports.get = async (req, res, next) => {
  try {
    const data = await service.getGeneralSettings(req.tenant.schoolId);
    sendSuccess(res, "General settings retrieved", data);
  } catch (error) { next(error); }
};

const patchSection = (section) => async (req, res, next) => {
  try {
    const data = await service.updateSection(req.tenant.schoolId, section, req.body);
    sendSuccess(res, "General settings updated", data);
  } catch (error) { next(error); }
};

exports.updateProfile = patchSection("school");
exports.updateAcademic = patchSection("academic");
exports.updateLocalization = patchSection("localization");
exports.updateAttendance = patchSection("attendance");
exports.updateNotifications = patchSection("notifications");
exports.updateSecurity = patchSection("security");

exports.updateAll = async (req, res, next) => {
  try {
    const data = await service.updateAll(req.tenant.schoolId, req.body);
    sendSuccess(res, "General settings updated", data);
  } catch (error) { next(error); }
};
