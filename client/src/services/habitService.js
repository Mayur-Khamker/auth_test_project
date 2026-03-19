import apiClient from "./apiClient";

const unwrapResponse = async (request) => {
  const response = await request;
  return response.data;
};

const buildQueryString = (params = {}) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    searchParams.set(key, String(value));
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

const getHabits = (params = {}) =>
  unwrapResponse(apiClient.get(`/habits${buildQueryString(params)}`));
const createHabit = (payload) => unwrapResponse(apiClient.post("/habits", payload));
const updateHabit = (habitId, payload) => unwrapResponse(apiClient.put(`/habits/${habitId}`, payload));
const deleteHabit = (habitId) => unwrapResponse(apiClient.delete(`/habits/${habitId}`));
const toggleHabit = (habitId, payload = {}) =>
  unwrapResponse(apiClient.patch(`/habits/${habitId}/toggle`, payload));

export { createHabit, deleteHabit, getHabits, toggleHabit, updateHabit };
