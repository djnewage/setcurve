import { useCallback, useEffect, useState } from "react";
import {
  addTracks,
  deleteTrack,
  getTracks,
  updateTrack,
} from "@/lib/crateStore";
import { reportError } from "@/lib/reportError";
import type { NewTrack, Track } from "@/lib/track";
import CratePanel from "./CratePanel";

interface PlannerProps {
  userId: string;
}

export default function Planner({ userId }: PlannerProps) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadFailed, setHasLoadFailed] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const loadCrate = useCallback(async () => {
    try {
      setTracks(await getTracks(userId));
      setHasLoadFailed(false);
    } catch (error) {
      reportError("load the crate", error);
      setHasLoadFailed(true);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  const handleRetry = () => {
    setIsLoading(true);
    loadCrate();
  };

  const handleAdd = async (newTracks: NewTrack[]) => {
    try {
      const addedTracks = await addTracks(userId, newTracks);
      setTracks((currentTracks) => [...currentTracks, ...addedTracks]);
    } catch (error) {
      reportError("save tracks", error);
      throw error;
    }
  };

  const handleUpdate = async (updatedTrack: Track) => {
    try {
      await updateTrack(userId, updatedTrack);
      setTracks((currentTracks) =>
        currentTracks.map((track) =>
          track.id === updatedTrack.id ? updatedTrack : track,
        ),
      );
    } catch (error) {
      reportError("update a track", error);
      throw error;
    }
  };

  const handleDelete = async (deletedTrack: Track) => {
    setErrorMessage("");

    try {
      await deleteTrack(userId, deletedTrack.id);
      setTracks((currentTracks) =>
        currentTracks.filter(({ id }) => id !== deletedTrack.id),
      );
    } catch (error) {
      reportError("delete a track", error);
      setErrorMessage(`${deletedTrack.title} wasn't deleted. Try again.`);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCrate();
  }, [loadCrate]);

  if (isLoading) {
    return <p className="p-6 text-faint">Loading your crate…</p>;
  }

  if (hasLoadFailed) {
    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <p>Your crate didn&apos;t load.</p>
        <button
          type="button"
          onClick={handleRetry}
          className="rounded bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-500"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <main className="grid gap-6 p-4 lg:grid-cols-[27rem_minmax(0,1fr)]">
      <div>
        <p role="alert" className="mb-3 text-sm text-clash empty:hidden">
          {errorMessage}
        </p>
        <CratePanel
          tracks={tracks}
          onAdd={handleAdd}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      </div>
    </main>
  );
}
