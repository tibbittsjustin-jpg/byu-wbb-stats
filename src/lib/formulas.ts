export function pct(made: number, att: number): number {
  return att > 0 ? made / att : 0;
}

export function efg(fgm: number, threePm: number, fga: number): number {
  return fga > 0 ? (fgm + 0.5 * threePm) / fga : 0;
}

export function ts(pts: number, fga: number, fta: number): number {
  const denom = 2 * (fga + 0.44 * fta);
  return denom > 0 ? pts / denom : 0;
}

export function ppp(pts: number, poss: number): number {
  return poss > 0 ? pts / poss : 0;
}

export function perMin(value: number, min: number): number {
  return min > 0 ? value / min : 0;
}

export function possessions(fga: number, oreb: number, tov: number, fta: number): number {
  return Math.max(1, fga - oreb + tov + 0.44 * fta);
}

export function rating(pts: number, poss: number): number {
  return poss > 0 ? (100 * pts) / poss : 0;
}

export function round(value: number, digits = 1): number {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

export function formatPct(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function formatNum(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return Number.isInteger(value) && digits === 0 ? String(value) : value.toFixed(digits);
}

export function formatBroadcast(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined) return "N/A (Broadcast)";
  return value.toFixed(digits);
}

export function gameScore(box: {
  pts: number;
  fgm: number;
  fga: number;
  ftm: number;
  fta: number;
  oreb: number;
  dreb: number;
  stl: number;
  ast: number;
  blk: number;
  pf: number;
  tov: number;
}): number {
  return (
    box.pts +
    0.4 * box.fgm -
    0.7 * box.fga -
    0.4 * (box.fta - box.ftm) +
    0.7 * box.oreb +
    0.3 * box.dreb +
    box.stl +
    0.7 * box.ast +
    0.7 * box.blk -
    0.4 * box.pf -
    box.tov
  );
}
