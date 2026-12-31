import { getEnergyLabel } from "./energyLabel";
import type { Track } from "./track";

export interface Weights {
  key: number;
  bpm: number;
  energy: number;
  variety: number;
}

export interface ScorePart {
  name: "Key" | "BPM" | "Energy" | "Variety";
  points: number;
  maximum: number;
  reason: string;
}

export interface Suggestion {
  track: Track;
  // From 0 to 100
  total: number;
  parts: ScorePart[];
  note: string;
}

export interface Match {
  // From 0 for no match to 1 for a perfect one
  strength: number;
  reason: string;
}

interface PartOptions {
  name: ScorePart["name"];
  maximum: number;
  match: Match;
}

interface ScoreOptions {
  track: Track;
  setTracks: Track[];
  targetEnergy: number;
  weights?: Weights;
}

interface SuggestionOptions {
  crate: Track[];
  setTracks: Track[];
  targetEnergy: number;
  weights?: Weights;
}

export const DEFAULT_WEIGHTS: Weights = {
  key: 35,
  bpm: 30,
  energy: 25,
  variety: 10,
};

export const UNRATED_ENERGY = 5;

// A key clash can score 67 at most, so anything lower has a real problem
export const GOOD_TOTAL = 68;

const CAMELOT_HOURS = 12;
const NEIGHBOR_STRENGTH = 0.85;
const CLASH_STRENGTH = 0.05;
const FULL_MARKS_BPM_GAP = 3;
const ZERO_MARKS_BPM_GAP = 8;
const ENERGY_RANGE = 5;
const RECENT_TRACK_COUNT = 3;

// Compares two Camelot keys, such as 8A and 9A
export function getKeyMatch(currentKey: string, nextKey: string): Match {
  if (currentKey === nextKey) {
    return { strength: 1, reason: `Same key, ${nextKey}` };
  }

  const currentHour = parseInt(currentKey, 10);
  const nextHour = parseInt(nextKey, 10);
  const hourGap = Math.abs(currentHour - nextHour);
  const isSameLetter = currentKey.at(-1) === nextKey.at(-1);
  // The keys sit on a clock face, so 12 and 1 are neighbors
  const isOneStepAway = hourGap === 1 || hourGap === CAMELOT_HOURS - 1;

  if (isSameLetter && isOneStepAway) {
    return {
      strength: NEIGHBOR_STRENGTH,
      reason: `One key step, ${currentKey} to ${nextKey}`,
    };
  }

  if (!isSameLetter && hourGap === 0) {
    return {
      strength: NEIGHBOR_STRENGTH,
      reason: `Major/minor swap, ${currentKey} to ${nextKey}`,
    };
  }

  return {
    strength: CLASH_STRENGTH,
    reason: `Keys clash, ${currentKey} to ${nextKey}`,
  };
}

// Compares two tempos, counting half time and double time as the same beat
export function getBpmMatch(currentBpm: number, nextBpm: number): Match {
  const tempos = [
    { bpm: nextBpm, label: "" },
    { bpm: nextBpm * 2, label: " in double time" },
    { bpm: nextBpm / 2, label: " in half time" },
  ];
  const changes = tempos.map(({ bpm, label }) => ({
    percent: ((bpm - currentBpm) / currentBpm) * 100,
    label,
  }));
  const [closest] = changes.sort(
    (firstChange, secondChange) =>
      Math.abs(firstChange.percent) - Math.abs(secondChange.percent),
  );
  const gap = Math.abs(closest.percent);
  const range = ZERO_MARKS_BPM_GAP - FULL_MARKS_BPM_GAP;
  const strength = Math.min(1, Math.max(0, (ZERO_MARKS_BPM_GAP - gap) / range));

  if (gap < 0.05) {
    return { strength, reason: `Same BPM${closest.label}` };
  }

  const direction = closest.percent > 0 ? "faster" : "slower";

  return {
    strength,
    reason: `${gap.toFixed(1)}% ${direction}${closest.label}`,
  };
}

// Compares a track's energy with the curve at that point in the set
export function getEnergyMatch(
  energy: number | null,
  targetEnergy: number,
): Match {
  const trackEnergy = energy ?? UNRATED_ENERGY;
  const gap = trackEnergy - targetEnergy;
  const strength = Math.max(0, 1 - Math.abs(gap) / ENERGY_RANGE);
  const label = energy === null ? "not rated yet" : getEnergyLabel(energy);
  const energyText = `Energy ${trackEnergy} (${label})`;

  if (gap === 0) {
    return { strength, reason: `${energyText}, on the curve` };
  }

  const direction = gap > 0 ? "above" : "below";

  return {
    strength,
    reason: `${energyText}, ${Math.abs(gap)} ${direction} the curve`,
  };
}

// Splits "Taylor Swift x David Guetta" into both artists
export function getArtists(artist: string): string[] {
  return artist
    .toLowerCase()
    .split(/,|&| x | feat\.? | ft\.? /)
    .map((name) => name.trim())
    .filter((name) => name.length > 0);
}

function getVarietyMatch(track: Track, setTracks: Track[]): Match {
  const recentTracks = setTracks.slice(-RECENT_TRACK_COUNT);
  const recentArtists = recentTracks.flatMap(({ artist }) =>
    getArtists(artist),
  );
  const isRepeat = getArtists(track.artist).some((name) =>
    recentArtists.includes(name),
  );

  if (isRepeat) {
    return { strength: 0, reason: "Artist played in the last 3 tracks" };
  }

  return { strength: 1, reason: "Artist not played recently" };
}

// Removes bracketed text, so every version of a song gets the same name
export function getSongName(title: string): string {
  const songName = title
    .replace(/\([^)]*\)|\[[^\]]*\]/g, "")
    .trim()
    .toLowerCase();

  return songName || title.trim().toLowerCase();
}

function getPart({ name, maximum, match }: PartOptions): ScorePart {
  const { strength, reason } = match;

  return { name, points: strength * maximum, maximum, reason };
}

// Adds up the parts and scales them to 100, so a missing part doesn't count
function getTotal(parts: ScorePart[]): number {
  const points = parts.reduce((sum, part) => sum + part.points, 0);
  const maximum = parts.reduce((sum, part) => sum + part.maximum, 0);

  return maximum ? Math.round((points / maximum) * 100) : 0;
}

// Scores one track against the last track in the set
export function scoreTrack({
  track,
  setTracks,
  targetEnergy,
  weights = DEFAULT_WEIGHTS,
}: ScoreOptions): Suggestion {
  const currentTrack = setTracks.at(-1);
  const energyMatch = getEnergyMatch(track.energy, targetEnergy);

  if (!currentTrack) {
    const parts = [
      getPart({ name: "Energy", maximum: 100, match: energyMatch }),
    ];

    return {
      track,
      total: getTotal(parts),
      parts,
      note: "Opening track, scored on energy alone",
    };
  }

  const parts = [
    getPart({
      name: "BPM",
      maximum: weights.bpm,
      match: getBpmMatch(currentTrack.bpm, track.bpm),
    }),
    getPart({ name: "Energy", maximum: weights.energy, match: energyMatch }),
    getPart({
      name: "Variety",
      maximum: weights.variety,
      match: getVarietyMatch(track, setTracks),
    }),
  ];

  if (!currentTrack.key || !track.key) {
    return {
      track,
      total: getTotal(parts),
      parts,
      note: "No key to compare, scored on the other three",
    };
  }

  const keyMatch = getKeyMatch(currentTrack.key, track.key);
  const allParts = [
    getPart({ name: "Key", maximum: weights.key, match: keyMatch }),
    ...parts,
  ];

  return { track, total: getTotal(allParts), parts: allParts, note: "" };
}

function getMiddleBpm(crate: Track[]): number {
  const tempos = crate.map(({ bpm }) => bpm);
  tempos.sort((firstBpm, secondBpm) => firstBpm - secondBpm);

  return tempos[Math.floor(tempos.length / 2)] ?? 0;
}

// Ranks every track that isn't in the set yet, best first
export function getSuggestions({
  crate,
  setTracks,
  targetEnergy,
  weights = DEFAULT_WEIGHTS,
}: SuggestionOptions): Suggestion[] {
  const playedSongs = setTracks.map(({ title }) => getSongName(title));
  const middleBpm = getMiddleBpm(crate);
  const suggestions = crate
    .filter(({ title }) => !playedSongs.includes(getSongName(title)))
    .map((track) => scoreTrack({ track, setTracks, targetEnergy, weights }));

  // Ties go to the track nearest the middle BPM, which leaves the most options
  return suggestions.sort(
    (firstSuggestion, secondSuggestion) =>
      secondSuggestion.total - firstSuggestion.total ||
      Math.abs(firstSuggestion.track.bpm - middleBpm) -
        Math.abs(secondSuggestion.track.bpm - middleBpm),
  );
}
