import { doc, getDoc, setDoc } from "firebase/firestore";
import { checkConnection } from "./checkConnection";
import { database } from "./firebaseClient";

export interface SavedSet {
  // Track IDs in playing order
  trackIds: string[];
  // Target energy from 1 to 10 for each slot in the set
  curve: number[];
}

function getSetReference(userId: string) {
  return doc(database, "users", userId, "sets", "current");
}

// Gets the user's set, or null when they haven't started one
export async function getSet(userId: string): Promise<SavedSet | null> {
  const snapshot = await getDoc(getSetReference(userId));

  return snapshot.exists() ? (snapshot.data() as SavedSet) : null;
}

export async function saveSet(
  userId: string,
  savedSet: SavedSet,
): Promise<void> {
  checkConnection();

  await setDoc(getSetReference(userId), savedSet);
}
