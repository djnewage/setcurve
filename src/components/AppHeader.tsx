import ThemeToggle from "./ThemeToggle";

interface AppHeaderProps {
  email: string;
  onSignOut: () => void;
}

export default function AppHeader({ email, onSignOut }: AppHeaderProps) {
  return (
    <header className="flex items-center gap-4 border-b border-elevated bg-surface px-4 py-3">
      <h1 className="flex-1 text-xl font-semibold">
        Set<span className="text-accent">curve</span>
      </h1>
      <span className="hidden truncate text-sm text-faint sm:inline">
        {email}
      </span>
      <ThemeToggle />
      <button
        type="button"
        onClick={onSignOut}
        className="whitespace-nowrap rounded bg-elevated px-3 py-1.5 text-sm hover:bg-line"
      >
        Sign out
      </button>
    </header>
  );
}
