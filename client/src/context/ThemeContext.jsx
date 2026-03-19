import { createContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext(null);

const THEME_STORAGE_KEY = "auth_system_theme";
const isBrowser = typeof window !== "undefined";

const applyDocumentTheme = (theme) => {
  if (typeof document === "undefined") {
    return;
  }

  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
};

const getStoredTheme = () => {
  if (!isBrowser) {
    return null;
  }

  const value = window.localStorage.getItem(THEME_STORAGE_KEY);
  return value === "dark" || value === "light" ? value : null;
};

const getInitialTheme = () => {
  const storedTheme = getStoredTheme();

  if (storedTheme) {
    applyDocumentTheme(storedTheme);
    return storedTheme;
  }

  const preferredTheme =
    isBrowser && window.matchMedia?.("(prefers-color-scheme: dark)")?.matches
      ? "dark"
      : "light";

  applyDocumentTheme(preferredTheme);
  return preferredTheme;
};

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    applyDocumentTheme(theme);

    if (isBrowser) {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }, [theme]);

  const value = useMemo(
    () => ({
      isDarkMode: theme === "dark",
      setTheme,
      theme,
      toggleTheme: () => setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark")),
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export { ThemeContext, ThemeProvider };
