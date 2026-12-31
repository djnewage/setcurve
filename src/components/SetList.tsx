import { getEnergyNote } from "@/lib/energyLabel";
import { getMix } from "@/lib/mixes";
import type { Track } from "@/lib/track";
import MixBadge from "./MixBadge";

interface SetListProps {
  tracks: Track[];
  curve: number[];
  onSwap: (firstId: string, secondId: string) => void;
  onRemove: (trackId: string) => void;
}

const moveButtonStyle =
  "rounded px-1.5 py-0.5 text-faint hover:bg-elevated hover:text-ink disabled:invisible";

export default function SetList({
  tracks,
  curve,
  onSwap,
  onRemove,
}: SetListProps) {
  if (!tracks.length) {
    return (
      <p className="text-sm text-faint">
        Your set is empty. Add an opening track below.
      </p>
    );
  }

  return (
    <ol className="rounded-lg border border-elevated px-3 text-sm">
      {tracks.map((track, index) => {
        const { id, title, artist, key, bpm, energy } = track;
        const energyNote = getEnergyNote(energy, curve[index]);
        const previousTrack = tracks[index - 1];
        const nextTrack = tracks[index + 1];

        return (
          <li key={id} className="border-elevated py-1.5 not-first:border-t">
            {previousTrack && <MixBadge mix={getMix(previousTrack, track)} />}
            <div className="flex items-center gap-3">
              <span className="w-5 font-mono text-xs text-faint">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate">
                {title} <span className="text-xs text-faint">{artist}</span>
              </span>
              <span className="font-mono text-xs">{key ?? "—"}</span>
              <span className="w-9 text-right font-mono text-xs">{bpm}</span>
              <span>
                <button
                  type="button"
                  aria-label={`Move ${title} up`}
                  disabled={!previousTrack}
                  onClick={() => onSwap(previousTrack.id, id)}
                  className={moveButtonStyle}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Move ${title} down`}
                  disabled={!nextTrack}
                  onClick={() => onSwap(id, nextTrack.id)}
                  className={moveButtonStyle}
                >
                  ↓
                </button>
              </span>
              <button
                type="button"
                aria-label={`Remove ${title} from the set`}
                onClick={() => onRemove(id)}
                className="text-xs text-faint hover:text-clash"
              >
                Remove
              </button>
            </div>
            {energyNote && (
              <p className="pl-8 text-xs text-stretch">{energyNote}</p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
