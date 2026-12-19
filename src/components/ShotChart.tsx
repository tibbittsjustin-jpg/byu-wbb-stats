"use client";

import { useMemo, useState } from "react";
import { InfoButton } from "@/components/InfoPopover";
import { SHOT_ZONES, WBB_SHOT_ZONES } from "@/lib/constants";
import { pct } from "@/lib/format";
import type { ShotEvent, ZoneSummary } from "@/lib/types";

const PATHS: Record<string, string> = {
  three_l_corner: "M0,0 L42,0 L42,128 L0,128 Z",
  three_r_corner: "M458,0 L500,0 L500,128 L458,128 Z",
  ra_left: "M214,28 A36,36 0 0 0 214,100 L250,100 L250,28 Z",
  ra_straight: "M250,28 L286,28 L286,100 L250,100 Z",
  ra_right: "M286,28 L286,100 A36,36 0 0 0 286,28 Z",
  paint_left: "M188,0 L214,0 L214,188 L188,188 Z",
  paint_mid: "M214,100 L286,100 L286,188 L214,188 Z",
  paint_right: "M286,0 L312,0 L312,188 L286,188 Z",
  smr_l_base: "M42,0 L188,0 L188,78 L42,78 Z",
  smr_r_base: "M312,0 L458,0 L458,78 L312,78 Z",
  smr_l_elbow: "M42,78 L188,78 L188,148 L70,148 Z",
  smr_r_elbow: "M312,78 L458,78 L430,148 L312,148 Z",
  smr_mid: "M188,188 L312,188 L312,236 L188,236 Z",
  lmr_l_base: "M0,128 L188,148 L188,196 L0,196 Z",
  lmr_r_base: "M312,148 L500,128 L500,196 L312,196 Z",
  lmr_l_wing: "M0,196 L188,196 L188,248 L0,248 Z",
  lmr_r_wing: "M312,196 L500,196 L500,248 L312,248 Z",
  lmr_top: "M188,236 L312,236 L312,318 L188,318 Z",
  three_l_wing: "M0,248 L188,248 L188,372 L0,372 Z",
  three_r_wing: "M312,248 L500,248 L500,372 L312,372 Z",
  three_top: "M188,318 L312,318 L312,372 L188,372 Z",
  deep_3: "M0,372 L500,372 L500,428 L0,428 Z",
  heave: "M0,428 L500,428 L500,470 L0,470 Z",
  restricted_area: "M214,28 A36,36 0 1 0 286,28 A36,36 0 1 0 214,28 Z",
  paint_non_ra: "M188,0 L312,0 L312,188 L188,188 Z",
  mid_range: "M42,0 L458,0 L458,128 A208,208 0 0 1 42,128 Z",
  corner_3_left: "M0,0 L42,0 L42,128 L0,128 Z",
  corner_3_right: "M458,0 L500,0 L500,128 L458,128 Z",
  above_break_3: "M0,128 L42,128 A208,208 0 0 0 458,128 L500,128 L500,400 L0,400 Z",
  backcourt: "M0,400 L500,400 L500,470 L0,470 Z",
};

function colorFor(fg: number, team: number, fga: number): string {
  if (!fga) return "#e8eef5";
  const diff = fg - team;
  if (diff > 0.06) return "#0f7b4c";
  if (diff > 0.02) return "#3aa06d";
  if (diff < -0.06) return "#b42318";
  if (diff < -0.02) return "#e07a3d";
  return "#0062b8";
}

export function ShotChart({
  shots,
  zones,
  playerId,
}: {
  shots: ShotEvent[];
  zones: ZoneSummary[];
  playerId?: string | null;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const filtered = useMemo(
    () => (playerId ? shots.filter((s) => s.playerId === playerId) : shots),
    [shots, playerId],
  );
  const zoneStats = useMemo(() => {
    const catalog = filtered.some((shot) => WBB_SHOT_ZONES.some((zone) => zone.id === shot.zone)) || zones.some((zone) => WBB_SHOT_ZONES.some((item) => item.id === zone.zone))
      ? WBB_SHOT_ZONES
      : SHOT_ZONES;
    return catalog.map((zone) => {
      const zs = filtered.filter((s) => s.zone === zone.id);
      const summary = !playerId ? zones.find((item) => item.zone === zone.id) : null;
      return {
        ...zone,
        fgm: summary?.fgm ?? zs.filter((s) => s.made).length,
        fga: summary?.fga ?? zs.length,
      };
    });
  }, [filtered, zones, playerId]);
  const teamFga = zones.reduce((s, z) => s + z.fga, 0);
  const teamFgm = zones.reduce((s, z) => s + z.fgm, 0);
  const teamFg = teamFga ? teamFgm / teamFga : 0;
  const totalFga = filtered.length;
  const active = zoneStats.find((z) => z.id === selected) ?? null;

  return (
    <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-4 min-w-0">
      <div className="card relative p-3 overflow-hidden">
        <div className="flex items-center justify-between mb-2 pr-1">
          <div className="text-sm font-semibold text-navy">Half-Court Shot Chart</div>
          <InfoButton statId="shot-chart" />
        </div>
        <svg viewBox="0 0 500 470" className="w-full h-auto bg-[#f7f1e6] rounded-xl">
          <rect x="0" y="0" width="500" height="470" fill="#f4efe4" />
          <rect x="188" y="0" width="124" height="188" fill="none" stroke="#002e5d" strokeWidth="2" />
          <circle cx="250" cy="52" r="7" fill="none" stroke="#002e5d" strokeWidth="2" />
          <path d="M42,0 L42,128 A208,208 0 0 0 458,128 L458,0" fill="none" stroke="#002e5d" strokeWidth="2" />
          {[...zoneStats].sort((a, b) => {
            const rank = (id: string) => (id === "restricted_area" || id.startsWith("ra_") ? 3 : id.includes("paint") ? 2 : 1);
            return rank(a.id) - rank(b.id);
          }).map((zone) => {
            const fg = zone.fga ? zone.fgm / zone.fga : 0;
            return (
              <path
                key={zone.id}
                d={PATHS[zone.id]}
                fill={colorFor(fg, teamFg, zone.fga)}
                fillOpacity={selected && selected !== zone.id ? 0.35 : 0.82}
                stroke={selected === zone.id ? "#002e5d" : "white"}
                strokeWidth={selected === zone.id ? 3 : 1}
                className="cursor-pointer"
                onClick={() => setSelected(zone.id)}
              >
                <title>
                  {zone.label}: {zone.fgm}/{zone.fga}
                </title>
              </path>
            );
          })}
        </svg>
        <div className="flex flex-wrap gap-2 mt-3 text-xs text-slate-600">
          <span className="pill bg-[#0f7b4c] text-white">Hot vs team</span>
          <span className="pill bg-[#0062b8] text-white">Near average</span>
          <span className="pill bg-[#b42318] text-white">Cold vs team</span>
        </div>
      </div>
      <div className="card relative p-4 pr-8">
        <InfoButton statId="zone-detail" className="absolute top-3 right-3" />
        <div className="text-sm text-slate-500 mb-2">Click a zone to inspect efficiency</div>
        {active ? (
          <div className="mb-4 rounded-xl bg-[#f4f7fb] p-3">
            <div className="font-semibold text-navy">{active.label}</div>
            <div className="tabular mt-1">
              {active.fgm}/{active.fga} FG · {pct(active.fga ? active.fgm / active.fga : 0)} · eFG{" "}
              {pct(active.fga ? (active.fgm + (active.three ? 0.5 * active.fgm : 0)) / active.fga : 0)} · Freq{" "}
              {pct(totalFga ? active.fga / totalFga : 0)}
            </div>
          </div>
        ) : (
          <div className="mb-4 text-sm text-slate-500">No zone selected.</div>
        )}
        <div className="table-wrap max-h-[420px]">
          <table className="data tabular zone-table">
            <thead>
              <tr>
                <th className="left"><span className="inline-flex items-center gap-1">Zone <InfoButton statId="zone" /></span></th>
                <th><span className="inline-flex items-center justify-end gap-1 w-full">FGM <InfoButton statId="fgm" /></span></th>
                <th><span className="inline-flex items-center justify-end gap-1 w-full">FGA <InfoButton statId="fga" /></span></th>
                <th><span className="inline-flex items-center justify-end gap-1 w-full">FG% <InfoButton statId="fg-pct" /></span></th>
                <th><span className="inline-flex items-center justify-end gap-1 w-full">eFG% <InfoButton statId="efg" /></span></th>
                <th><span className="inline-flex items-center justify-end gap-1 w-full">Freq% <InfoButton statId="freq" /></span></th>
              </tr>
            </thead>
            <tbody>
              {zoneStats.map((zone) => (
                <tr key={zone.id} className="cursor-pointer" onClick={() => setSelected(zone.id)}>
                  <td className="left">{zone.label}</td>
                  <td>{zone.fgm}</td>
                  <td>{zone.fga}</td>
                  <td>{pct(zone.fga ? zone.fgm / zone.fga : 0)}</td>
                  <td>{pct(zone.fga ? (zone.fgm + (zone.three ? 0.5 * zone.fgm : 0)) / zone.fga : 0)}</td>
                  <td>{pct(totalFga ? zone.fga / totalFga : 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
