"use client";

import { useMemo, useState } from "react";
import { useDashboard } from "@/components/DashboardProvider";
import { ShotChart } from "@/components/ShotChart";
import { InfoButton } from "@/components/InfoPopover";
import { EmptyState, Section, SortTable, StatGrid } from "@/components/ui";
import { pct } from "@/lib/format";
import { buildShotContext } from "@/lib/shot-context";
import { PLAY_TYPE_DEFS, ZONE_BY_ID } from "@/lib/constants";

export default function ShotsPage() {
  const { data } = useDashboard();
  const [playerId, setPlayerId] = useState("team");
  const shots = useMemo(() => {
    if (!data) return [];
    return playerId === "team" ? data.shots : data.shots.filter((s) => s.playerId === playerId);
  }, [data, playerId]);

  if (!data) return null;
  if (data.emptyReason) return <EmptyState message={data.emptyReason} />;

  const ctx = playerId === "team" ? data.shotContext : buildShotContext(shots);
  const playSource =
    playerId === "team"
      ? data.playTypes
      : (data.mode === "real" ? data.playTypes.map((row) => ({ key: row.key, label: row.label, group: row.group })) : PLAY_TYPE_DEFS).map((def) => {
          const defShots = shots.filter((s) => s.playType === def.key);
          const fgm = defShots.filter((s) => s.made).length;
          const pts = defShots.reduce((sum, s) => sum + (s.made ? (ZONE_BY_ID[s.zone]?.three ? 3 : 2) : 0), 0);
          return {
            key: def.key,
            label: def.label,
            group: def.group,
            poss: defShots.length,
            pts,
            fgm,
            fga: defShots.length,
            tov: 0,
            fta: 0,
            scores: fgm,
          };
        }).filter((row) => row.poss > 0);
  const playRows = playSource.map((row) => ({
    id: row.key,
    group: row.group,
    label: row.label,
    poss: row.poss,
    freq: pct(playSource.reduce((s, r) => s + r.poss, 0) ? row.poss / playSource.reduce((s, r) => s + r.poss, 0) : 0),
    ppp: row.poss ? (row.pts / row.poss).toFixed(2) : "—",
    fg: pct(row.fga ? row.fgm / row.fga : 0),
    score: row.scores == null ? "N/A (Not charted)" : pct(row.poss ? row.scores / row.poss : 0),
    tov: pct(row.poss ? row.tov / row.poss : 0),
    ftr: pct(row.fga ? row.fta / row.fga : 0),
  }));

  return (
    <div className="space-y-5 min-w-0">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-navy inline-flex items-center gap-2">
            Shot Zones, Mechanics & Play Types
            <InfoButton statId="shots-page" />
          </h1>
          <p className="text-slate-600 mt-1">Interactive half-court chart, creation context, and play-type efficiency.</p>
        </div>
        <select className="rounded-lg border border-[#d7e0ea] px-3 py-2 text-sm" value={playerId} onChange={(e) => setPlayerId(e.target.value)}>
          <option value="team">Team</option>
          {data.players.map((p) => (
            <option key={p.playerId} value={p.playerId}>
              #{p.number} {p.name}
            </option>
          ))}
        </select>
      </div>

      <ShotChart shots={data.shots} zones={data.zones} playerId={playerId === "team" ? null : playerId} />

      {ctx && (
        <>
          <Section title="Shot Creation & Context" infoId="shot-creation">
            <StatGrid
              items={[
                { label: "2PM Assisted", value: pct(ctx.assisted.twoPm ? ctx.assisted.twoPmAssisted / ctx.assisted.twoPm : 0), infoId: "2pm-assisted" },
                { label: "3PM Assisted", value: pct(ctx.assisted.threePm ? ctx.assisted.threePmAssisted / ctx.assisted.threePm : 0), infoId: "3pm-assisted" },
                { label: "Assisted FGM", value: String(ctx.assisted.assistedFgm), infoId: "assisted-fg" },
                { label: "Unassisted FGM", value: String(ctx.assisted.unassistedFgm), infoId: "unassisted-fg" },
                { label: "Closest Defender", value: ctx.defenderDistance ? "Charted" : "N/A (Broadcast)", infoId: "closest-defender" },
              ]}
            />
            <div className="grid lg:grid-cols-2 gap-4 mt-4">
              <BucketTable title="Shot Type & Finish" rows={ctx.shotTypes} />
              {ctx.dribbles.length ? <BucketTable title="Dribble Count" rows={ctx.dribbles} /> : <div className="text-sm text-slate-600">Dribble count: N/A (Not charted)</div>}
              {ctx.touchTime.length ? <BucketTable title="Touch Time" rows={ctx.touchTime} /> : <div className="text-sm text-slate-600">Touch time: N/A (Not charted)</div>}
              {ctx.shotClock.length ? <BucketTable title="Shot Clock Splits" rows={ctx.shotClock} /> : <div className="text-sm text-slate-600">Shot clock splits: N/A (Not charted)</div>}
            </div>
            <div className="mt-4 rounded-xl border border-[#d7e0ea] p-3 text-sm text-slate-600">
              Closest defender distance buckets (0-2, 2-4, 4-6, 6+ ft) stay in the schema and render as N/A (Broadcast) until optical tracking is available.
            </div>
          </Section>
        </>
      )}

      <Section title="Play-Type Efficiency" infoId="play-type-efficiency">
        <SortTable
          columns={[
            { key: "group", label: "Group", left: true, infoId: "play-group" },
            { key: "label", label: "Play Type", left: true, infoId: "play-type" },
            { key: "poss", label: "Poss", infoId: "poss" },
            { key: "freq", label: "Freq%", infoId: "freq" },
            { key: "ppp", label: "PPP", infoId: "ppp" },
            { key: "fg", label: "FG%", infoId: "fg-pct" },
            { key: "score", label: "Score%", infoId: "score-pct" },
            { key: "tov", label: "TOV%", infoId: "tov-pct" },
            { key: "ftr", label: "FTr", infoId: "ftr" },
          ]}
          rows={playRows}
        />
      </Section>
      <div className="text-xs text-slate-500">{shots.length} shots in the current filter.</div>
    </div>
  );
}

function BucketTable({ title, rows }: { title: string; rows: Array<{ key: string; label: string; fgm: number; fga: number }> }) {
  return (
    <div>
      <div className="font-semibold text-navy mb-2 inline-flex items-center gap-2">
        {title}
        <InfoButton statId={title === "Shot Type & Finish" ? "shot-type" : title === "Dribble Count" ? "dribble-count" : title === "Touch Time" ? "touch-time" : "shot-clock"} />
      </div>
      <SortTable
        columns={[
          { key: "label", label: "Split", left: true, infoId: "split" },
          { key: "fgm", label: "FGM", infoId: "fgm" },
          { key: "fga", label: "FGA", infoId: "fga" },
          { key: "fg", label: "FG%", infoId: "fg-pct" },
        ]}
        preserveOrder
        rows={rows.map((r) => ({ id: r.key, label: r.label, fgm: r.fgm, fga: r.fga, fg: pct(r.fga ? r.fgm / r.fga : 0) }))}
      />
    </div>
  );
}
