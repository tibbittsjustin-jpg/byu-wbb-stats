import { PLAY_TYPE_DEFS, ROSTER, SCHEDULE, SHOT_ZONES } from "./constants";
import { generateSampleGame } from "./sample/generate";

export function getSchemaDocument() {
  const template = generateSampleGame(SCHEDULE[0]!);
  template.source = "wbball-video-chart";
  template.notes = "Replace every sample value with WBball video-charted numbers. Keep broadcast-only fields null.";
  return {
    schemaVersion: "1.0.0",
    title: "BYU WBB 2026-27 WBball video chart import",
    description:
      "One JSON file per charted game. Import via POST /api/games/import. Broadcast-only tracking fields must be null when they cannot be measured from single-camera video.",
    roster: ROSTER,
    schedule: SCHEDULE.map((g) => ({ id: g.id, date: g.date, opponent: g.opponent, hasFullGameVideo: g.hasFullGameVideo })),
    shotZones: SHOT_ZONES,
    playTypes: PLAY_TYPE_DEFS,
    broadcastNullFields: [
      "players[].rebounding.avgDistanceFt",
      "players[].conditioning.distanceMiles",
      "players[].conditioning.distanceFeet",
      "players[].conditioning.avgSpeedMph",
      "players[].conditioning.maxSpeedMph",
      "players[].conditioning.sprintCount",
      "shots[].defenderDistanceFt",
      "shotContext.defenderDistance",
    ],
    requiredTopLevel: [
      "schemaVersion",
      "gameId",
      "date",
      "opponent",
      "location",
      "byuScore",
      "oppScore",
      "team",
      "players",
      "shots",
      "playTypes",
      "shotContext",
      "lineups",
      "onOff",
      "pairwise",
      "timeouts",
    ],
    template,
  };
}
