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

const getGoals = (params = {}) => unwrapResponse(apiClient.get(`/goals${buildQueryString(params)}`));
const createGoal = (payload) => unwrapResponse(apiClient.post("/goals", payload));
const updateGoal = (goalId, payload) => unwrapResponse(apiClient.put(`/goals/${goalId}`, payload));
const deleteGoal = (goalId) => unwrapResponse(apiClient.delete(`/goals/${goalId}`));

export { createGoal, deleteGoal, getGoals, updateGoal };
