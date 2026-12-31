import { useState } from "react";
import type { NewTrack, Track } from "@/lib/track";
import { useCrateStore } from "@/stores/crateStore";
import CrateTable from "./CrateTable";
import ImportPanel from "./ImportPanel";
import RatingStatus from "./RatingStatus";
import TrackForm from "./TrackForm";

type OpenForm = "none" | "import" | "add" | "edit";

export default function CratePanel() {
  const tracks = useCrateStore((state) => state.tracks);
  const addTracks = useCrateStore((state) => state.addTracks);
  const editTrack = useCrateStore((state) => state.editTrack);
  const removeTrack = useCrateStore((state) => state.removeTrack);
  const [openForm, setOpenForm] = useState<OpenForm>("none");
  const [editedTrack, setEditedTrack] = useState<Track | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const isImportOpen =
    openForm === "import" || (openForm === "none" && !tracks.length);

  const showForm = (form: OpenForm, track: Track | null = null) => {
    setOpenForm(form);
    setEditedTrack(track);
    setErrorMessage("");
  };

  const handleSave = async (track: NewTrack) => {
    if (editedTrack) {
      await editTrack({ ...track, id: editedTrack.id });
    } else {
      await addTracks([track]);
    }
  };

  const handleDelete = async (track: Track) => {
    setErrorMessage("");

    try {
      await removeTrack(track.id);
    } catch {
      // The store has already reported the error
      setErrorMessage(`${track.title} wasn't deleted. Please try again.`);
    }
  };

  return (
    <section className="flex flex-col gap-3">
      <header className="flex items-center gap-2">
        <h2 className="flex-1 font-medium">
          Crate <span className="font-mono text-faint">{tracks.length}</span>
        </h2>
        <button
          type="button"
          onClick={() => showForm("add")}
          className="rounded bg-elevated px-3 py-1.5 text-sm hover:bg-line"
        >
          Add
        </button>
        <button
          type="button"
          onClick={() => showForm("import")}
          className="rounded bg-elevated px-3 py-1.5 text-sm hover:bg-line"
        >
          Import
        </button>
      </header>
      <p role="alert" className="text-sm text-clash empty:hidden">
        {errorMessage}
      </p>

      {isImportOpen && <ImportPanel onClose={() => showForm("none")} />}
      {(openForm === "add" || openForm === "edit") && (
        <TrackForm
          key={editedTrack?.id ?? "new"}
          track={editedTrack}
          onSave={handleSave}
          onClose={() => showForm("none")}
        />
      )}

      <RatingStatus />
      {tracks.length ? (
        <CrateTable
          tracks={tracks}
          onEdit={(track) => showForm("edit", track)}
          onDelete={handleDelete}
        />
      ) : (
        <p className="text-sm text-faint">
          Your crate is empty. Use the starter crate, or import your own tracks,
          to start building a set.
        </p>
      )}
    </section>
  );
}
