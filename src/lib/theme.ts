const THEME_KEY = "setcurve-theme";

// Runs before the page is drawn, so the wrong theme never flashes.
// Browsers that block storage keep the dark theme.
export const THEME_SCRIPT = `try {
  if (localStorage.getItem("${THEME_KEY}") === "light") {
    document.documentElement.dataset.theme = "light";
  }
} catch {}`;

// Switches between the light and dark themes and remembers the choice
export function switchTheme(): void {
  const { dataset } = document.documentElement;
  const theme = dataset.theme === "light" ? "dark" : "light";
  dataset.theme = theme;

  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // The theme still changes, but only until the page is reloaded
  }
}
