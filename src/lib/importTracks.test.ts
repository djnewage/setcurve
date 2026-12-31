import { expect, test } from "vitest";
import { readTracks } from "./importTracks";

const wannit = { title: "Wannit", artist: "BAKEY", key: "8A", bpm: 132 };

test("skips a row with no title and says why", () => {
  const { tracks, skippedRows } = readTracks(
    JSON.stringify([wannit, { artist: "Fallon", bpm: 128 }]),
  );

  expect(tracks).toHaveLength(1);
  expect(skippedRows).toEqual([
    { rowNumber: 2, title: "", reason: "No title" },
  ]);
});

test("skips a row with no BPM and says why", () => {
  const { tracks, skippedRows } = readTracks(
    JSON.stringify([{ title: "Diet Coke", artist: "Fallon", key: "7A" }]),
  );

  expect(tracks).toHaveLength(0);
  expect(skippedRows[0].reason).toBe("No BPM");
});

test("keeps a row with no key", () => {
  const { tracks } = readTracks(
    JSON.stringify([{ title: "Diet Coke", artist: "Fallon", bpm: 128 }]),
  );

  expect(tracks[0].key).toBeNull();
});

test("skips a track that is already in the crate", () => {
  const crate = readTracks(JSON.stringify([wannit])).tracks;
  const { tracks, skippedRows } = readTracks(JSON.stringify([wannit]), crate);

  expect(tracks).toHaveLength(0);
  expect(skippedRows[0].reason).toBe("Already in the crate");
});

test("explains when the file is not valid JSON", () => {
  expect(() => readTracks("not json")).toThrow("That file isn't valid JSON.");
});
