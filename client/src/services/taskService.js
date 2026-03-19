import apiClient from "./apiClient";

const unwrapResponse = async (request) => {
  const response = await request;
  return response.data;
};

const buildTaskQueryParams = (params = {}) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    if (typeof value === "boolean") {
      searchParams.set(key, String(value));
      return;
    }

    searchParams.set(key, String(value));
  });

  return searchParams.toString();
};

const getTasks = (params = {}) => {
  const queryString = buildTaskQueryParams(params);
  const url = queryString ? `/tasks?${queryString}` : "/tasks";

  return unwrapResponse(apiClient.get(url));
};

const buildTaskFormData = (payload = {}) => {
  const formData = new FormData();

  formData.append("title", payload.title || "");
  formData.append("description", payload.description || "");
  formData.append("status", payload.status || "pending");
  formData.append("priority", payload.priority || "medium");
  formData.append("category", payload.category || "Work");
  formData.append("tags", Array.isArray(payload.tags) ? payload.tags.join(",") : payload.tags || "");
  formData.append("dueDate", payload.dueDate || "");

  (payload.attachments || []).forEach((file) => {
    formData.append("attachments", file);
  });

  return formData;
};

const createTask = (payload) => unwrapResponse(apiClient.post("/tasks", buildTaskFormData(payload)));
const updateTask = (taskId, payload) =>
  unwrapResponse(apiClient.put(`/tasks/${taskId}`, buildTaskFormData(payload)));
const deleteTask = (taskId) => unwrapResponse(apiClient.delete(`/tasks/${taskId}`));
const updateTaskStatus = (taskId, status) =>
  unwrapResponse(apiClient.patch(`/tasks/${taskId}/status`, { status }));

export { createTask, deleteTask, getTasks, updateTask, updateTaskStatus };
