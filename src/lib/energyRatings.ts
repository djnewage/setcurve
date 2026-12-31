import { readEnergy, type Track } from "./track";

export interface EnergyRating {
  trackId: string;
  energy: number;
  reason: string;
}

export interface RatingResult {
  ratings: EnergyRating[];
  isLimitReached: boolean;
}

// Claude gets each track's place in the list instead of its database ID
export interface ClaudeRating {
  trackNumber: number;
  energy: number;
  reason: string;
}

export type AskClaude = (tracks: Track[]) => Promise<ClaudeRating[]>;

// Rates tracks and drops any score that isn't a whole number from 1 to 10
export async function rateTracks(
  tracks: Track[],
  askClaude: AskClaude,
): Promise<EnergyRating[]> {
  const claudeRatings = await askClaude(tracks);

  return tracks.flatMap(({ id }, index) => {
    const rating = claudeRatings.find(
      ({ trackNumber }) => trackNumber === index + 1,
    );
    const energy = readEnergy(rating?.energy);

    if (!rating || energy === null) {
      return [];
    }

    return [{ trackId: id, energy, reason: rating.reason.trim() }];
  });
}
