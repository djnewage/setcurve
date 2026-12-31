import { expect, test } from "vitest";
import { getEnergyLabel, getEnergyNote } from "./energyLabel";

test("names each energy level from warm-up to peak", () => {
  const labels = [1, 3, 4, 6, 7, 8, 9, 10].map(getEnergyLabel);

  expect(labels).toEqual([
    "Warm-up",
    "Warm-up",
    "Groove",
    "Groove",
    "Busy",
    "Busy",
    "Peak",
    "Peak",
  ]);
});

test("says when a song is well off its bar", () => {
  expect(getEnergyNote(3, 7)).toBe("Energy 3 (Warm-up), you wanted 7 (Busy)");
});

test("says nothing when a song is close to its bar or not rated", () => {
  expect(getEnergyNote(6, 7)).toBe("");
  expect(getEnergyNote(null, 7)).toBe("");
});
