import { describe, expect, it } from "vitest";
import { buildDashboard } from "./aggregate";
import { generateAllSampleGames, generateSampleGame } from "./sample/generate";
import { SCHEDULE } from "./constants";
import { validateGameChart } from "./validate";

describe("sample generation", () => {
  it("creates charts for all 12 video games", () => {
    const games = generateAllSampleGames();
    expect(games).toHaveLength(12);
    expect(games.every((g) => g.source === "sample-preview")).toBe(true);
  });

  it("keeps broadcast tracking fields null", () => {
    const game = generateSampleGame(SCHEDULE[0]!);
    expect(game.shotContext.defenderDistance).toBeNull();
    expect(game.players.every((p) => p.conditioning.distanceMiles === null)).toBe(true);
    expect(game.players.every((p) => p.rebounding.avgDistanceFt === null)).toBe(true);
    expect(game.shots.every((s) => s.defenderDistanceFt === null)).toBe(true);
  });

  it("uses the real Idaho State box score for sample Game 1 counting stats", () => {
    const game = generateSampleGame(SCHEDULE[0]!);
    const gibb = game.players.find((p) => p.playerId === "gibb");
    expect(gibb?.box.pts).toBe(17);
    expect(gibb?.box.fga).toBe(14);
    expect(game.team.pitp).toBe(30);
  });
});

describe("validation and dashboard", () => {
  it("rejects incomplete imports", () => {
    const result = validateGameChart({ gameId: "nope" });
    expect(result.ok).toBe(false);
  });

  it("accepts a generated sample as a valid chart payload", () => {
    const result = validateGameChart(generateSampleGame(SCHEDULE[0]!));
    expect(result.ok).toBe(true);
  });

  it("rolls sample games into a season dashboard", () => {
    const dash = buildDashboard("season", "sample");
    expect(dash.sampleActive).toBe(true);
    expect(dash.players.length).toBeGreaterThan(8);
    expect(dash.kpis?.pts).toBeGreaterThan(700);
    expect(dash.timeouts.length).toBeGreaterThan(20);
    expect(dash.onOff.length).toBeGreaterThan(5);
  });

  it("returns an empty reason for audio-only games", () => {
    const dash = buildDashboard("2026-11-27-fairfield", "sample");
    expect(dash.emptyReason).toMatch(/audio only/i);
  });

  it("launches in real charted mode with the reconciled 12-game season", () => {
    const dash = buildDashboard("season");
    expect(dash.mode).toBe("real");
    expect(dash.sampleActive).toBe(false);
    expect(dash.record).toEqual({ wins: 11, losses: 1 });
    expect(dash.overallRecord).toEqual({ wins: 12, losses: 2 });
    expect(dash.kpis?.pts).toBe(956);
    expect(dash.kpis?.oppPts).toBe(691);
    expect(dash.players).toHaveLength(12);
    expect(dash.players.map((p) => p.name).sort()).toEqual([
      "Bolanle Yussuf",
      "Brinley Cannon",
      "Delaney Gibb",
      "Kailey Woolston",
      "Kambree Taylor",
      "Liza Astakhova",
      "Mariam Traore",
      "Olivia Hamlin",
      "Prasaysus Notoa",
      "Stella Sakalas",
      "Sydney Benally",
      "Virginia Seumanutafa",
    ]);
    expect(dash.players.reduce((sum, player) => sum + player.box.pts, 0)).toBe(950);
    expect(dash.timeouts).toHaveLength(81);
    expect(dash.timeoutKpis?.total).toBe(81);
    expect(dash.timeoutKpis?.offensiveAtoPpp).toBeCloseTo(0.962, 3);
    expect((dash.timeoutKpis?.defensiveStopRate ?? 0) * 100).toBeCloseTo(76.9, 1);
    expect(dash.charting.chartedVideoGames).toBe(12);
    expect(dash.provenance?.label).toContain("12/12 Video-Charted Games");
    const fairfield = dash.schedule.find((game) => game.id === "2026-11-27-fairfield");
    expect(fairfield?.videoNote).toBe("Audio Only (No Full-Game Video)");
    expect(fairfield?.charted).toBe(false);
  });

  it("keeps audio-only games out of the real video-charted scope", () => {
    const dash = buildDashboard("2026-11-28-boston-college", "real");
    expect(dash.emptyReason).toMatch(/Audio Only/);
    expect(dash.kpis).toBeNull();
  });

  it("uses max rather than sum for season biggest lead and run", () => {
    const dash = buildDashboard("season", "sample");
    expect(dash.team?.biggestLead).toBeLessThan(80);
    expect(dash.team?.biggestRun).toBeLessThan(30);
    expect((dash.team?.timeLeadingSec ?? 0) + (dash.team?.timeTrailingSec ?? 0)).toBeLessThan(12 * 2400);
  });

  it("keeps sample timeout scores from moving backwards within a game", () => {
    const game = generateSampleGame(SCHEDULE[0]!);
    const ordered = [...game.timeouts].sort((a, b) => {
      if (a.quarter !== b.quarter) return a.quarter - b.quarter;
      const secs = (clock: string) => {
        const [m, s] = clock.split(":").map(Number);
        return (m ?? 0) * 60 + (s ?? 0);
      };
      return secs(b.gameClock) - secs(a.gameClock);
    });
    for (let i = 1; i < ordered.length; i += 1) {
      expect(ordered[i]!.scoreByu ?? 0).toBeGreaterThanOrEqual(ordered[i - 1]!.scoreByu ?? 0);
      expect(ordered[i]!.scoreOpp ?? 0).toBeGreaterThanOrEqual(ordered[i - 1]!.scoreOpp ?? 0);
    }
  });
});
