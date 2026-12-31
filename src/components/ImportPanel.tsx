import { useState, type ChangeEvent } from "react";
import { readTracks, type ImportResult } from "@/lib/importTracks";
import { reportError } from "@/lib/reportError";
import { useCrateStore } from "@/stores/crateStore";

interface ImportPanelProps {
  onClose: () => void;
}

const STARTER_CRATE_URL = "/starter-crate.json";

export default function ImportPanel({ onClose }: ImportPanelProps) {
  const crate = useCrateStore((state) => state.tracks);
  const addTracks = useCrateStore((state) => state.addTracks);
  const [preview, setPreview] = useState<ImportResult | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const showPreview = (fileText: string) => {
    setErrorMessage("");
    setPreview(null);

    try {
      setPreview(readTracks(fileText, crate));
    } catch (error) {
      setErrorMessage((error as Error).message);
    }
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      showPreview(await file.text());
    }
  };

  const handleStarterCrate = async () => {
    try {
      const response = await fetch(STARTER_CRATE_URL);

      if (!response.ok) {
        throw new Error(`Starter crate failed with status ${response.status}`);
      }

      showPreview(await response.text());
    } catch (error) {
      reportError("load the starter crate", error);
      setErrorMessage("The starter crate didn't load. Please try again.");
    }
  };

  const handleSave = async () => {
    if (!preview) {
      return;
    }

    setErrorMessage("");
    setIsSaving(true);

    try {
      await addTracks(preview.tracks);
      onClose();
    } catch {
      // The store has already reported the error
      setErrorMessage("Those tracks didn't save. Please try again.");
      setIsSaving(false);
    }
  };

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-3 text-sm">
      <h3 className="font-medium">Import tracks</h3>
      <button
        type="button"
        onClick={handleStarterCrate}
        className="rounded bg-elevated px-3 py-2 text-left hover:bg-line"
      >
        Use the starter crate
        <span className="block text-xs text-faint">
          46 tracks from a real Serato library
        </span>
      </button>
      <label className="text-soft">
        Or choose a JSON file
        <input
          type="file"
          accept=".json,application/json"
          onChange={handleFile}
          className="mt-1 block w-full text-xs text-faint file:mr-3 file:rounded file:border-0 file:bg-elevated file:px-3 file:py-1.5 file:text-ink"
        />
      </label>

      {preview && (
        <div className="flex flex-col gap-2">
          <p>
            {preview.tracks.length} ready to save, {preview.skippedRows.length}{" "}
            skipped
          </p>
          <ul className="max-h-48 overflow-y-auto rounded border border-elevated text-xs">
            {preview.skippedRows.map(({ rowNumber, title, reason }) => (
              <li
                key={`skipped-${rowNumber}`}
                className="px-2 py-1 text-stretch"
              >
                Row {rowNumber} {title && `(${title}) `}skipped: {reason}
              </li>
            ))}
            {preview.tracks.map(({ title, artist, key, bpm }) => (
              <li
                key={`${title}-${artist}`}
                className="flex gap-2 border-t border-elevated px-2 py-1"
              >
                <span className="min-w-0 flex-1 truncate">
                  {title} <span className="text-faint">{artist}</span>
                </span>
                <span className="font-mono">
                  {key ?? "No key"} · {bpm}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p role="alert" className="text-clash empty:hidden">
        {errorMessage}
      </p>
      <div className="flex gap-2">
        {preview && preview.tracks.length > 0 && (
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSave}
            className="rounded bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-500 disabled:opacity-60"
          >
            Save to crate
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="rounded bg-elevated px-3 py-1.5 hover:bg-line"
        >
          Close
        </button>
      </div>
    </section>
  );
}
