import { getSuggestions } from "./scoring";
import type { Track } from "./track";

interface FillOptions {
  crate: Track[];
  setTracks: Track[];
  curve: number[];
}

interface PartialSet {
  tracks: Track[];
  total: number;
}

const PARTIAL_SET_COUNT = 5;

// Fills the empty slots after the chosen tracks and returns the added tracks.
// Keeps the best few partial sets at each step, because the best next track
// can lead to a dead end.
export function fillSet({ crate, setTracks, curve }: FillOptions): Track[] {
  const emptySlots = curve.slice(setTracks.length);
  let partialSets: PartialSet[] = [{ tracks: setTracks, total: 0 }];

  for (const targetEnergy of emptySlots) {
    const longerSets = partialSets.flatMap(({ tracks, total }) =>
      getSuggestions({ crate, setTracks: tracks, targetEnergy })
        .slice(0, PARTIAL_SET_COUNT)
        .map((suggestion) => ({
          tracks: [...tracks, suggestion.track],
          total: total + suggestion.total,
        })),
    );

    // The crate has no different songs left
    if (!longerSets.length) {
      break;
    }

    partialSets = longerSets
      .sort((firstSet, secondSet) => secondSet.total - firstSet.total)
      .slice(0, PARTIAL_SET_COUNT);
  }

  return partialSets[0].tracks.slice(setTracks.length);
}
