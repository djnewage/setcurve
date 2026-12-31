import type { Suggestion } from "@/lib/scoring";

interface SuggestionCardProps {
  suggestion: Suggestion;
  isTopPick: boolean;
  onAdd: (trackId: string) => void;
  onSkip: (trackId: string) => void;
}

export default function SuggestionCard({
  suggestion,
  isTopPick,
  onAdd,
  onSkip,
}: SuggestionCardProps) {
  const { track, total, parts, note } = suggestion;

  return (
    <li
      className={`rounded-lg border bg-surface p-3 ${isTopPick ? "border-blue-600" : "border-elevated"}`}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-medium">{track.title}</h3>
          <p className="truncate text-xs text-faint">{track.artist}</p>
        </div>
        <p className="font-mono text-xs text-faint">
          {track.key ?? "No key"} · {track.bpm}
        </p>
        <p
          aria-label={`Score ${total} out of 100`}
          className="font-mono text-xl font-medium"
        >
          {total}
        </p>
      </div>
      <dl className="my-2 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
        {parts.map(({ name, points, maximum, reason }) => (
          <div key={name} className="flex gap-2">
            <dt className="w-24 shrink-0 whitespace-nowrap font-mono text-faint">
              {name} {Math.round(points)}/{maximum}
            </dt>
            <dd className="text-soft">{reason}</dd>
          </div>
        ))}
      </dl>
      {track.energyReason && (
        <p className="mb-2 text-xs text-soft">
          <span className="text-faint">Claude&apos;s take:</span>{" "}
          {track.energyReason}
        </p>
      )}
      {note && <p className="mb-2 text-xs text-stretch">{note}</p>}
      <div className="flex gap-2 text-sm">
        <button
          type="button"
          aria-label={`Add ${track.title} to the set`}
          onClick={() => onAdd(track.id)}
          className="rounded bg-blue-600 px-3 py-1 font-medium text-white hover:bg-blue-500"
        >
          Add to set
        </button>
        <button
          type="button"
          aria-label={`Skip ${track.title}`}
          onClick={() => onSkip(track.id)}
          className="rounded bg-elevated px-3 py-1 hover:bg-line"
        >
          Skip
        </button>
      </div>
    </li>
  );
}
