import { expect, test } from "vitest";
import { rateTracks } from "./energyRatings";
import { scoreTrack } from "./scoring";
import type { Track } from "./track";

const wannit: Track = {
  id: "wannit",
  title: "Wannit",
  artist: "BAKEY",
  genre: "UK Garage",
  key: "8A",
  bpm: 132,
  energy: null,
  energyReason: "",
};
const faded: Track = { ...wannit, id: "faded", title: "FADED" };

test("matches each rating to its track", async () => {
  const ratings = await rateTracks([wannit, faded], async () => [
    { trackNumber: 2, energy: 8, reason: "Big vocal house" },
    { trackNumber: 1, energy: 7, reason: "Bouncy garage" },
  ]);

  expect(ratings).toEqual([
    { trackId: "wannit", energy: 7, reason: "Bouncy garage" },
    { trackId: "faded", energy: 8, reason: "Big vocal house" },
  ]);
});

test("rejects a score outside 1 to 10 and keeps the rest", async () => {
  const ratings = await rateTracks([wannit, faded], async () => [
    { trackNumber: 1, energy: 11, reason: "Too high" },
    { trackNumber: 2, energy: 8, reason: "Big vocal house" },
  ]);

  expect(ratings.map(({ trackId }) => trackId)).toEqual(["faded"]);
});

test("counts a track as 5 and says so when the Claude call fails", async () => {
  const failToAnswer = async () => {
    throw new Error("Claude is not available");
  };

  await expect(rateTracks([wannit], failToAnswer)).rejects.toThrow();

  const { total, parts } = scoreTrack({
    track: wannit,
    setTracks: [],
    targetEnergy: 5,
  });

  expect(total).toBe(100);
  expect(parts[0].reason).toContain("not rated");
});
