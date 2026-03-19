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

const getNotes = (params = {}) => unwrapResponse(apiClient.get(`/notes${buildQueryString(params)}`));

const buildNoteFormData = (payload = {}) => {
  const formData = new FormData();

  formData.append("title", payload.title || "");
  formData.append("content", payload.content || "");
  formData.append("tags", Array.isArray(payload.tags) ? payload.tags.join(",") : payload.tags || "");

  (payload.attachments || []).forEach((file) => {
    formData.append("attachments", file);
  });

  return formData;
};

const createNote = (payload) => unwrapResponse(apiClient.post("/notes", buildNoteFormData(payload)));
const updateNote = (noteId, payload) =>
  unwrapResponse(apiClient.put(`/notes/${noteId}`, buildNoteFormData(payload)));
const deleteNote = (noteId) => unwrapResponse(apiClient.delete(`/notes/${noteId}`));

export { createNote, deleteNote, getNotes, updateNote };
