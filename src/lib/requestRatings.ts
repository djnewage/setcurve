import type { RatingResult } from "./energyRatings";
import { auth } from "./firebaseClient";

// Asks the server to rate the signed-in user's unrated tracks
export async function requestRatings(): Promise<RatingResult> {
  const token = await auth.currentUser?.getIdToken();
  const response = await fetch("/api/rate-energy", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error(`Rating failed with status ${response.status}`);
  }

  return response.json();
}
