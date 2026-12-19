"use client";

import { useMemo, useState } from "react";
import { useDashboard } from "@/components/DashboardProvider";
import { InfoButton, InfoLabel } from "@/components/InfoPopover";
import { EmptyState, Section, SortTable } from "@/components/ui";
import { ROSTER_BY_ID } from "@/lib/constants";
import { num, pct, signed } from "@/lib/format";

export default function LineupsPage() {
  const { data } = useDashboard();
  const [anchorId, setAnchorId] = useState("gibb");
  const [size, setSize] = useState(5);

  const names = (ids: string[]) => ids.map((id) => ROSTER_BY_ID[id]?.name.split(" ").slice(-1)[0] ?? id).join(" · ");

  const onOffRows = useMemo(() => {
    const anchor = data?.onOff.find((a) => a.anchorId === anchorId);
    if (!anchor) return [];
    return anchor.teammates.map((row) => {
      const fgaOn = row.fgaPerMinOn ?? (row.minOn && row.fgaOn != null ? row.fgaOn / row.minOn : 0);
      const fgaOff = row.fgaPerMinOff ?? (row.minOff && row.fgaOff != null ? row.fgaOff / row.minOff : 0);
      const delta = row.deltaFgaPerMin ?? fgaOn - fgaOff;
      return {
        id: row.teammateId,
        name: ROSTER_BY_ID[row.teammateId]?.name ?? row.teammateId,
        minOn: num(row.minOn),
        minOff: num(row.minOff),
        fgaOn: num(fgaOn, 3),
        fgaOff: num(fgaOff, 3),
        delta,
        deltaLabel: signed(delta, 3),
        threeOn: num(row.threePaPerMinOn ?? (row.minOn && row.threePaOn != null ? row.threePaOn / row.minOn : 0), 3),
        threeOff: num(row.threePaPerMinOff ?? (row.minOff && row.threePaOff != null ? row.threePaOff / row.minOff : 0), 3),
        ptsOn: num(row.ptsPerMinOn ?? (row.minOn && row.ptsOn != null ? row.ptsOn / row.minOn : 0), 3),
        ptsOff: num(row.ptsPerMinOff ?? (row.minOff && row.ptsOff != null ? row.ptsOff / row.minOff : 0), 3),
        fgOn: pct(row.fgPctOn ?? (row.fgaOn ? (row.fgmOn ?? 0) / row.fgaOn : 0)),
        fgOff: pct(row.fgPctOff ?? (row.fgaOff ? (row.fgmOff ?? 0) / row.fgaOff : 0)),
        efgOn: pct(row.efgPctOn ?? (row.fgaOn ? ((row.fgmOn ?? 0) + 0.5 * (row.threePmOn ?? 0)) / row.fgaOn : 0)),
        astOn: num(row.astPerMinOn ?? (row.minOn && row.astOn != null ? row.astOn / row.minOn : 0), 3),
        astOff: num(row.astPerMinOff ?? (row.minOff && row.astOff != null ? row.astOff / row.minOff : 0), 3),
        tovOn: num(row.tovPerMinOn ?? (row.minOn && row.tovOn != null ? row.tovOn / row.minOn : 0), 3),
        tovOff: num(row.tovPerMinOff ?? (row.minOff && row.tovOff != null ? row.tovOff / row.minOff : 0), 3),
      };
    });
  }, [data, anchorId]);

  const matrixPlayers = data?.players.filter((p) => p.box.min > 0) ?? [];

  if (!data) return null;
  if (data.emptyReason) return <EmptyState message={data.emptyReason} />;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-navy inline-flex items-center gap-2">
          Teammate Relationships & Lineups
          <InfoButton statId="lineups-page" />
        </h1>
        <p className="text-slate-600 mt-1">Anchor on/off explorer, pairwise shot-volume matrix, and 2-5 player combinations.</p>
      </div>

      <Section
        title="Anchor Player On/Off Explorer"
        infoId="anchor-onoff"
        action={
          <select className="rounded-lg border border-[#d7e0ea] px-3 py-2 text-sm max-w-full" value={anchorId} onChange={(e) => setAnchorId(e.target.value)}>
            {data.players.map((p) => (
              <option key={p.playerId} value={p.playerId}>
                When {p.name} is ON vs OFF
              </option>
            ))}
          </select>
        }
      >
        <div className="space-y-3">
          {onOffRows.map((row) => (
            <div key={row.id} className="rounded-xl border border-[#e6eef6] p-3">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div className="font-semibold text-navy">{row.name}</div>
                <div className={`tabular font-semibold inline-flex items-center gap-1 ${row.delta >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                  Shift {row.deltaLabel} FGA/min
                  <InfoButton statId="fga-min-delta" />
                </div>
              </div>
              <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full ${row.delta >= 0 ? "bg-emerald-600" : "bg-rose-600"}`}
                  style={{ width: `${Math.min(100, Math.abs(row.delta) * 400)}%` }}
                />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3 text-sm tabular">
                <div><InfoLabel statId="min-on-off">MIN ON/OFF:</InfoLabel> {row.minOn} / {row.minOff}</div>
                <div><InfoLabel statId="fga-min">FGA/min ON/OFF:</InfoLabel> {row.fgaOn} / {row.fgaOff}</div>
                <div><InfoLabel statId="3pa-min">3PA/min ON/OFF:</InfoLabel> {row.threeOn} / {row.threeOff}</div>
                <div><InfoLabel statId="pts-min">PTS/min ON/OFF:</InfoLabel> {row.ptsOn} / {row.ptsOff}</div>
                <div><InfoLabel statId="fg-on-off">FG% ON/OFF:</InfoLabel> {row.fgOn} / {row.fgOff}</div>
                <div><InfoLabel statId="efg-on">eFG% ON:</InfoLabel> {row.efgOn}</div>
                <div><InfoLabel statId="ast-min">AST/min ON/OFF:</InfoLabel> {row.astOn} / {row.astOff}</div>
                <div><InfoLabel statId="tov-min">TOV/min ON/OFF:</InfoLabel> {row.tovOn} / {row.tovOff}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Pairwise Shot-Volume Matrix (FGA/min delta when sharing the floor)" infoId="pairwise-matrix">
        <div className="overflow-auto max-w-full">
          <table className="data tabular">
            <thead>
              <tr>
                <th className="left"><span className="inline-flex items-center gap-1">Player <InfoButton statId="player" /></span></th>
                {matrixPlayers.map((p) => (
                  <th key={p.playerId}>
                    <span className="inline-flex items-center justify-end gap-1 w-full">
                      {p.name.split(" ").slice(-1)[0]}
                      <InfoButton statId="shot-share-delta" />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrixPlayers.map((rowP) => (
                <tr key={rowP.playerId}>
                  <td className="left">{rowP.name}</td>
                  {matrixPlayers.map((colP) => {
                    if (rowP.playerId === colP.playerId) return <td key={colP.playerId}>—</td>;
                    const directed = data.pairwise.find((x) => x.playerA === colP.playerId && x.playerB === rowP.playerId);
                    const pair = directed ?? data.pairwise.find(
                      (x) =>
                        (x.playerA === rowP.playerId && x.playerB === colP.playerId) ||
                        (x.playerA === colP.playerId && x.playerB === rowP.playerId),
                    );
                    const together = pair?.minTogether ?? 0;
                    const fga = pair ? (pair.playerB === rowP.playerId ? pair.fgaB : pair.fgaA) : 0;
                    const togetherRate = pair?.fgaPerMinWith ?? (together && fga != null ? fga / together : 0);
                    const base = rowP.box.min ? rowP.box.fga / rowP.box.min : 0;
                    const delta = pair?.deltaFgaPerMin ?? togetherRate - base;
                    const bg = delta > 0.008 ? "#d1fae5" : delta < -0.008 ? "#fee2e2" : "#f8fafc";
                    return (
                      <td key={colP.playerId} style={{ background: bg }}>
                        {signed(delta, 3)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        title="Lineup Combinations"
        infoId="lineup-combinations"
        action={
          <select className="rounded-lg border border-[#d7e0ea] px-3 py-2 text-sm" value={size} onChange={(e) => setSize(Number(e.target.value))}>
            {[2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}-player lineups
              </option>
            ))}
          </select>
        }
      >
        <SortTable
          columns={[
            { key: "lineup", label: "Lineup", left: true, infoId: "lineup" },
            { key: "min", label: "MIN", infoId: "min" },
            { key: "pts", label: "PTS", infoId: "pts" },
            { key: "ortg", label: "ORtg", infoId: "ortg" },
            { key: "drtg", label: "DRtg", infoId: "drtg" },
            { key: "net", label: "Net", infoId: "netrtg" },
            { key: "efg", label: "eFG%", infoId: "efg" },
            { key: "rim", label: "Rim FGA", infoId: "rim-fga" },
            { key: "mid", label: "Mid FGA", infoId: "mid-fga" },
            { key: "three", label: "3PA", infoId: "3pa" },
          ]}
          rows={data.lineups
            .filter((l) => l.playerIds.length === size)
            .map((l) => ({
              id: l.playerIds.join("-"),
              lineup: names(l.playerIds),
              min: l.minLabel ?? num(l.min),
              pts: l.pts,
              ortg: num(l.ortg ?? (l.poss ? (100 * l.pts) / l.poss : 0)),
              drtg: num(l.drtg ?? (l.oppPoss ? (100 * l.oppPts) / l.oppPoss : 0)),
              net: num(l.netrtg ?? ((l.ortg ?? (l.poss ? (100 * l.pts) / l.poss : 0)) - (l.drtg ?? (l.oppPoss ? (100 * l.oppPts) / l.oppPoss : 0)))),
              efg: pct(l.efg ?? (l.fga ? (l.fgm + 0.5 * l.threePm) / l.fga : 0)),
              rim: l.rimFga,
              mid: l.midFga,
              three: l.threeFga,
            }))}
        />
      </Section>
    </div>
  );
}
