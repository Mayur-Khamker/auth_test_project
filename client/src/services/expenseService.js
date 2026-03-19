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

const getExpenses = (params = {}) =>
  unwrapResponse(apiClient.get(`/expenses${buildQueryString(params)}`));
const createExpense = (payload) => unwrapResponse(apiClient.post("/expenses", payload));
const updateExpense = (expenseId, payload) =>
  unwrapResponse(apiClient.put(`/expenses/${expenseId}`, payload));
const deleteExpense = (expenseId) => unwrapResponse(apiClient.delete(`/expenses/${expenseId}`));

export { createExpense, deleteExpense, getExpenses, updateExpense };
