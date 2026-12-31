import { FieldValue } from "firebase-admin/firestore";
import { askClaude } from "./askClaude";
import {
  rateTracks,
  type EnergyRating,
  type RatingResult,
} from "./energyRatings";
import { getAdminDatabase } from "./firebaseAdmin";
import type { NewTrack, Track } from "./track";

const RATING_LIMIT = 200;
const TRACKS_PER_CALL = 100;

function getUsageReference(userId: string) {
  return getAdminDatabase().collection("usage").doc(userId);
}

function getTracksCollection(userId: string) {
  return getAdminDatabase().collection(`users/${userId}/tracks`);
}

// Counts the tracks before the call, so two calls at once can't pass the limit
async function reserveTracks(
  userId: string,
): Promise<{ tracks: Track[]; isLimitReached: boolean }> {
  const usageReference = getUsageReference(userId);
  const unratedTracks = getTracksCollection(userId)
    .where("energy", "==", null)
    .limit(TRACKS_PER_CALL);

  return getAdminDatabase().runTransaction(async (transaction) => {
    const usage = await transaction.get(usageReference);
    const snapshot = await transaction.get(unratedTracks);
    const ratedCount: number = usage.data()?.ratedCount ?? 0;
    const tracks = snapshot.docs
      .slice(0, Math.max(0, RATING_LIMIT - ratedCount))
      .map((trackDocument) => ({
        ...(trackDocument.data() as NewTrack),
        id: trackDocument.id,
      }));

    transaction.set(usageReference, { ratedCount: ratedCount + tracks.length });

    return { tracks, isLimitReached: tracks.length < snapshot.size };
  });
}

// Skips tracks that were deleted or scored by hand while Claude was working
async function saveRatings(
  userId: string,
  ratings: EnergyRating[],
): Promise<EnergyRating[]> {
  if (!ratings.length) {
    return [];
  }

  const tracksCollection = getTracksCollection(userId);
  const references = ratings.map(({ trackId }) =>
    tracksCollection.doc(trackId),
  );

  return getAdminDatabase().runTransaction(async (transaction) => {
    const trackDocuments = await transaction.getAll(...references);
    const savedRatings = ratings.filter(
      (_, index) => trackDocuments[index].data()?.energy === null,
    );

    savedRatings.forEach(({ trackId, energy, reason }) => {
      transaction.update(tracksCollection.doc(trackId), {
        energy,
        energyReason: reason,
      });
    });

    return savedRatings;
  });
}

// Rates the user's unrated tracks with one Claude call and saves the scores
export async function rateCrate(userId: string): Promise<RatingResult> {
  const { tracks, isLimitReached } = await reserveTracks(userId);

  if (!tracks.length) {
    return { ratings: [], isLimitReached };
  }

  try {
    const ratings = await rateTracks(tracks, askClaude);

    return { ratings: await saveRatings(userId, ratings), isLimitReached };
  } catch (error) {
    // A failed call doesn't count toward the limit, so Retry still works
    await getUsageReference(userId).update({
      ratedCount: FieldValue.increment(-tracks.length),
    });
    throw error;
  }
}
