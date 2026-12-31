import { expect, test } from "vitest";
import { getMix } from "./mixes";
import type { Track } from "./track";

const faded: Track = {
  id: "faded",
  title: "FADED",
  artist: "HAYLA",
  genre: "House",
  key: "8A",
  bpm: 128,
  energy: 6,
  energyReason: "",
};

test("calls a close key and BPM a good mix", () => {
  expect(getMix(faded, { ...faded, key: "7A", bpm: 129 }).level).toBe("good");
});

test("calls a bigger BPM change or a missing key a stretch", () => {
  expect(getMix(faded, { ...faded, bpm: 134 }).level).toBe("stretch");
  expect(getMix(faded, { ...faded, key: null }).level).toBe("stretch");
});

test("says whether the key or the BPM clashes", () => {
  const keyClash = getMix(faded, { ...faded, key: "2A" });
  const bpmClash = getMix(faded, { ...faded, bpm: 100 });

  expect(keyClash).toEqual({
    level: "clash",
    reason: "Keys clash, 8A to 2A",
  });
  expect(bpmClash.level).toBe("clash");
  expect(bpmClash.reason).toContain("BPM jumps");
});
