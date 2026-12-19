import fs from "node:fs";
import path from "node:path";
import type { GameChart } from "./types";

const REAL_DIR = path.join(process.cwd(), "data", "real");

export interface RealSeasonFile {
  record: { wins: number; losses: number; homeWins: number; homeLosses: number; roadWins: number; roadLosses: number };
  overallRecord: { wins: number; losses: number };
  official: {
    pts: number;
    oppPts: number;
    ortg: number;
    drtg: number;
    net: number;
    pace: number;
    ppp: number;
    visiblePts: number;
    preVideoPts: number;
    preVideoOppPts: number;
  };
  team: GameChart["team"];
  players: GameChart["players"];
  zones: NonNullable<GameChart["zones"]>;
  playTypes: GameChart["playTypes"];
  shotContext: GameChart["shotContext"];
  lineups: GameChart["lineups"];
  onOff: GameChart["onOff"];
  pairwise: GameChart["pairwise"];
  timeouts: Array<GameChart["timeouts"][number] & { gameId: string; opponent: string; date: string }>;
  timeoutKpis: NonNullable<GameChart["timeoutKpis"]>;
  shotCount: number;
}

export interface ProvenanceFile {
  label: string;
  videoRecord: string;
  videoHome: string;
  videoRoad: string;
  overallRecord: string;
  byuPts: number;
  oppPts: number;
  visiblePlayerPts: number;
  preVideoPts: number;
  visibleMinutes: string;
  preVideoMinutes: string;
  totalMinutes: string;
  timeouts: number;
  offensiveAtoPpp: number;
  defensiveStopPct: number;
}

let gameCache: GameChart[] | null = null;
let seasonCache: RealSeasonFile | null = null;
let provenanceCache: ProvenanceFile | null = null;

export function builtInGameIds(): string[] {
  return listBuiltInGames().map((game) => game.gameId);
}

export function listBuiltInGames(): GameChart[] {
  if (gameCache) return gameCache;
  const dir = path.join(REAL_DIR, "games");
  if (!fs.existsSync(dir)) return [];
  gameCache = fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")) as GameChart)
    .sort((a, b) => a.date.localeCompare(b.date));
  return gameCache;
}

export function getBuiltInGame(gameId: string): GameChart | null {
  return listBuiltInGames().find((game) => game.gameId === gameId) ?? null;
}

export function getRealSeason(): RealSeasonFile | null {
  if (seasonCache) return seasonCache;
  const file = path.join(REAL_DIR, "season.json");
  if (!fs.existsSync(file)) return null;
  seasonCache = JSON.parse(fs.readFileSync(file, "utf8")) as RealSeasonFile;
  return seasonCache;
}

export function getProvenance(): ProvenanceFile | null {
  if (provenanceCache) return provenanceCache;
  const file = path.join(REAL_DIR, "provenance.json");
  if (!fs.existsSync(file)) return null;
  provenanceCache = JSON.parse(fs.readFileSync(file, "utf8")) as ProvenanceFile;
  return provenanceCache;
}

export function realDataReady(): boolean {
  return listBuiltInGames().length === 12 && getRealSeason() !== null;
}
