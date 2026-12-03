import apiAxios from "@shared/api/axios";
const BASE = "/settings/general";

export const getGeneralSettings = async () => {
  const response = await apiAxios.get(BASE);
  return response.data.data;
};

export const updateSchoolProfile = async (payload) =>
  (await apiAxios.patch(`${BASE}/profile`, payload)).data.data;
export const updateAcademicSettings = async (payload) =>
  (await apiAxios.patch(`${BASE}/academic`, payload)).data.data;
export const updateLocalizationSettings = async (payload) =>
  (await apiAxios.patch(`${BASE}/localization`, payload)).data.data;
export const updateAttendanceSettings = async (payload) =>
  (await apiAxios.patch(`${BASE}/attendance`, payload)).data.data;
export const updateNotificationSettings = async (payload) =>
  (await apiAxios.patch(`${BASE}/notifications`, payload)).data.data;
export const updateSecuritySettings = async (payload) =>
  (await apiAxios.patch(`${BASE}/security`, payload)).data.data;

export const updateGeneralSettings = async (payload) => {
  const { id, ...school } = payload.school;
  const response = await apiAxios.patch(BASE, {
    ...payload,
    school,
  });
  return response.data.data;
};
