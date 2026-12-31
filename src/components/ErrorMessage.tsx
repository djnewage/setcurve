interface ErrorMessageProps {
  onRetry: () => void;
}

export default function ErrorMessage({ onRetry }: ErrorMessageProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="text-soft">
        Your saved crate and set are safe. Try again, or go back to your crate.
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-500"
        >
          Try again
        </button>
        {/* A full page load clears whatever caused the crash */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="rounded bg-elevated px-4 py-2 hover:bg-line">
          Back to my crate
        </a>
      </div>
    </main>
  );
}
