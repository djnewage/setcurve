import { expect, test } from "vitest";
import { fillSet } from "./fillSet";
import type { Track } from "./track";

function makeTrack(title: string, key: string, bpm: number): Track {
  return {
    id: title,
    title,
    artist: `${title} artist`,
    genre: "House",
    key,
    bpm,
    energy: 6,
    energyReason: "",
  };
}

const opener = makeTrack("Opener", "8A", 128);

function getTitles(tracks: Track[]): string[] {
  return tracks.map(({ title }) => title);
}

test("looks past the best next track to avoid a dead end", () => {
  const deadEnd = makeTrack("Dead end", "8A", 124.5);
  const bridge = makeTrack("Bridge", "9A", 132);
  const finish = makeTrack("Finish", "10A", 132);

  const addedTracks = fillSet({
    crate: [opener, deadEnd, bridge, finish],
    setTracks: [opener],
    curve: [6, 6, 6],
  });

  expect(getTitles(addedTracks)).toEqual(["Bridge", "Finish"]);
});

test("never repeats a song, even as a different version", () => {
  const addedTracks = fillSet({
    crate: [
      opener,
      makeTrack("Opener (Intro Edit)", "8A", 128),
      makeTrack("Wannit", "8A", 130),
      makeTrack("Wannit (Remix)", "8A", 130),
    ],
    setTracks: [opener],
    curve: [6, 6, 6, 6],
  });

  expect(addedTracks).toHaveLength(1);
  expect(addedTracks[0].title).toContain("Wannit");
});

test("fills an empty set from the opening track", () => {
  const addedTracks = fillSet({
    crate: [opener, makeTrack("Wannit", "8A", 130)],
    setTracks: [],
    curve: [6, 6],
  });

  expect(addedTracks).toHaveLength(2);
});
