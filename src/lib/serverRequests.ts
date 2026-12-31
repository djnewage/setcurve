import type { RatingResult } from "./energyRatings";
import { auth } from "./firebaseClient";
import type { SavedSet } from "./setDatabase";

// Calls one of the app's own routes as the signed-in user
async function postToServer(path: string, body?: unknown): Promise<unknown> {
  const token = await auth.currentUser?.getIdToken();
  const response = await fetch(path, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`${path} failed with status ${response.status}`);
  }

  return response.json();
}

// Asks the server to rate the user's unrated tracks
export async function requestRatings(): Promise<RatingResult> {
  return (await postToServer("/api/rate-energy")) as RatingResult;
}

// Asks the server for tracks to fill the empty slots, and returns their IDs
export async function requestFill(savedSet: SavedSet): Promise<string[]> {
  const result = await postToServer("/api/fill-set", savedSet);

  return (result as { addedIds: string[] }).addedIds;
}
