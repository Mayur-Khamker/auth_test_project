import apiClient from "./apiClient";

const unwrapResponse = async (request) => {
  const response = await request;
  return response.data;
};

const getCalendarData = (month) =>
  unwrapResponse(apiClient.get(month ? `/calendar?month=${encodeURIComponent(month)}` : "/calendar"));
const createCalendarEvent = (payload) => unwrapResponse(apiClient.post("/calendar/events", payload));
const updateCalendarEvent = (eventId, payload) =>
  unwrapResponse(apiClient.put(`/calendar/events/${eventId}`, payload));
const deleteCalendarEvent = (eventId) =>
  unwrapResponse(apiClient.delete(`/calendar/events/${eventId}`));

export {
  createCalendarEvent,
  deleteCalendarEvent,
  getCalendarData,
  updateCalendarEvent,
};
