import { switchTheme } from "@/lib/theme";

export default function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={switchTheme}
      className="whitespace-nowrap rounded bg-elevated px-3 py-1.5 text-sm hover:bg-line"
    >
      {/* CSS shows the right label, so it's correct before React starts */}
      <span className="light:hidden">Light mode</span>
      <span className="hidden light:inline">Dark mode</span>
    </button>
  );
}
