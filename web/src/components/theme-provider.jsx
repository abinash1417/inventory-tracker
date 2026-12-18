import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";

// "light", "dark" or "system" (follow the OS). Saved so the choice survives a reload.
const STORAGE_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";
const ThemeContext = createContext(null);

// Subscribes to the OS light/dark setting; React re-renders when it changes
function subscribe(onChange) {
  const media = matchMedia(DARK_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem(STORAGE_KEY) || "system");
  const systemDark = useSyncExternalStore(subscribe, () => matchMedia(DARK_QUERY).matches);
  const resolvedTheme = theme === "system" ? (systemDark ? "dark" : "light") : theme;

  // Save the choice and put the "dark" class on <html>; index.css keys every colour off it
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, theme);
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
  }, [theme, resolvedTheme]);

  return <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>{children}</ThemeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  return useContext(ThemeContext);
}
