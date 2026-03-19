import apiClient from "./apiClient";

const unwrapResponse = async (request) => {
  const response = await request;
  return response.data;
};

const getAdminDashboardSummary = () => unwrapResponse(apiClient.get("/admin/dashboard"));
const getAdminUsers = () => unwrapResponse(apiClient.get("/admin/users"));
const updateAdminUserRole = (payload) =>
  unwrapResponse(apiClient.put("/admin/update-role", payload));
const deleteAdminUser = (userId) =>
  unwrapResponse(apiClient.delete(`/admin/delete-user/${userId}`));

export {
  deleteAdminUser,
  getAdminDashboardSummary,
  getAdminUsers,
  updateAdminUserRole,
};

