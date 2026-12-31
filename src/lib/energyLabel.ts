// Says what an energy score from 1 to 10 means on a dance floor
export function getEnergyLabel(energy: number): string {
  if (energy <= 3) {
    return "Warm-up";
  }

  if (energy <= 6) {
    return "Groove";
  }

  if (energy <= 8) {
    return "Busy";
  }

  return "Peak";
}

const NOTICEABLE_GAP = 2;

// Says when a song is well off its bar on the curve, or returns an empty string
export function getEnergyNote(
  energy: number | null,
  targetEnergy: number,
): string {
  if (energy === null || Math.abs(energy - targetEnergy) < NOTICEABLE_GAP) {
    return "";
  }

  return `Energy ${energy} (${getEnergyLabel(energy)}), you wanted ${targetEnergy} (${getEnergyLabel(targetEnergy)})`;
}
