"use client";

import { useMemo, useState } from "react";
import { useDashboard } from "@/components/DashboardProvider";
import { InfoButton } from "@/components/InfoPopover";
import { EmptyState, Kpi, Section, SortTable } from "@/components/ui";
import { locationLabel, pct } from "@/lib/format";
import { SCHEDULE_BY_ID } from "@/lib/constants";

export default function TimeoutsPage() {
  const { data } = useDashboard();
  const [calledBy, setCalledBy] = useState("All");

  const filtered = useMemo(() => {
    const rows = [...(data?.timeouts ?? [])].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      if (a.quarter !== b.quarter) return a.quarter - b.quarter;
      const secs = (clock: string) => {
        const [m, s] = clock.split(":").map(Number);
        return (m ?? 0) * 60 + (s ?? 0);
      };
      return secs(b.gameClock) - secs(a.gameClock);
    });
    return calledBy === "All" ? rows : rows.filter((t) => t.calledBy === calledBy);
  }, [data, calledBy]);

  const kpis = useMemo(() => {
    if (calledBy === "All" && data?.timeoutKpis && data.mode === "real") {
      const official = data.timeoutKpis;
      return {
        total: official.total,
        byu: official.byu ?? 0,
        opp: official.opponent ?? 0,
        media: official.media ?? 0,
        offPts: official.offensiveAtoPts,
        ppp: official.offensiveAtoPpp,
        fg: official.offensiveAtoFg,
        tov: official.offensiveAtoTov,
        stop: official.defensiveStopRate,
        allowed: official.pointsAllowed,
        oppPpp: official.opponentPpp,
      };
    }
    const offensive = filtered.filter((t) => t.hasOffensiveAto ?? t.byuOnOffense);
    const defensive = filtered.filter((t) => t.hasDefensiveAto ?? !t.byuOnOffense);
    const offPts = offensive.reduce((s, t) => s + (t.offensivePoints ?? 0), 0);
    const offPoss = offensive.reduce((s, t) => s + (t.offPoss ?? 1), 0);
    const offFga = offensive.reduce((s, t) => s + (t.offensiveFga ?? 0), 0);
    const offFgm = offensive.reduce((s, t) => s + (t.offensiveFgm ?? 0), 0);
    const offTov = offensive.reduce((s, t) => s + (t.offensiveTov ?? 0), 0);
    const stops = defensive.filter((t) => t.defensiveStop).length;
    const allowed = defensive.reduce((s, t) => s + (t.pointsAllowed ?? 0), 0);
    const oppPoss = defensive.reduce((s, t) => s + t.oppPoss, 0);
    const fgCharted = offensive.length > 0 && offensive.every((t) => t.offensiveFga != null);
    const tovCharted = offensive.length > 0 && offensive.every((t) => t.offensiveTov != null);
    return {
      total: filtered.length,
      byu: filtered.filter((t) => t.calledBy === "BYU").length,
      opp: filtered.filter((t) => t.calledBy === "Opponent").length,
      media: filtered.filter((t) => t.calledBy === "Media").length,
      offPts,
      ppp: offPoss ? offPts / offPoss : 0,
      fg: fgCharted && offFga ? offFgm / offFga : null,
      tov: tovCharted && offensive.length ? offTov / offensive.length : null,
      stop: defensive.length ? stops / defensive.length : 0,
      allowed,
      oppPpp: oppPoss ? allowed / oppPoss : 0,
    };
  }, [filtered, calledBy, data]);

  if (!data) return null;
  if (data.emptyReason) return <EmptyState message={data.emptyReason} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-navy inline-flex items-center gap-2">
            Timeout Efficiency (ATO)
            <InfoButton statId="timeout-page" />
          </h1>
          <p className="text-slate-600 mt-1">Offensive ATO scoring and defensive stop rate after timeouts. Scope follows the global game switcher.</p>
        </div>
        <select className="rounded-lg border border-[#d7e0ea] px-3 py-2 text-sm" value={calledBy} onChange={(e) => setCalledBy(e.target.value)}>
          {["All", "BYU", "Opponent", "Media"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3">
        <Kpi label="Total Timeouts" infoId="total-timeouts" value={String(kpis.total)} hint={`BYU ${kpis.byu} · Opp ${kpis.opp} · Media ${kpis.media}`} />
        <Kpi label="Offensive ATO Pts" infoId="off-ato-pts" value={String(kpis.offPts)} />
        <Kpi label="Offensive ATO PPP" infoId="off-ato-ppp" value={kpis.ppp.toFixed(3)} />
        <Kpi label="Offensive ATO FG%" infoId="off-ato-fg" value={kpis.fg == null ? "N/A (Not charted)" : pct(kpis.fg)} />
        <Kpi label="Offensive ATO TOV%" infoId="off-ato-tov" value={kpis.tov == null ? "N/A (Not charted)" : pct(kpis.tov)} />
        <Kpi label="Defensive Stop Rate" infoId="def-stop-rate" value={pct(kpis.stop)} hint={`${kpis.allowed} pts allowed · Opp PPP ${kpis.oppPpp.toFixed(2)}`} />
      </div>

      <Section title="Chronological Timeout Log" infoId="timeout-log">
        <div className="timeout-log">
        <SortTable
          columns={[
            { key: "date", label: "Game", left: true, infoId: "game" },
            { key: "quarter", label: "Q", infoId: "quarter" },
            { key: "clock", label: "Clock", left: true, infoId: "clock" },
            { key: "score", label: "Score", left: true, infoId: "score" },
            { key: "video", label: "Video", left: true, infoId: "video" },
            { key: "called", label: "Called By", left: true, infoId: "called-by" },
            { key: "off", label: "Offensive ATO", left: true, infoId: "offensive-ato" },
            { key: "def", label: "Defensive ATO", left: true, infoId: "defensive-ato" },
          ]}
          defaultKey="date"
          defaultDir="asc"
          rows={filtered.map((t) => ({
            id: t.id,
            date: `${t.date} ${locationLabel(SCHEDULE_BY_ID[t.gameId]?.location ?? "home", t.opponent)}`,
            quarter: t.quarter,
            clock: t.gameClock,
            score: t.scoreByu == null || t.scoreOpp == null ? "—" : `${t.scoreByu}-${t.scoreOpp}`,
            video: t.videoTimestamp,
            called: t.calledBy,
            off: t.hasOffensiveAto ?? t.byuOnOffense ? `${t.offensiveOutcome ?? "ATO"} (${t.offensivePoints ?? 0})` : "—",
            def: t.hasDefensiveAto ?? !t.byuOnOffense ? (t.defensiveOutcome ?? (t.defensiveStop ? "Stop (0)" : `${t.pointsAllowed} allowed`)) : "—",
          }))}
        />
        </div>
      </Section>
    </div>
  );
}
