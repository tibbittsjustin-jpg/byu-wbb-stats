export function pct(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "N/A (Not charted)";
  return `${(value * 100).toFixed(digits)}%`;
}

export function num(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "N/A (Not charted)";
  return digits === 0 ? String(Math.round(value)) : value.toFixed(digits);
}

export function minutesLabel(min: number | null | undefined, minSec?: number | null): string {
  const seconds = minSec ?? (min == null ? null : Math.round(min * 60));
  if (seconds === null || seconds === undefined || Number.isNaN(seconds)) return "N/A (Not charted)";
  const whole = Math.floor(seconds / 60);
  const rem = Math.round(seconds - whole * 60);
  const adjWhole = rem === 60 ? whole + 1 : whole;
  const adjRem = rem === 60 ? 0 : rem;
  return `${adjWhole}:${String(adjRem).padStart(2, "0")}`;
}

export function chartedText(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "N/A (Not charted)";
  return String(value);
}

export function broadcast(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined) return "N/A (Broadcast)";
  return value.toFixed(digits);
}

export function signed(value: number, digits = 2): string {
  const n = value.toFixed(digits);
  return value > 0 ? `+${n}` : n;
}

export function locationLabel(location: string, opponent: string): string {
  if (location === "away") return `at ${opponent}`;
  if (location === "neutral") return `vs. ${opponent} (N)`;
  return `vs. ${opponent}`;
}
