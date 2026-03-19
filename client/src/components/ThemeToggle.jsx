import useTheme from "../hooks/useTheme";

function ThemeToggle() {
  const { isDarkMode, theme, toggleTheme } = useTheme();
  const nextThemeLabel = isDarkMode ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      aria-label={nextThemeLabel}
      className={`button ghost theme-toggle ${isDarkMode ? "is-dark" : ""}`}
      type="button"
      onClick={toggleTheme}
    >
      <span className="theme-toggle-icon" aria-hidden="true">
        {isDarkMode ? (
          <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M12 3v2.25" />
            <path d="M12 18.75V21" />
            <path d="M4.93 4.93l1.59 1.59" />
            <path d="M17.48 17.48l1.59 1.59" />
            <path d="M3 12h2.25" />
            <path d="M18.75 12H21" />
            <path d="M4.93 19.07l1.59-1.59" />
            <path d="M17.48 6.52l1.59-1.59" />
            <circle cx="12" cy="12" r="4" />
          </svg>
        ) : (
          <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" />
          </svg>
        )}
      </span>
      <span className="theme-toggle-copy">
        <strong>{theme === "dark" ? "Dark mode" : "Light mode"}</strong>
        <small>{nextThemeLabel}</small>
      </span>
    </button>
  );
}

export default ThemeToggle;
