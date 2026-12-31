import { create } from "zustand";
import {
  createTracks,
  deleteTrack,
  getTracks,
  updateTrack,
} from "@/lib/crateDatabase";
import { reportError } from "@/lib/reportError";
import type { NewTrack, Track } from "@/lib/track";

interface CrateState {
  userId: string;
  tracks: Track[];
  isLoading: boolean;
  hasLoadFailed: boolean;
  loadCrate: (userId: string) => Promise<void>;
  addTracks: (newTracks: NewTrack[]) => Promise<void>;
  editTrack: (editedTrack: Track) => Promise<void>;
  removeTrack: (trackId: string) => Promise<void>;
}

export const useCrateStore = create<CrateState>()((set, get) => ({
  userId: "",
  tracks: [],
  isLoading: true,
  hasLoadFailed: false,

  // Clears the last user's crate first, so it never shows to someone else
  loadCrate: async (userId) => {
    set({ userId, tracks: [], isLoading: true, hasLoadFailed: false });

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
}));
