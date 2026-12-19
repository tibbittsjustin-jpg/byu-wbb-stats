import { SCHEDULE_BY_ID } from "./constants";
import type { GameChart } from "./types";

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  chart?: GameChart;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateGameChart(input: unknown): ValidationResult {
  const errors: string[] = [];
  if (!isObject(input)) return { ok: false, errors: ["Payload must be a JSON object."] };

  if (input.schemaVersion !== "1.0.0") errors.push("schemaVersion must be \"1.0.0\".");
  if (typeof input.gameId !== "string" || !input.gameId.trim()) {
    errors.push("gameId is required.");
  } else if (!SCHEDULE_BY_ID[input.gameId] && !/^2026-/.test(input.gameId) && !/^game\d+_/.test(input.gameId)) {
    errors.push("gameId must be a schedule id or a future chart id such as 2026-12-20-opponent.");
  }
  if (typeof input.date !== "string") errors.push("date is required.");
  if (typeof input.opponent !== "string") errors.push("opponent is required.");
  if (typeof input.byuScore !== "number" || typeof input.oppScore !== "number") {
    errors.push("byuScore and oppScore must be numbers.");
  }
  if (!isObject(input.team)) errors.push("team object is required.");
  if (!Array.isArray(input.players) || input.players.length === 0) errors.push("players must be a non-empty array.");
  if (!Array.isArray(input.shots)) errors.push("shots must be an array.");
  if (!Array.isArray(input.playTypes)) errors.push("playTypes must be an array.");
  if (!isObject(input.shotContext)) errors.push("shotContext object is required.");
  if (!Array.isArray(input.lineups)) errors.push("lineups must be an array.");
  if (!Array.isArray(input.onOff)) errors.push("onOff must be an array.");
  if (!Array.isArray(input.pairwise)) errors.push("pairwise must be an array.");
  if (!Array.isArray(input.timeouts)) errors.push("timeouts must be an array.");

  if (Array.isArray(input.players)) {
    input.players.forEach((player, index) => {
      if (!isObject(player) || typeof player.playerId !== "string" || !isObject(player.box)) {
        errors.push(`players[${index}] must include playerId and box.`);
      }
    });
  }

  if (errors.length) return { ok: false, errors };

  const chart = input as unknown as GameChart;
  if (!chart.source) chart.source = "wbball-video-chart";
  if (!chart.chartedAt) chart.chartedAt = new Date().toISOString();
  return { ok: true, errors: [], chart };
}
