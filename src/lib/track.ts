export interface NewTrack {
  title: string;
  artist: string;
  genre: string;
  // Camelot key such as "8A", or null when it's unknown
  key: string | null;
  bpm: number;
  // From 1 to 10, or null until it's rated
  energy: number | null;
  // Why Claude chose the score, or empty when a person set it
  energyReason: string;
}

export interface Track extends NewTrack {
  id: string;
}

const CAMELOT_KEY = /^(1[0-2]|[1-9])[AB]$/;

// Returns a tidy Camelot key, or null when it isn't one
export function readKey(value: unknown): string | null {
  const key = String(value ?? "")
    .trim()
    .toUpperCase();

  return CAMELOT_KEY.test(key) ? key : null;
}

// Returns a whole number from 1 to 10, or null when it isn't one
export function readEnergy(value: unknown): number | null {
  const isEnergy =
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 10;

  return isEnergy ? value : null;
}
