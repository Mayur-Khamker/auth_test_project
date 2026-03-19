import axios from "axios";

import { clearStoredAuth, getStoredAuth, storeAuth } from "./authStorage";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

let unauthorizedHandler = null;
let refreshRequest = null;

const normalizeApiError = (error) => {
  if (error?.isNormalizedApiError) {
    return error;
  }

  const normalizedError = new Error(
    error.response?.data?.message || error.message || "Something went wrong. Please try again.",
  );

  normalizedError.isNormalizedApiError = true;
  normalizedError.status = error.response?.status || error.status || 0;
  normalizedError.code = error.response?.data?.code || error.code || "UNKNOWN_ERROR";
  normalizedError.details = error.response?.data?.errors || [];
  normalizedError.response = error.response;

  return normalizedError;
};

const shouldAttemptRefresh = (request) => {
  if (!request || request._retry) {
    return false;
  }

  const url = String(request.url || "");
  return ![
    "/auth/login",
    "/auth/logout",
    "/auth/refresh",
    "/auth/register",
  ].some((path) => url.includes(path));
};

const handleUnauthorized = (error) => {
  if (typeof unauthorizedHandler === "function") {
    unauthorizedHandler(error);
  }
};

const authClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const auth = getStoredAuth();

  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }

  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    if (typeof config.headers?.delete === "function") {
      config.headers.delete("Content-Type");
    } else if (config.headers) {
      delete config.headers["Content-Type"];
    }
  }

  return config;
});

const refreshAccessSession = async () => {
  if (!refreshRequest) {
    refreshRequest = authClient
      .post("/auth/refresh")
      .then((response) => {
        const authData = response.data.data || response.data;
        return storeAuth(authData);
      })
      .finally(() => {
        refreshRequest = null;
      });
  }

  return refreshRequest;
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const normalizedError = normalizeApiError(error);
    const originalRequest = error.config;

    if (normalizedError.status === 401 && shouldAttemptRefresh(originalRequest)) {
      originalRequest._retry = true;

      try {
        const refreshedSession = await refreshAccessSession();
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${refreshedSession.token}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        const finalError = normalizeApiError(refreshError);
        clearStoredAuth();
        handleUnauthorized(finalError);
        return Promise.reject(finalError);
      }
    }

    if (normalizedError.status === 401) {
      clearStoredAuth();
      handleUnauthorized(normalizedError);
    }

    return Promise.reject(normalizedError);
  },
);

const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

export { authClient, normalizeApiError, refreshAccessSession, setUnauthorizedHandler };
export default apiClient;
