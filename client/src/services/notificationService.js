import apiClient from "./apiClient";

const unwrapResponse = async (request) => {
  const response = await request;
  return response.data;
};

const getNotifications = () => unwrapResponse(apiClient.get("/notifications"));

const markNotificationsRead = (notificationIds = []) =>
  unwrapResponse(
    apiClient.post(
      "/notifications/read",
      notificationIds.length > 0 ? { notificationIds } : {},
    ),
  );

export { getNotifications, markNotificationsRead };
