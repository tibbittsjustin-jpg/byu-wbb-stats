import { ZONE_BY_ID } from "./constants";
import type { ShotContext, ShotContextBucket, ShotEvent } from "./types";

function bucketsFromShots(shots: ShotEvent[], keyFn: (s: ShotEvent) => string, labels: Record<string, string>): ShotContextBucket[] {
  const map = new Map<string, ShotContextBucket>();
  for (const [key, label] of Object.entries(labels)) {
    map.set(key, { key, label, fgm: 0, fga: 0, threePm: 0, threePa: 0 });
  }
  for (const shot of shots) {
    const key = keyFn(shot);
    const bucket = map.get(key);
    if (!bucket) continue;
    bucket.fga += 1;
    if (shot.made) bucket.fgm += 1;
    const three = ZONE_BY_ID[shot.zone]?.three;
    if (three) {
      bucket.threePa += 1;
      if (shot.made) bucket.threePm += 1;
    }
  }
  return [...map.values()];
}

export function buildShotContext(shots: ShotEvent[]): ShotContext {
  const typeLabels: Record<string, string> = {};
  for (const shot of shots) typeLabels[shot.shotType] = shot.shotType.replaceAll("_", " ");
  const twoMakes = shots.filter((s) => s.made && !ZONE_BY_ID[s.zone]?.three);
  const threeMakes = shots.filter((s) => s.made && ZONE_BY_ID[s.zone]?.three);
  const dribblesCharted = shots.every((s) => s.dribbles != null);
  const touchCharted = shots.every((s) => s.touchTimeSec != null);
  const clockCharted = shots.every((s) => s.shotClock != null);
  return {
    shotTypes: bucketsFromShots(shots, (s) => s.shotType, typeLabels),
    assisted: {
      twoPmAssisted: twoMakes.filter((s) => s.assisted).length,
      twoPm: twoMakes.length,
      threePmAssisted: threeMakes.filter((s) => s.assisted).length,
      threePm: threeMakes.length,
      assistedFgm: shots.filter((s) => s.made && s.assisted).length,
      assistedFga: shots.filter((s) => s.assisted).length,
      unassistedFgm: shots.filter((s) => s.made && !s.assisted).length,
      unassistedFga: shots.filter((s) => !s.assisted).length,
    },
    dribbles: dribblesCharted
      ? bucketsFromShots(
          shots,
          (s) => ((s.dribbles ?? 0) >= 7 ? "7+" : (s.dribbles ?? 0) >= 3 ? "3-6" : String(s.dribbles)),
          { "0": "0 dribbles", "1": "1 dribble", "2": "2 dribbles", "3-6": "3-6 dribbles", "7+": "7+ dribbles" },
        )
      : [],
    touchTime: touchCharted
      ? bucketsFromShots(
          shots,
          (s) => ((s.touchTimeSec ?? 0) < 2 ? "<2s" : (s.touchTimeSec ?? 0) <= 6 ? "2-6s" : "6+s"),
          { "<2s": "<2 sec", "2-6s": "2-6 sec", "6+s": "6+ sec" },
        )
      : [],
    defenderDistance: null,
    shotClock: clockCharted
      ? bucketsFromShots(
          shots,
          (s) =>
            (s.shotClock ?? 0) >= 22 ? "24-22" : (s.shotClock ?? 0) >= 18 ? "22-18" : (s.shotClock ?? 0) >= 15 ? "18-15" : (s.shotClock ?? 0) >= 7 ? "15-7" : (s.shotClock ?? 0) >= 4 ? "7-4" : "4-0",
          { "24-22": "24-22s", "22-18": "22-18s", "18-15": "18-15s", "15-7": "15-7s", "7-4": "7-4s", "4-0": "4-0s" },
        )
      : [],
  };
}
