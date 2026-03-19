import { createContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { setUnauthorizedHandler } from "../services/apiClient";
import { clearStoredAuth, getStoredAuth, storeAuth } from "../services/authStorage";
import {
  getProfile as getProfileRequest,
  login as loginRequest,
  logoutSession as logoutSessionRequest,
  refreshSession as refreshSessionRequest,
  register as registerRequest,
} from "../services/authService";
import { isTokenExpired } from "../utils/auth";

const AuthContext = createContext(null);

const getInitialSession = () => getStoredAuth();

function AuthProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(getInitialSession);
  const [isBootstrapping, setIsBootstrapping] = useState(Boolean(getInitialSession()?.token));
  const [notice, setNotice] = useState(null);

  const persistSession = (authPayload) => {
    const normalizedSession = storeAuth(authPayload);
    setSession(normalizedSession);
    return normalizedSession;
  };

  const dismissNotice = () => {
    setNotice(null);
  };

  const syncUser = (nextUser) => {
    setSession((currentSession) => {
      if (!currentSession) {
        return currentSession;
      }

      const nextSession = {
        ...currentSession,
        user: nextUser,
      };

      storeAuth(nextSession);
      return nextSession;
    });
  };

  const clearSession = ({ message, type = "info", redirectTo, navigationState, silent = false } = {}) => {
    clearStoredAuth();
    setSession(null);
    setIsBootstrapping(false);

    if (!silent && message) {
      setNotice({ type, message });
    }

    if (redirectTo) {
      navigate(redirectTo, { replace: true, state: navigationState });
    }
  };

  const refreshProfile = async (existingSession = getStoredAuth()) => {
    if (!existingSession?.token) {
      return null;
    }

    const response = await getProfileRequest();
    const user = response.data?.user || response.user;

    return persistSession({
      ...existingSession,
      user,
    });
  };

  const login = async (credentials) => {
    const response = await loginRequest(credentials);
    const authData = response.data || response;
    persistSession(authData);
    setNotice({
      type: "success",
      message: response.message || "Login successful",
    });
    return response;
  };

  const register = async (payload) => {
    const response = await registerRequest(payload);
    const authData = response.data || response;
    persistSession(authData);
    setNotice({
      type: "success",
      message: response.message || "Registration successful",
    });
    return response;
  };

  const logout = ({
    message = "You have been logged out successfully.",
    type = "success",
    redirectTo = "/login",
    navigationState,
    silent = false,
  } = {}) => {
    return logoutSessionRequest()
      .catch(() => null)
      .finally(() => {
        clearSession({
          message,
          type,
          redirectTo,
          navigationState,
          silent,
        });
      });
  };

  useEffect(() => {
    setUnauthorizedHandler((error) => {
      clearSession({
        message: error.message || "Your session has expired. Please sign in again.",
        type: "error",
        redirectTo: "/login",
        navigationState: { from: location },
      });
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [location, navigate]);

  useEffect(() => {
    const storedSession = getStoredAuth();

    if (!storedSession?.token) {
      setIsBootstrapping(false);
      return;
    }

    const bootstrapSession = async () => {
      try {
        let activeSession = storedSession;

        if (isTokenExpired(storedSession.token)) {
          activeSession = await refreshSessionRequest();
          setSession(activeSession);
        } else {
          setSession(storedSession);
        }

        await refreshProfile(activeSession);
      } catch (error) {
        clearSession({
          message: error.message || "Your session has expired. Please sign in again.",
          type: "error",
          redirectTo: "/login",
          navigationState: { from: location },
          silent: location.pathname === "/login",
        });
      } finally {
        setIsBootstrapping(false);
      }
    };

    bootstrapSession();
  }, []);

  const value = {
    dismissNotice,
    isAuthenticated: Boolean(session?.token),
    isBootstrapping,
    login,
    logout,
    notice,
    refreshProfile,
    register,
    setNotice,
    syncUser,
    token: session?.token || null,
    user: session?.user || null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthContext, AuthProvider };
