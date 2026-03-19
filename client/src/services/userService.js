import apiClient from "./apiClient";

const unwrapResponse = async (request) => {
  const response = await request;
  return response.data;
};

const getUserProfile = () => unwrapResponse(apiClient.get("/user/profile"));
const updateUserProfile = (payload) =>
  unwrapResponse(apiClient.put("/user/update-profile", payload));
const changeUserPassword = (payload) =>
  unwrapResponse(apiClient.put("/user/change-password", payload));
const getUserActivity = () => unwrapResponse(apiClient.get("/user/activity"));
const getUserSettings = () => unwrapResponse(apiClient.get("/user/settings"));
const updateUserSettings = (payload) =>
  unwrapResponse(apiClient.put("/user/settings", payload));

export {
  changeUserPassword,
  getUserActivity,
  getUserProfile,
  getUserSettings,
  updateUserProfile,
  updateUserSettings,
};

