import { describe, expect, test } from "vitest";
import {
  getArtists,
  getBpmMatch,
  getKeyMatch,
  getSuggestions,
  scoreTrack,
} from "./scoring";
import type { Track } from "./track";

function makeTrack(details: Partial<Track>): Track {
  return {
    id: details.title ?? "track",
    title: "Track",
    artist: "Artist",
    genre: "House",
    key: "8A",
    bpm: 128,
    energy: 7,
    energyReason: "",
    ...details,
  };
}

const faded = makeTrack({ title: "FADED", artist: "HAYLA & Nelly Furtado" });

describe("key", () => {
  test("scores the same key highest", () => {
    expect(getKeyMatch("8A", "8A").strength).toBe(1);
  });

  test("scores one step and the major/minor swap well", () => {
    expect(getKeyMatch("8A", "9A").strength).toBeGreaterThan(0.8);
    expect(getKeyMatch("8A", "8B").strength).toBeGreaterThan(0.8);
  });

  test("scores a clash near zero", () => {
    expect(getKeyMatch("8A", "2A").strength).toBeLessThan(0.1);
  });

  test("treats 12 and 1 as neighbors", () => {
    expect(getKeyMatch("12A", "1A").strength).toBeGreaterThan(0.8);
  });
});

describe("BPM", () => {
  test("gives full marks within 3 percent", () => {
    expect(getBpmMatch(100, 103).strength).toBe(1);
  });

  test("gives nothing at 8 percent", () => {
    expect(getBpmMatch(100, 108).strength).toBe(0);
  });

  test("mixes 70 into 140", () => {
    expect(getBpmMatch(140, 70).strength).toBe(1);
    expect(getBpmMatch(70, 140).strength).toBe(1);
  });
});

describe("total", () => {
  test("gives a perfect match 100", () => {
    const { total } = scoreTrack({
      track: makeTrack({ title: "Till I Die", artist: "Anyma" }),
      setTracks: [faded],
      targetEnergy: 7,
    });

    expect(total).toBe(100);
  });

  test("scores a track with no key on the other three parts", () => {
    const { total, parts, note } = scoreTrack({
      track: makeTrack({ title: "Till I Die", artist: "Anyma", key: null }),
      setTracks: [faded],
      targetEnergy: 7,
    });

    expect(total).toBe(100);
    expect(parts.map(({ name }) => name)).toEqual(["BPM", "Energy", "Variety"]);
    expect(note).toContain("No key");
  });

  test("gives reasons that match the scores", () => {
    const { total, parts } = scoreTrack({
      track: makeTrack({ artist: "Anyma", key: "2A", energy: 9 }),
      setTracks: [faded],
      targetEnergy: 7,
    });
    const points = parts.reduce((sum, part) => sum + part.points, 0);

    expect(total).toBe(Math.round(points));
    expect(parts[0].reason).toBe("Keys clash, 8A to 2A");
    expect(parts[2].reason).toBe("Energy 9 (Peak), 2 above the curve");
  });

  test("takes points off for an artist inside a combined name", () => {
    expect(getArtists("Taylor Swift x David Guetta")).toEqual([
      "taylor swift",
      "david guetta",
    ]);

    const { parts } = scoreTrack({
      track: makeTrack({ artist: "Nelly Furtado" }),
      setTracks: [faded],
      targetEnergy: 7,
    });

    expect(parts.find(({ name }) => name === "Variety")?.points).toBe(0);
  });
});

describe("suggestions", () => {
  test("leaves out other versions of a song in the set", () => {
    const suggestions = getSuggestions({
      crate: [faded, makeTrack({ title: "Faded (Intro Edit)" })],
      setTracks: [faded],
      targetEnergy: 7,
    });

    expect(suggestions).toHaveLength(0);
  });

  test("picks the opener by energy, then by the middle BPM", () => {
    const crate = [
      makeTrack({ title: "Slow", bpm: 80 }),
      makeTrack({ title: "Middle", bpm: 126 }),
      makeTrack({ title: "Fast", bpm: 158 }),
      makeTrack({ title: "Wrong energy", bpm: 126, energy: 2 }),
    ];
    const [opener] = getSuggestions({ crate, setTracks: [], targetEnergy: 7 });

    expect(opener.track.title).toBe("Middle");
    expect(opener.note).toContain("energy alone");
  });
});
