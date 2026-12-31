import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { database } from "./firebaseClient";
import type { NewTrack, Track } from "./track";

function getTracksCollection(userId: string) {
  return collection(database, "users", userId, "tracks");
}

// Firestore waits for a connection instead of failing, so this fails for it
function checkConnection(): void {
  if (!navigator.onLine) {
    throw new Error("There is no internet connection");
  }
}

// Gets every track in the user's crate
export async function getTracks(userId: string): Promise<Track[]> {
  const snapshot = await getDocs(getTracksCollection(userId));

  return snapshot.docs.map((trackDocument) => ({
    ...(trackDocument.data() as NewTrack),
    id: trackDocument.id,
  }));
}

// Saves new tracks together, so either all of them are saved or none are
export async function createTracks(
  userId: string,
  newTracks: NewTrack[],
): Promise<Track[]> {
  checkConnection();

  const batch = writeBatch(database);
  const tracks = newTracks.map((newTrack) => {
    const trackReference = doc(getTracksCollection(userId));
    batch.set(trackReference, newTrack);

    return { ...newTrack, id: trackReference.id };
  });

  await batch.commit();
  return tracks;
}

export async function updateTrack(userId: string, track: Track): Promise<void> {
  checkConnection();

  const { id, ...changes } = track;

  await updateDoc(doc(getTracksCollection(userId), id), changes);
}

export async function deleteTrack(
  userId: string,
  trackId: string,
): Promise<void> {
  checkConnection();

  await deleteDoc(doc(getTracksCollection(userId), trackId));
}
