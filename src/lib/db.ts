import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import type { DataMode, GameChart, StoredGame } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "analytics.db");

let db: Database.Database | null = null;

function getDb(): Database.Database {
  if (db) return db;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS games (
      game_id TEXT PRIMARY KEY,
      imported_at TEXT NOT NULL,
      payload TEXT NOT NULL
    );
  `);
  return db;
}

export function getStoredMode(): DataMode | null {
  const row = getDb().prepare("SELECT value FROM meta WHERE key = ?").get("mode") as { value: string } | undefined;
  if (row?.value === "sample" || row?.value === "real") return row.value;
  return null;
}

export function setStoredMode(mode: DataMode): void {
  getDb()
    .prepare("INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .run("mode", mode);
}

export function listImportedGames(): StoredGame[] {
  const rows = getDb().prepare("SELECT game_id, imported_at, payload FROM games ORDER BY imported_at ASC").all() as Array<{
    game_id: string;
    imported_at: string;
    payload: string;
  }>;
  return rows.map((row) => ({
    gameId: row.game_id,
    importedAt: row.imported_at,
    chart: JSON.parse(row.payload) as GameChart,
  }));
}

export function getImportedGame(gameId: string): StoredGame | null {
  const row = getDb().prepare("SELECT game_id, imported_at, payload FROM games WHERE game_id = ?").get(gameId) as
    | { game_id: string; imported_at: string; payload: string }
    | undefined;
  if (!row) return null;
  return { gameId: row.game_id, importedAt: row.imported_at, chart: JSON.parse(row.payload) as GameChart };
}

export function upsertImportedGame(chart: GameChart): StoredGame {
  const importedAt = new Date().toISOString();
  getDb()
    .prepare(
      "INSERT INTO games (game_id, imported_at, payload) VALUES (?, ?, ?) ON CONFLICT(game_id) DO UPDATE SET imported_at = excluded.imported_at, payload = excluded.payload",
    )
    .run(chart.gameId, importedAt, JSON.stringify(chart));
  return { gameId: chart.gameId, importedAt, chart };
}

export function deleteImportedGame(gameId: string): boolean {
  const result = getDb().prepare("DELETE FROM games WHERE game_id = ?").run(gameId);
  return result.changes > 0;
}

export function importedCount(): number {
  const row = getDb().prepare("SELECT COUNT(*) as n FROM games").get() as { n: number };
  return row.n;
}

export function resolveMode(requested?: string | null): DataMode {
  if (requested === "sample" || requested === "real") return requested;
  return "real";
}
