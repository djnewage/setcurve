interface AppHeaderProps {
  email: string;
  onSignOut: () => void;
}

export default function AppHeader({ email, onSignOut }: AppHeaderProps) {
  return (
    <header className="flex items-center gap-4 border-b border-elevated bg-surface px-4 py-3">
      <h1 className="flex-1 text-xl font-semibold">
        Set<span className="text-blue-400">curve</span>
      </h1>
      <span className="truncate text-sm text-faint">{email}</span>
      <button
        type="button"
        onClick={onSignOut}
        className="rounded bg-elevated px-3 py-1.5 text-sm hover:bg-line"
      >
        Sign out
      </button>
    </header>
  );
}
