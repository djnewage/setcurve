import { Fragment, useState } from "react";
import { getEnergyLabel } from "@/lib/energyLabel";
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

// Compares numbers inside text by value, so 2A comes before 10A
function compareText(firstText: string, secondText: string): number {
  return firstText.localeCompare(secondText, undefined, { numeric: true });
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
      const order = compareText(
        String(firstTrack[sortColumn] ?? ""),
        String(secondTrack[sortColumn] ?? ""),
      );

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
            <Fragment key={track.id}>
              <tr className="border-t border-elevated">
                <td className="truncate py-1.5 pr-2">
                  <span className="block truncate text-sm">{track.title}</span>
                  <span className="block truncate text-faint">
                    {track.artist}
                  </span>
                </td>
                <td className="font-mono">{track.key ?? "—"}</td>
                <td className="font-mono">{track.bpm}</td>
                <td>
                  {track.energy === null ? (
                    <span className="whitespace-nowrap text-stretch">
                      Not rated
                    </span>
                  ) : (
                    <>
                      <span className="font-mono">
                        {track.energyReason && "~"}
                        {track.energy}
                      </span>
                      <span className="block text-faint">
                        {getEnergyLabel(track.energy)}
                      </span>
                    </>
                  )}
                </td>
                <td className="text-right">
                  <button
                    type="button"
                    aria-label={`Edit ${track.title}`}
                    onClick={() => onEdit(track)}
                    className="p-1 text-accent hover:underline"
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
              {track.energyReason && (
                <tr>
                  <td colSpan={5} className="pb-1.5 text-soft">
                    {track.energyReason}
                  </td>
                </tr>
              )}
            </Fragment>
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
