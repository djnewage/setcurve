import { useState, type FormEvent } from "react";
import { readEnergy, readKey, type NewTrack } from "@/lib/track";

interface TrackFormProps {
  track: NewTrack | null;
  onSave: (track: NewTrack) => Promise<void>;
  onClose: () => void;
}

const inputStyle =
  "w-full rounded border border-line bg-app px-2 py-1.5 text-ink";

export default function TrackForm({ track, onSave, onClose }: TrackFormProps) {
  const [title, setTitle] = useState(track?.title ?? "");
  const [artist, setArtist] = useState(track?.artist ?? "");
  const [genre, setGenre] = useState(track?.genre ?? "");
  const [key, setKey] = useState(track?.key ?? "");
  const [bpm, setBpm] = useState(track ? String(track.bpm) : "");
  const [energy, setEnergy] = useState(
    track?.energy ? String(track.energy) : "",
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (!title.trim()) {
      setErrorMessage("Enter a title.");
      return;
    }

    if (key.trim() && !readKey(key)) {
      setErrorMessage("Use a Camelot key from 1A to 12B, or leave it empty.");
      return;
    }

    const newEnergy = readEnergy(Number(energy));
    const isSameEnergy = newEnergy === track?.energy;

    setIsSaving(true);

    try {
      await onSave({
        title: title.trim(),
        artist: artist.trim(),
        genre: genre.trim(),
        key: readKey(key),
        bpm: Number(bpm),
        energy: newEnergy,
        energyReason: isSameEnergy ? track.energyReason : "",
      });
      onClose();
    } catch {
      // The store has already reported the error
      setErrorMessage("That didn't save. What you typed is still here.");
      setHasFailed(true);
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-3 text-sm"
    >
      <h3 className="font-medium">{track ? "Edit track" : "Add a track"}</h3>
      <label>
        Title
        <input
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className={inputStyle}
        />
      </label>
      <label>
        Artist
        <input
          value={artist}
          onChange={(event) => setArtist(event.target.value)}
          className={inputStyle}
        />
      </label>
      <label>
        Genre
        <input
          value={genre}
          onChange={(event) => setGenre(event.target.value)}
          className={inputStyle}
        />
      </label>
      <div className="grid grid-cols-3 gap-3">
        <label>
          Key
          <input
            placeholder="8A"
            value={key}
            onChange={(event) => setKey(event.target.value)}
            className={inputStyle}
          />
        </label>
        <label>
          BPM
          <input
            type="number"
            min="40"
            max="250"
            step="any"
            required
            value={bpm}
            onChange={(event) => setBpm(event.target.value)}
            className={inputStyle}
          />
        </label>
        <label>
          Energy
          <input
            type="number"
            min="1"
            max="10"
            placeholder="1–10"
            value={energy}
            onChange={(event) => setEnergy(event.target.value)}
            className={inputStyle}
          />
        </label>
      </div>
      {track?.energyReason && (
        <p className="text-xs text-faint">
          Claude&apos;s estimate: {track.energyReason}
        </p>
      )}
      <p role="alert" className="text-clash empty:hidden">
        {errorMessage}
      </p>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-500 disabled:opacity-60"
        >
          {hasFailed ? "Retry" : "Save"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded bg-elevated px-3 py-1.5 hover:bg-line"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
