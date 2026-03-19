import apiClient, { authClient, refreshAccessSession } from "./apiClient";

const unwrapResponse = async (request) => {
  const response = await request;
  return response.data;
};

const register = (payload) => unwrapResponse(apiClient.post("/auth/register", payload));
const login = (payload) => unwrapResponse(apiClient.post("/auth/login", payload));
const getProfile = () => unwrapResponse(apiClient.get("/user/profile"));
const getAdminDashboard = () => unwrapResponse(apiClient.get("/admin/dashboard"));
const logoutSession = () => unwrapResponse(authClient.post("/auth/logout"));
const refreshSession = () => refreshAccessSession();

export { getAdminDashboard, getProfile, login, logoutSession, refreshSession, register };
