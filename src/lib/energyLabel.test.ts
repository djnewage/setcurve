import { expect, test } from "vitest";
import { getEnergyLabel } from "./energyLabel";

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
