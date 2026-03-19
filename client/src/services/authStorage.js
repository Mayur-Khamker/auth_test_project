import { getTokenExpiry } from "../utils/auth";

const STORAGE_KEY = "auth_system_session";

const isBrowser = typeof window !== "undefined";

const getStoredAuth = () => {
  if (!isBrowser) {
    return null;
  }

  const rawAuth = window.localStorage.getItem(STORAGE_KEY);

  if (!rawAuth) {
    return null;
  }

  try {
    return JSON.parse(rawAuth);
  } catch (_error) {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

const storeAuth = (authData) => {
  if (!isBrowser) {
    return authData;
  }

  const normalizedAuth = {
    token: authData.token,
    expiresAt: authData.expiresAt || getTokenExpiry(authData.token),
    user: authData.user || null,
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedAuth));
  return normalizedAuth;
};

const clearStoredAuth = () => {
  if (isBrowser) {
    window.localStorage.removeItem(STORAGE_KEY);
  }
};

export { clearStoredAuth, getStoredAuth, storeAuth };

