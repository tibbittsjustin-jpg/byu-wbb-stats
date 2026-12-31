import { describe, expect, it } from "vitest";
import { buildDashboard } from "./aggregate";
import { generateAllSampleGames, generateSampleGame } from "./sample/generate";
import { SCHEDULE } from "./constants";
import { validateGameChart } from "./validate";

describe("sample generation", () => {
  it("creates charts for all 14 video games", () => {
    const games = generateAllSampleGames();
    expect(games).toHaveLength(14);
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

  it("launches in real charted mode with the reconciled 14-game season", () => {
    const dash = buildDashboard("season");
    expect(dash.mode).toBe("real");
    expect(dash.sampleActive).toBe(false);
    expect(dash.record).toEqual({ wins: 12, losses: 2 });
    expect(dash.overallRecord).toEqual({ wins: 13, losses: 3 });
    expect(dash.kpis?.pts).toBe(1088);
    expect(dash.kpis?.oppPts).toBe(828);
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
    expect(dash.players.reduce((sum, player) => sum + player.box.pts, 0)).toBe(1082);
    expect(dash.timeouts).toHaveLength(94);
    expect(dash.timeoutKpis?.total).toBe(94);
    expect(dash.timeoutKpis?.offensiveAtoPpp).toBeCloseTo(1.022, 3);
    expect((dash.timeoutKpis?.defensiveStopRate ?? 0) * 100).toBeCloseTo(71.1, 1);
    expect(dash.charting.chartedVideoGames).toBe(14);
    expect(dash.provenance?.label).toContain("14/14 Video-Charted Games");
    const fairfield = dash.schedule.find((game) => game.id === "2026-11-27-fairfield");
    expect(fairfield?.videoNote).toBe("Audio Only (No Full-Game Video)");
    expect(fairfield?.charted).toBe(false);
    const bostonCollege = dash.schedule.find((game) => game.id === "2026-11-28-boston-college");
    expect(bostonCollege?.videoNote).toBe("Audio Only (No Full-Game Video)");
    expect(bostonCollege?.charted).toBe(false);
    const arizona = dash.schedule.find((game) => game.id === "2026-12-19-arizona");
    expect(arizona?.charted).toBe(true);
    expect(arizona?.byuScore).toBe(74);
    expect(arizona?.oppScore).toBe(71);
    const kansasState = dash.schedule.find((game) => game.id === "2026-12-30-kansas-state");
    expect(kansasState?.charted).toBe(true);
    expect(kansasState?.byuScore).toBe(58);
    expect(kansasState?.oppScore).toBe(66);
  });

  it("loads Game 14 vs Kansas State with the reconciled charted box score and data note", () => {
    const dash = buildDashboard("2026-12-30-kansas-state", "real");
    expect(dash.kpis?.pts).toBe(58);
    expect(dash.kpis?.oppPts).toBe(66);
    expect(dash.shots).toHaveLength(52);
    expect(dash.shots.filter((shot) => shot.playerId == null)).toHaveLength(6);
    expect(dash.timeouts).toHaveLength(6);
    expect(dash.lineups.length).toBeGreaterThan(0);
    expect(dash.onOff.length).toBeGreaterThan(0);
    expect(dash.preVideoNote).toMatch(/25 play-by-play events are marked inferred/);
    expect(dash.preVideoNote).toMatch(/9 are marked unidentified/);
    expect(dash.preVideoNote).toMatch(/Substitution timing is partly inferred/);
    expect(dash.preVideoNote).toMatch(/Three BYU fouls could not be tied to a player/);
    const gibb = dash.players.find((player) => player.playerId === "gibb");
    expect(gibb?.box.pts).toBe(24);
    const taylor = dash.players.find((player) => player.playerId === "taylor");
    expect(taylor?.box.pts).toBe(11);
    expect(taylor?.box.reb).toBe(7);
    for (const playerId of ["seumanutafa", "sakalas"]) {
      const player = dash.players.find((row) => row.playerId === playerId);
      expect(player?.box.minSec).toBe(0);
      expect(player?.box.pts).toBe(0);
    }
  });

  it("loads Game 13 at Arizona with the reconciled charted box score", () => {
    const dash = buildDashboard("2026-12-19-arizona", "real");
    expect(dash.kpis?.pts).toBe(74);
    expect(dash.kpis?.oppPts).toBe(71);
    expect(dash.shots).toHaveLength(61);
    expect(dash.shots.every((shot) => shot.zone !== "corner_3")).toBe(true);
    expect(dash.shotContext?.assisted.threePm).toBe(8);
    expect(dash.shotContext?.assisted.threePmAssisted).toBe(7);
    expect(dash.timeouts).toHaveLength(7);
    expect(dash.lineups.length).toBeGreaterThan(0);
    expect(dash.onOff.length).toBeGreaterThan(0);
    const gibb = dash.players.find((player) => player.playerId === "gibb");
    expect(gibb?.box.pts).toBe(23);
    expect(gibb?.box.minSec).toBe(1867);
    for (const playerId of ["yussuf", "seumanutafa", "sakalas"]) {
      const player = dash.players.find((row) => row.playerId === playerId);
      expect(player?.box.minSec).toBe(0);
      expect(player?.box.pts).toBe(0);
    }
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
    expect((dash.team?.timeLeadingSec ?? 0) + (dash.team?.timeTrailingSec ?? 0)).toBeLessThan(14 * 2400);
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
