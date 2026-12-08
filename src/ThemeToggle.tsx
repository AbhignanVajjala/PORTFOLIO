import { Moon, Sun } from "lucide-react";

function toggleTheme() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = theme;
  document
    .querySelector('meta[name="color-scheme"]')
    ?.setAttribute("content", theme);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "light" ? "#f8fbfe" : "#000000");
  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch {
    // The theme can still change for this visit without persistent storage.
  }
}

export function ThemeToggle() {
  return (
    <button
      className="theme-toggle"
      type="button"
      title="Change color theme"
      onClick={toggleTheme}
    >
      <span className="theme-to-light">
        <Sun size={18} aria-hidden="true" />
        <span className="sr-only">Switch to light theme</span>
      </span>
      <span className="theme-to-dark">
        <Moon size={18} aria-hidden="true" />
        <span className="sr-only">Switch to dark theme</span>
      </span>
    </button>
  );
}
