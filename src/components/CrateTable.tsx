import { useState } from "react";
import type { Track } from "@/lib/track";

interface CrateTableProps {
  tracks: Track[];
  onEdit: (track: Track) => void;
  onDelete: (track: Track) => void;
}

type SortColumn = "title" | "key" | "bpm" | "energy";

const columns: { name: SortColumn; label: string }[] = [
  { name: "title", label: "Song" },
  { name: "key", label: "Key" },
  { name: "bpm", label: "BPM" },
  { name: "energy", label: "Energy" },
];

// Sorts text by letter and keys and numbers by value, so 2A comes before 10A
function compareTracks(
  firstTrack: Track,
  secondTrack: Track,
  sortColumn: SortColumn,
): number {
  const firstValue = String(firstTrack[sortColumn] ?? "");
  const secondValue = String(secondTrack[sortColumn] ?? "");

  return firstValue.localeCompare(secondValue, undefined, { numeric: true });
}

export default function CrateTable({
  tracks,
  onEdit,
  onDelete,
}: CrateTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortColumn, setSortColumn] = useState<SortColumn>("bpm");
  const [isDescending, setIsDescending] = useState(false);

  const lowerCaseSearchTerm = searchTerm.toLowerCase();
  const visibleTracks = tracks
    .filter(({ title, artist }) =>
      `${title} ${artist}`.toLowerCase().includes(lowerCaseSearchTerm),
    )
    .sort((firstTrack, secondTrack) => {
      const order = compareTracks(firstTrack, secondTrack, sortColumn);

      return isDescending ? -order : order;
    });

  const handleSort = (column: SortColumn) => {
    setIsDescending(column === sortColumn && !isDescending);
    setSortColumn(column);
  };

  const getSortDirection = (column: SortColumn) => {
    if (column !== sortColumn) {
      return "none";
    }

    return isDescending ? "descending" : "ascending";
  };

  return (
    <div className="flex flex-col gap-2">
      <input
        type="search"
        aria-label="Search songs or artists"
        placeholder="Search songs or artists"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        className="rounded border border-line bg-app px-2 py-1.5 text-sm"
      />
      <table className="w-full table-fixed text-left text-xs">
        <thead className="text-faint">
          <tr>
            {columns.map(({ name, label }) => (
              <th
                key={name}
                aria-sort={getSortDirection(name)}
                className={name === "title" ? "" : "w-15"}
              >
                <button
                  type="button"
                  onClick={() => handleSort(name)}
                  className="py-1 font-medium hover:text-ink"
                >
                  {label}
                  {name === sortColumn && (isDescending ? " ↓" : " ↑")}
                </button>
              </th>
            ))}
            <th className="w-20">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {visibleTracks.map((track) => (
            <tr key={track.id} className="border-t border-elevated">
              <td className="truncate py-1.5 pr-2">
                <span className="block truncate text-sm">{track.title}</span>
                <span className="block truncate text-faint">
                  {track.artist}
                </span>
              </td>
              <td className="font-mono">{track.key ?? "—"}</td>
              <td className="font-mono">{track.bpm}</td>
              <td className="font-mono">
                {track.energy ?? (
                  <span className="whitespace-nowrap font-sans text-stretch">
                    Not rated
                  </span>
                )}
              </td>
              <td className="text-right">
                <button
                  type="button"
                  aria-label={`Edit ${track.title}`}
                  onClick={() => onEdit(track)}
                  className="p-1 text-blue-400 hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${track.title}`}
                  onClick={() => onDelete(track)}
                  className="p-1 text-faint hover:text-clash"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!visibleTracks.length && (
        <p className="py-4 text-center text-sm text-faint">
          No songs match that search.
        </p>
      )}
    </div>
  );
}
