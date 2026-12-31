import { getBpmMatch, getKeyMatch } from "./scoring";
import type { Track } from "./track";

export interface Mix {
  level: "good" | "stretch" | "clash";
  // What to listen for, such as the keys clashing
  reason: string;
}

const GOOD_KEY_STRENGTH = 0.8;

// Checks how well one track mixes into the next
export function getMix(currentTrack: Track, nextTrack: Track): Mix {
  const bpmMatch = getBpmMatch(currentTrack.bpm, nextTrack.bpm);
  const keyMatch =
    currentTrack.key && nextTrack.key
      ? getKeyMatch(currentTrack.key, nextTrack.key)
      : null;
  const keyReason = keyMatch?.reason ?? "No key to compare";

  const hasKeyClash =
    keyMatch !== null && keyMatch.strength < GOOD_KEY_STRENGTH;
  const hasBpmClash = bpmMatch.strength === 0;

  if (hasKeyClash && hasBpmClash) {
    return {
      level: "clash",
      reason: `${keyReason}. BPM jumps, ${bpmMatch.reason}`,
    };
  }

  if (hasKeyClash) {
    return { level: "clash", reason: keyReason };
  }

  if (hasBpmClash) {
    return { level: "clash", reason: `BPM jumps, ${bpmMatch.reason}` };
  }

  const reason = `${keyReason}. ${bpmMatch.reason}`;

  if (!keyMatch || bpmMatch.strength < 1) {
    return { level: "stretch", reason };
  }

  return { level: "good", reason };
}
