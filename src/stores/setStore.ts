import { create } from "zustand";
import { reportError } from "@/lib/reportError";
import { requestFill } from "@/lib/serverRequests";
import { getSet, saveSet } from "@/lib/setDatabase";

type SaveStatus = "saved" | "saving" | "failed";
type FillStatus = "idle" | "filling" | "failed" | "ranOut";

interface SetState {
  userId: string;
  trackIds: string[];
  curve: number[];
  skippedIds: string[];
  // The tracks that Remove all took out, kept until the next change
  removedIds: string[];
  isLoading: boolean;
  hasLoadFailed: boolean;
  saveStatus: SaveStatus;
  fillStatus: FillStatus;
  loadSet: (userId: string) => Promise<void>;
  saveNow: () => Promise<void>;
  addToSet: (trackId: string) => void;
  removeFromSet: (trackId: string) => void;
  swapTracks: (firstId: string, secondId: string) => void;
  removeAll: () => void;
  undoRemoveAll: () => void;
  skipTrack: (trackId: string) => void;
  clearSkipped: () => void;
  setEnergy: (slot: number, energy: number) => void;
  addSlot: () => void;
  removeSlot: () => void;
  fillRest: () => Promise<void>;
}

const DEFAULT_CURVE = [4, 5, 6, 6, 7, 8, 9, 9, 7, 5];
const SAVE_DELAY = 500;
export const MAXIMUM_SLOTS = 30;

let saveTimer: ReturnType<typeof setTimeout> | undefined;

export const useSetStore = create<SetState>()((set, get) => {
  // Waits for a pause in the changes, so dragging a bar saves only once
  const changeSet = (changes: Partial<SetState>) => {
    set({
      fillStatus: "idle",
      removedIds: [],
      ...changes,
      saveStatus: "saving",
    });
    clearTimeout(saveTimer);
    saveTimer = setTimeout(get().saveNow, SAVE_DELAY);
  };

  return {
    userId: "",
    trackIds: [],
    curve: DEFAULT_CURVE,
    skippedIds: [],
    removedIds: [],
    isLoading: true,
    hasLoadFailed: false,
    saveStatus: "saved",
    fillStatus: "idle",

    loadSet: async (userId) => {
      clearTimeout(saveTimer);
      set({
        userId,
        trackIds: [],
        curve: DEFAULT_CURVE,
        skippedIds: [],
        removedIds: [],
        isLoading: true,
        hasLoadFailed: false,
        saveStatus: "saved",
        fillStatus: "idle",
      });

      try {
        const savedSet = await getSet(userId);

        if (get().userId === userId) {
          set({ ...savedSet, isLoading: false });
        }
      } catch (error) {
        reportError("load the set", error);
        set({ isLoading: false, hasLoadFailed: true });
      }
    },

    saveNow: async () => {
      const { userId, trackIds, curve } = get();
      set({ saveStatus: "saving" });

      try {
        await saveSet(userId, { trackIds, curve });

        // A newer change is still waiting to be saved if these don't match
        if (get().trackIds === trackIds && get().curve === curve) {
          set({ saveStatus: "saved" });
        }
      } catch (error) {
        reportError("save the set", error);
        set({ saveStatus: "failed" });
      }
    },

    addToSet: (trackId) => {
      changeSet({ trackIds: [...get().trackIds, trackId], skippedIds: [] });
    },

    removeFromSet: (trackId) => {
      changeSet({
        trackIds: get().trackIds.filter((id) => id !== trackId),
        skippedIds: [],
      });
    },

    swapTracks: (firstId, secondId) => {
      const { trackIds } = get();
      const firstIndex = trackIds.indexOf(firstId);
      const secondIndex = trackIds.indexOf(secondId);

      changeSet({
        trackIds: trackIds
          .with(firstIndex, secondId)
          .with(secondIndex, firstId),
        skippedIds: [],
      });
    },

    // Keeps the curve, so the night can be filled again in the same shape
    removeAll: () => {
      changeSet({ trackIds: [], skippedIds: [], removedIds: get().trackIds });
    },

    undoRemoveAll: () => {
      changeSet({ trackIds: get().removedIds, skippedIds: [] });
    },

    // Skips last until the next track is added, so they aren't saved
    skipTrack: (trackId) => {
      set({ skippedIds: [...get().skippedIds, trackId] });
    },

    clearSkipped: () => set({ skippedIds: [] }),

    setEnergy: (slot, energy) => {
      changeSet({ curve: get().curve.with(slot, energy) });
    },

    addSlot: () => {
      const { curve } = get();

      if (curve.length < MAXIMUM_SLOTS) {
        changeSet({ curve: [...curve, curve.at(-1) ?? 5] });
      }
    },

    removeSlot: () => {
      const { curve, trackIds } = get();

      if (curve.length > Math.max(1, trackIds.length)) {
        changeSet({ curve: curve.slice(0, -1) });
      }
    },

    fillRest: async () => {
      const { trackIds, curve } = get();
      // True once the set changes or someone else signs in
      const hasChanged = () =>
        get().trackIds !== trackIds || get().curve !== curve;

      set({ fillStatus: "filling" });

      try {
        const addedIds = await requestFill({ trackIds, curve });

        if (hasChanged()) {
          return;
        }

        const newTrackIds = [...trackIds, ...addedIds];
        const hasRunOut = newTrackIds.length < curve.length;

        changeSet({
          trackIds: newTrackIds,
          skippedIds: [],
          fillStatus: hasRunOut ? "ranOut" : "idle",
        });
      } catch (error) {
        reportError("fill the set", error);

        if (!hasChanged()) {
          set({ fillStatus: "failed" });
        }
      }
    },
  };
});
