import { describe, expect, it } from "vitest";
import { columnsFor, type PlayerTab } from "./player-columns";
import { SHOT_ZONES } from "./constants";
import {
  STAT_GLOSSARY,
  getStatInfo,
  requiredGlossaryIds,
} from "./stat-glossary";

const PLAYER_TABS: PlayerTab[] = ["box", "advanced", "hustle", "touches", "defense", "rebounding", "clutch"];

describe("stat glossary", () => {
  it("covers every required platform stat with a definition and importance note", () => {
    const missing = requiredGlossaryIds().filter((id) => !getStatInfo(id));
    expect(missing).toEqual([]);

    for (const id of requiredGlossaryIds()) {
      const entry = getStatInfo(id);
      expect(entry?.what.length).toBeGreaterThan(24);
      expect(entry?.why.length).toBeGreaterThan(24);
      expect(entry?.label.length).toBeGreaterThan(0);
    }
  });

  it("covers every player-table column, including expanded turnover detail", () => {
    for (const tab of PLAYER_TABS) {
      for (const expandTov of [false, true]) {
        for (const col of columnsFor(tab, expandTov)) {
          expect(col.infoId, `${tab}:${col.key}`).toBeTruthy();
          expect(getStatInfo(col.infoId), `${tab}:${col.key}:${col.infoId}`).toBeTruthy();
        }
      }
    }
  });

  it("covers every shot-zone label used on the half-court chart", () => {
    for (const zone of SHOT_ZONES) {
      expect(getStatInfo(`zone-${zone.id}`), zone.id).toBeTruthy();
    }
  });

  it("keeps glossary ids unique and formulas optional but non-empty when present", () => {
    const ids = Object.keys(STAT_GLOSSARY);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of Object.values(STAT_GLOSSARY)) {
      if (entry.formula) expect(entry.formula.trim().length).toBeGreaterThan(3);
    }
  });
});
