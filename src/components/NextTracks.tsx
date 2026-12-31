import { getEnergyLabel } from "@/lib/energyLabel";
import { getSuggestions, GOOD_TOTAL } from "@/lib/scoring";
import type { Track } from "@/lib/track";
import { useSetStore } from "@/stores/setStore";
import SuggestionCard from "./SuggestionCard";

interface NextTracksProps {
  crate: Track[];
  setTracks: Track[];
  targetEnergy: number;
}

const SUGGESTION_COUNT = 3;

export default function NextTracks({
  crate,
  setTracks,
  targetEnergy,
}: NextTracksProps) {
  const skippedIds = useSetStore((state) => state.skippedIds);
  const addToSet = useSetStore((state) => state.addToSet);
  const skipTrack = useSetStore((state) => state.skipTrack);
  const clearSkipped = useSetStore((state) => state.clearSkipped);

  const suggestions = getSuggestions({ crate, setTracks, targetEnergy });
  const topSuggestions = suggestions
    .filter(({ track }) => !skippedIds.includes(track.id))
    .slice(0, SUGGESTION_COUNT);
  const hasGoodMatch = topSuggestions.some(({ total }) => total >= GOOD_TOTAL);
  const currentTitle = setTracks.at(-1)?.title;

  return (
    <section className="flex flex-col gap-2">
      <header className="flex flex-wrap items-center gap-2">
        <h2 className="font-medium">
          {currentTitle ? "What to play next" : "Pick an opening track"}
        </h2>
        <p className="min-w-0 flex-1 truncate text-xs text-faint">
          {currentTitle && `After ${currentTitle}, `}aiming for energy{" "}
          {targetEnergy} ({getEnergyLabel(targetEnergy)})
        </p>
        {skippedIds.length > 0 && (
          <button
            type="button"
            onClick={clearSkipped}
            className="text-xs text-accent hover:underline"
          >
            Bring back {skippedIds.length} skipped
          </button>
        )}
      </header>

      {!topSuggestions.length && (
        <p className="text-sm text-faint">
          There are no tracks left to suggest. Add more to your crate, or bring
          back the ones you skipped.
        </p>
      )}
      {topSuggestions.length > 0 && !hasGoodMatch && (
        <p className="text-sm text-stretch">
          Nothing in your crate mixes well here. These are the closest.
        </p>
      )}

      <ol className="flex flex-col gap-2">
        {topSuggestions.map((suggestion, index) => (
          <SuggestionCard
            key={suggestion.track.id}
            suggestion={suggestion}
            isTopPick={index === 0}
            onAdd={addToSet}
            onSkip={skipTrack}
          />
        ))}
      </ol>
    </section>
  );
}
