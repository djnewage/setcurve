import { useState } from "react";
import type { NewTrack, Track } from "@/lib/track";
import CrateTable from "./CrateTable";
import ImportPanel from "./ImportPanel";
import TrackForm from "./TrackForm";

interface CratePanelProps {
  tracks: Track[];
  onAdd: (tracks: NewTrack[]) => Promise<void>;
  onUpdate: (track: Track) => Promise<void>;
  onDelete: (track: Track) => void;
}

export default function CratePanel({
  tracks,
  onAdd,
  onUpdate,
  onDelete,
}: CratePanelProps) {
  const [isImporting, setIsImporting] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [editedTrack, setEditedTrack] = useState<Track | null>(null);

  const closeForms = () => {
    setIsImporting(false);
    setIsAdding(false);
    setEditedTrack(null);
  };

  const handleImport = () => {
    closeForms();
    setIsImporting(true);
  };

  const handleAdd = () => {
    closeForms();
    setIsAdding(true);
  };

  const handleEdit = (track: Track) => {
    closeForms();
    setEditedTrack(track);
  };

  const handleSave = async (track: NewTrack) => {
    if (editedTrack) {
      await onUpdate({ ...track, id: editedTrack.id });
    } else {
      await onAdd([track]);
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
          onClick={handleAdd}
          className="rounded bg-elevated px-3 py-1.5 text-sm hover:bg-line"
        >
          Add
        </button>
        <button
          type="button"
          onClick={handleImport}
          className="rounded bg-elevated px-3 py-1.5 text-sm hover:bg-line"
        >
          Import
        </button>
      </header>

      {(isImporting || (!tracks.length && !isAdding)) && (
        <ImportPanel crate={tracks} onSave={onAdd} onClose={closeForms} />
      )}
      {(isAdding || editedTrack) && (
        <TrackForm
          key={editedTrack?.id ?? "new"}
          track={editedTrack}
          onSave={handleSave}
          onClose={closeForms}
        />
      )}

      {tracks.length ? (
        <CrateTable tracks={tracks} onEdit={handleEdit} onDelete={onDelete} />
      ) : (
        <p className="text-sm text-faint">
          Your crate is empty. Use the starter crate, or import your own tracks,
          to start building a set.
        </p>
      )}
    </section>
  );
}
