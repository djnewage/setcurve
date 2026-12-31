import { readEnergy, readKey, type NewTrack } from "./track";

export interface SkippedRow {
  rowNumber: number;
  title: string;
  reason: string;
}

export interface ImportResult {
  tracks: NewTrack[];
  skippedRows: SkippedRow[];
}

type Row = Record<string, unknown>;

const MAXIMUM_ROWS = 400;

function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// Two tracks are the same when their title and artist match
function getTrackName({ title, artist }: NewTrack): string {
  return `${title}|${artist}`.toLowerCase();
}

function getRows(fileText: string): unknown[] {
  let rows: unknown;

  try {
    rows = JSON.parse(fileText);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }

  if (!Array.isArray(rows)) {
    throw new Error("The file needs to hold a list of tracks.");
  }

  if (rows.length > MAXIMUM_ROWS) {
    throw new Error(`Import up to ${MAXIMUM_ROWS} tracks at a time.`);
  }

  return rows;
}

// Reads a crate file, keeping good rows and saying why others were skipped
export function readTracks(
  fileText: string,
  crate: NewTrack[] = [],
): ImportResult {
  const trackNames = new Set(crate.map(getTrackName));
  const tracks: NewTrack[] = [];
  const skippedRows: SkippedRow[] = [];

  getRows(fileText).forEach((value, index) => {
    const row = (value ?? {}) as Row;
    const track: NewTrack = {
      title: readText(row.title),
      artist: readText(row.artist),
      genre: readText(row.genre),
      key: readKey(row.key),
      bpm: Number(row.bpm),
      energy: readEnergy(row.energy),
      energyReason: "",
    };
    const skipRow = (reason: string) => {
      skippedRows.push({ rowNumber: index + 1, title: track.title, reason });
    };

    if (!track.title) {
      skipRow("No title");
    } else if (!Number.isFinite(track.bpm) || track.bpm <= 0) {
      skipRow("No BPM");
    } else if (trackNames.has(getTrackName(track))) {
      skipRow("Already in the crate");
    } else {
      trackNames.add(getTrackName(track));
      tracks.push(track);
    }
  });

  return { tracks, skippedRows };
}
