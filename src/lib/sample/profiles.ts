export interface PlayerProfile {
  id: string;
  mpg: number;
  ppg: number;
  rpg: number;
  apg: number;
  spg: number;
  bpg: number;
  tpg: number;
  fga: number;
  threePa: number;
  fg: number;
  threePct: number;
  ftPct: number;
  usage: number;
  starterGames: string[];
  sitGames?: string[];
}

const ALL_VIDEO = [
  "2026-11-03-idaho-state",
  "2026-11-05-portland",
  "2026-11-07-montana",
  "2026-11-11-bethune-cookman",
  "2026-11-14-new-mexico",
  "2026-11-18-utah-state",
  "2026-11-21-northern-colorado",
  "2026-11-24-utah-valley",
  "2026-12-05-oregon-state",
  "2026-12-09-southern-utah",
  "2026-12-12-california-baptist",
  "2026-12-15-weber-state",
  "2026-12-19-arizona",
  "2026-12-30-kansas-state",
];

export const PROFILES: PlayerProfile[] = [
  { id: "gibb", mpg: 29.4, ppg: 16.0, rpg: 6.7, apg: 4.8, spg: 1.7, bpg: 0.5, tpg: 3.2, fga: 14.0, threePa: 5.9, fg: 0.4, threePct: 0.271, ftPct: 0.865, usage: 0.3, starterGames: ALL_VIDEO, sitGames: ["2026-12-09-southern-utah", "2026-12-12-california-baptist"] },
  { id: "hamlin", mpg: 27.4, ppg: 13.1, rpg: 2.1, apg: 1.0, spg: 1.9, bpg: 0.0, tpg: 1.4, fga: 12.4, threePa: 5.0, fg: 0.425, threePct: 0.214, ftPct: 0.69, usage: 0.24, starterGames: ALL_VIDEO },
  { id: "woolston", mpg: 26.9, ppg: 10.9, rpg: 2.8, apg: 1.5, spg: 0.8, bpg: 0.1, tpg: 1.5, fga: 9.0, threePa: 5.4, fg: 0.429, threePct: 0.395, ftPct: 0.778, usage: 0.18, starterGames: ALL_VIDEO },
  { id: "notoa", mpg: 21.6, ppg: 10.3, rpg: 6.0, apg: 3.4, spg: 1.0, bpg: 0.4, tpg: 1.6, fga: 7.1, threePa: 1.8, fg: 0.616, threePct: 0.4, ftPct: 0.667, usage: 0.2, starterGames: ["2026-12-09-southern-utah", "2026-12-12-california-baptist"] },
  { id: "benally", mpg: 24.0, ppg: 8.6, rpg: 1.7, apg: 3.1, spg: 2.1, bpg: 0.1, tpg: 1.6, fga: 7.1, threePa: 3.9, fg: 0.46, threePct: 0.327, ftPct: 0.769, usage: 0.16, starterGames: ["2026-12-09-southern-utah", "2026-12-12-california-baptist"] },
  { id: "cannon", mpg: 22.0, ppg: 6.1, rpg: 2.9, apg: 2.3, spg: 1.1, bpg: 0.2, tpg: 1.3, fga: 5.4, threePa: 2.4, fg: 0.41, threePct: 0.32, ftPct: 0.74, usage: 0.13, starterGames: ALL_VIDEO },
  { id: "taylor", mpg: 18.5, ppg: 5.7, rpg: 6.1, apg: 1.2, spg: 0.9, bpg: 0.4, tpg: 1.1, fga: 4.8, threePa: 1.6, fg: 0.47, threePct: 0.31, ftPct: 0.72, usage: 0.12, starterGames: [] },
  { id: "astakhova", mpg: 14.2, ppg: 6.6, rpg: 2.2, apg: 1.4, spg: 0.4, bpg: 0.0, tpg: 0.8, fga: 4.4, threePa: 1.4, fg: 0.5, threePct: 0.571, ftPct: 0.7, usage: 0.14, starterGames: [], sitGames: ["2026-11-07-montana", "2026-11-11-bethune-cookman", "2026-11-14-new-mexico", "2026-11-18-utah-state", "2026-11-21-northern-colorado", "2026-11-24-utah-valley", "2026-12-05-oregon-state"] },
  { id: "traore", mpg: 16.0, ppg: 4.2, rpg: 4.8, apg: 1.0, spg: 0.6, bpg: 0.7, tpg: 1.0, fga: 3.6, threePa: 0.1, fg: 0.55, threePct: 0.0, ftPct: 0.58, usage: 0.11, starterGames: [] },
  { id: "yussuf", mpg: 14.5, ppg: 3.4, rpg: 4.5, apg: 0.4, spg: 0.3, bpg: 0.8, tpg: 0.9, fga: 3.1, threePa: 0.0, fg: 0.58, threePct: 0.0, ftPct: 0.55, usage: 0.1, starterGames: ["2026-11-03-idaho-state", "2026-11-05-portland"] },
  { id: "sakalas", mpg: 8.0, ppg: 2.5, rpg: 1.1, apg: 0.3, spg: 0.2, bpg: 0.1, tpg: 0.4, fga: 2.2, threePa: 1.1, fg: 0.38, threePct: 0.3, ftPct: 0.7, usage: 0.08, starterGames: [] },
  { id: "seumanutafa", mpg: 5.5, ppg: 1.3, rpg: 0.5, apg: 0.1, spg: 0.2, bpg: 0.0, tpg: 0.3, fga: 1.4, threePa: 0.7, fg: 0.35, threePct: 0.28, ftPct: 0.65, usage: 0.07, starterGames: [] },
  { id: "bartholomew", mpg: 3.0, ppg: 0.6, rpg: 0.8, apg: 0.1, spg: 0.0, bpg: 0.2, tpg: 0.2, fga: 0.7, threePa: 0.0, fg: 0.45, threePct: 0.0, ftPct: 0.5, usage: 0.06, starterGames: [] },
];

export const IDAHO_STATE_BOX: Record<
  string,
  {
    min: number;
    fgm: number;
    fga: number;
    threePm: number;
    threePa: number;
    ftm: number;
    fta: number;
    oreb: number;
    dreb: number;
    ast: number;
    tov: number;
    stl: number;
    blk: number;
    pf: number;
    pts: number;
    starter: boolean;
  }
> = {
  gibb: { min: 30, fgm: 5, fga: 14, threePm: 4, threePa: 9, ftm: 3, fta: 4, oreb: 3, dreb: 4, ast: 4, tov: 3, stl: 2, blk: 1, pf: 4, pts: 17, starter: true },
  hamlin: { min: 24, fgm: 4, fga: 14, threePm: 1, threePa: 7, ftm: 0, fta: 0, oreb: 0, dreb: 1, ast: 1, tov: 3, stl: 0, blk: 0, pf: 3, pts: 9, starter: true },
  woolston: { min: 31, fgm: 2, fga: 14, threePm: 1, threePa: 8, ftm: 2, fta: 2, oreb: 4, dreb: 2, ast: 0, tov: 2, stl: 1, blk: 0, pf: 1, pts: 7, starter: true },
  yussuf: { min: 16, fgm: 3, fga: 3, threePm: 0, threePa: 0, ftm: 1, fta: 2, oreb: 2, dreb: 4, ast: 0, tov: 1, stl: 0, blk: 0, pf: 1, pts: 7, starter: true },
  cannon: { min: 26, fgm: 0, fga: 6, threePm: 0, threePa: 3, ftm: 2, fta: 2, oreb: 3, dreb: 4, ast: 5, tov: 1, stl: 3, blk: 0, pf: 1, pts: 2, starter: true },
  benally: { min: 22, fgm: 3, fga: 5, threePm: 2, threePa: 4, ftm: 0, fta: 0, oreb: 0, dreb: 3, ast: 2, tov: 1, stl: 2, blk: 0, pf: 3, pts: 8, starter: false },
  traore: { min: 18, fgm: 4, fga: 6, threePm: 0, threePa: 0, ftm: 0, fta: 0, oreb: 5, dreb: 3, ast: 1, tov: 0, stl: 2, blk: 2, pf: 4, pts: 8, starter: false },
  taylor: { min: 13, fgm: 2, fga: 3, threePm: 1, threePa: 2, ftm: 0, fta: 0, oreb: 1, dreb: 3, ast: 3, tov: 0, stl: 2, blk: 0, pf: 0, pts: 5, starter: false },
  astakhova: { min: 10, fgm: 1, fga: 5, threePm: 0, threePa: 2, ftm: 0, fta: 0, oreb: 3, dreb: 2, ast: 0, tov: 0, stl: 0, blk: 0, pf: 0, pts: 2, starter: false },
  notoa: { min: 5, fgm: 1, fga: 2, threePm: 0, threePa: 1, ftm: 0, fta: 0, oreb: 0, dreb: 0, ast: 1, tov: 1, stl: 0, blk: 0, pf: 1, pts: 2, starter: false },
  sakalas: { min: 5, fgm: 0, fga: 2, threePm: 0, threePa: 2, ftm: 0, fta: 0, oreb: 0, dreb: 2, ast: 0, tov: 0, stl: 0, blk: 0, pf: 1, pts: 0, starter: false },
};
