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
