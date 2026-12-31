import { create } from "zustand";
import {
  createTracks,
  deleteTrack,
  getTracks,
  updateTrack,
} from "@/lib/crateDatabase";
import type { EnergyRating } from "@/lib/energyRatings";
import { reportError } from "@/lib/reportError";
import { requestRatings } from "@/lib/serverRequests";
import type { NewTrack, Track } from "@/lib/track";

type RatingStatus = "idle" | "rating" | "failed" | "limitReached";

interface CrateState {
  userId: string;
  tracks: Track[];
  isLoading: boolean;
  hasLoadFailed: boolean;
  ratingStatus: RatingStatus;
  loadCrate: (userId: string) => Promise<void>;
  addTracks: (newTracks: NewTrack[]) => Promise<void>;
  editTrack: (editedTrack: Track) => Promise<void>;
  removeTrack: (trackId: string) => Promise<void>;
  rateEnergy: () => Promise<void>;
}

function isUnrated({ energy }: Track): boolean {
  return energy === null;
}

// Keeps any score that was set by hand while Claude was working
function addRatings(tracks: Track[], ratings: EnergyRating[]): Track[] {
  return tracks.map((track) => {
    const rating = ratings.find(({ trackId }) => trackId === track.id);

    if (!rating || !isUnrated(track)) {
      return track;
    }

    return { ...track, energy: rating.energy, energyReason: rating.reason };
  });
}

export const useCrateStore = create<CrateState>()((set, get) => ({
  userId: "",
  tracks: [],
  isLoading: true,
  hasLoadFailed: false,
  ratingStatus: "idle",

  // Clears the last user's crate first, so it never shows to someone else
  loadCrate: async (userId) => {
    set({
      userId,
      tracks: [],
      isLoading: true,
      hasLoadFailed: false,
      ratingStatus: "idle",
    });

    try {
      const tracks = await getTracks(userId);

      if (get().userId === userId) {
        set({ tracks, isLoading: false });
      }
    } catch (error) {
      reportError("load the crate", error);
      set({ isLoading: false, hasLoadFailed: true });
    }
  },

  // Each change is saved first and shown second, so the screen matches the data
  addTracks: async (newTracks) => {
    try {
      const addedTracks = await createTracks(get().userId, newTracks);
      set(({ tracks }) => ({ tracks: [...tracks, ...addedTracks] }));
    } catch (error) {
      reportError("save tracks", error);
      throw error;
    }

    // Runs on its own, so saving never waits for Claude
    get().rateEnergy();
  },

  editTrack: async (editedTrack) => {
    try {
      await updateTrack(get().userId, editedTrack);
      set(({ tracks }) => ({
        tracks: tracks.map((track) =>
          track.id === editedTrack.id ? editedTrack : track,
        ),
      }));
    } catch (error) {
      reportError("update a track", error);
      throw error;
    }
  },

  removeTrack: async (trackId) => {
    try {
      await deleteTrack(get().userId, trackId);
      set(({ tracks }) => ({
        tracks: tracks.filter((track) => track.id !== trackId),
      }));
    } catch (error) {
      reportError("delete a track", error);
      throw error;
    }
  },

  // Rates in batches until every track has a score or the limit is reached
  rateEnergy: async () => {
    const { userId, tracks, ratingStatus } = get();

    if (ratingStatus === "rating" || !tracks.some(isUnrated)) {
      return;
    }

    set({ ratingStatus: "rating" });

    try {
      const { ratings, isLimitReached } = await requestRatings();

      // Someone else may have signed in while Claude was working
      if (get().userId !== userId) {
        return;
      }

      set((state) => ({ tracks: addRatings(state.tracks, ratings) }));

      if (isLimitReached) {
        set({ ratingStatus: "limitReached" });
      } else if (ratings.length) {
        set({ ratingStatus: "idle" });
        await get().rateEnergy();
      } else {
        set({ ratingStatus: "failed" });
      }
    } catch (error) {
      reportError("rate energy", error);

      if (get().userId === userId) {
        set({ ratingStatus: "failed" });
      }
    }
  },
}));
