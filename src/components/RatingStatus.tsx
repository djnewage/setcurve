import { UNRATED_ENERGY } from "@/lib/scoring";
import { useCrateStore } from "@/stores/crateStore";

export default function RatingStatus() {
  const tracks = useCrateStore((state) => state.tracks);
  const ratingStatus = useCrateStore((state) => state.ratingStatus);
  const rateEnergy = useCrateStore((state) => state.rateEnergy);

  const unratedCount = tracks.filter(({ energy }) => energy === null).length;
  const hasEstimates = tracks.some(({ energyReason }) => energyReason);
  const hasFailed = ratingStatus === "failed";

  if (ratingStatus === "rating") {
    return (
      <p role="status" className="text-xs text-soft">
        Claude is estimating energy, with {unratedCount} to go. You can keep
        working.
      </p>
    );
  }

  if (!unratedCount) {
    return hasEstimates ? (
      <p className="text-xs text-faint">
        Scores marked ~ are Claude&apos;s estimates from the song details, not
        the audio. Edit a song to change its score.
      </p>
    ) : null;
  }

  if (ratingStatus === "limitReached") {
    return (
      <p role="status" className="text-xs text-stretch">
        This account has used all its ratings. {unratedCount} not rated, so they
        count as {UNRATED_ENERGY} until you score them by hand.
      </p>
    );
  }

  return (
    <p role="status" className="text-xs text-stretch">
      {hasFailed && "Rating didn't finish. "}
      {unratedCount} not rated, so they count as {UNRATED_ENERGY} for now.{" "}
      <button
        type="button"
        onClick={rateEnergy}
        className="text-blue-400 underline"
      >
        {hasFailed ? "Retry" : "Rate with Claude"}
      </button>
    </p>
  );
}
