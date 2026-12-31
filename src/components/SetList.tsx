import type { Track } from "@/lib/track";

interface SetListProps {
  tracks: Track[];
  onRemove: (trackId: string) => void;
}

export default function SetList({ tracks, onRemove }: SetListProps) {
  if (!tracks.length) {
    return (
      <p className="text-sm text-faint">
        Your set is empty. Add an opening track below.
      </p>
    );
  }

  return (
    <ol className="rounded-lg border border-elevated text-sm">
      {tracks.map(({ id, title, artist, key, bpm }, index) => (
        <li
          key={id}
          className="flex items-center gap-3 border-elevated px-3 py-1.5 not-first:border-t"
        >
          <span className="w-5 font-mono text-xs text-faint">{index + 1}</span>
          <span className="min-w-0 flex-1 truncate">
            {title} <span className="text-xs text-faint">{artist}</span>
          </span>
          <span className="font-mono text-xs">{key ?? "—"}</span>
          <span className="w-9 text-right font-mono text-xs">{bpm}</span>
          <button
            type="button"
            aria-label={`Remove ${title} from the set`}
            onClick={() => onRemove(id)}
            className="text-xs text-faint hover:text-clash"
          >
            Remove
          </button>
        </li>
      ))}
    </ol>
  );
}
