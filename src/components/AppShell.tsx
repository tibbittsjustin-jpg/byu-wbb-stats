"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { REAL_PROVENANCE_LABEL, SAMPLE_BANNER } from "@/lib/constants";
import { locationLabel } from "@/lib/format";
import { useDashboard } from "./DashboardProvider";
import { InfoButton } from "./InfoPopover";

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/players", label: "Players" },
  { href: "/shots", label: "Shots & Play Types" },
  { href: "/lineups", label: "Lineups & On/Off" },
  { href: "/timeouts", label: "Timeout ATO" },
  { href: "/import", label: "Import" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const { data, scope, setScope, mode, setMode, loading } = useDashboard();
  const [modeError, setModeError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    setModeError(null);
  }, [mode, data?.realGameCount]);
  const qs = params.toString();
  const suffix = qs ? `?${qs}` : "";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-navy text-white lg:min-h-screen">
        <div className="px-5 py-5 border-b border-white/10">
          <div className="text-[11px] tracking-[0.18em] uppercase text-white/60">BYU Women&apos;s Basketball</div>
          <div className="text-xl font-semibold mt-1">2026–27 Video Analytics</div>
          <div className="text-sm text-white/70 mt-1">Film-reconciled season platform</div>
        </div>
        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={`${item.href}${suffix}`}
                className={`rounded-lg px-3 py-2 text-sm whitespace-nowrap ${active ? "bg-white text-navy font-semibold" : "text-white/80 hover:bg-white/10"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[#d7e0ea] px-4 py-3 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="text-xs uppercase tracking-[0.16em] text-slate-500">Global Scope</div>
            <div className="font-semibold text-navy">{data?.scopeLabel ?? "Season Cumulative"}</div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center min-w-0 w-full xl:w-auto">
            <select
              className="rounded-lg border border-[#d7e0ea] bg-white px-3 py-2 text-sm w-full min-w-0 sm:max-w-[420px]"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
            >
              <option value="season">Season Cumulative</option>
              {(data?.schedule ?? []).map((game) => (
                <option key={game.id} value={game.id}>
                  {game.date} {locationLabel(game.location, game.opponent)} ({game.result} {game.byuScore}-{game.oppScore})
                </option>
              ))}
            </select>
            <button
              className="rounded-lg border border-[#d7e0ea] bg-white px-3 py-2 text-sm whitespace-nowrap"
              onClick={() => {
                const url = window.location.href;
                void navigator.clipboard.writeText(url).then(() => {
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1800);
                });
              }}
            >
              {copied ? "Link copied" : "Copy Share Link"}
            </button>
            <div className="flex shrink-0 rounded-lg overflow-hidden border border-[#d7e0ea]">
              <button
                className={`px-3 py-2 text-sm whitespace-nowrap ${mode === "sample" ? "bg-navy text-white" : "bg-white"}`}
                onClick={() => void setMode("sample")}
              >
                Sample Preview
              </button>
              <button
                className={`px-3 py-2 text-sm whitespace-nowrap ${mode === "real" ? "bg-navy text-white" : "bg-white"}`}
                onClick={() =>
                  void setMode("real")
                    .then(() => setModeError(null))
                    .catch((err) => setModeError(err.message))
                }
              >
                Real Charted
              </button>
            </div>
          </div>
        </header>
        {modeError && <div className="mx-4 mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{modeError}</div>}
        {data?.sampleActive ? (
          <div className="mx-4 mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 flex flex-wrap items-center gap-2">
            <span className="pill bg-amber-200 text-amber-950">Sample Preview Data</span>
            <span>{SAMPLE_BANNER}</span>
          </div>
        ) : data?.mode === "real" ? (
          <div className="mx-4 mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="rounded-full border border-[#d7e0ea] bg-white px-3 py-1">{data.provenance?.label ?? REAL_PROVENANCE_LABEL}</span>
            <InfoButton statId="provenance" />
          </div>
        ) : null}
        <main className="p-4 md:p-6 min-w-0">
          {loading && !data ? <div className="text-slate-500">Loading charted stats…</div> : children}
        </main>
      </div>
    </div>
  );
}
