"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDashboard } from "@/components/DashboardProvider";
import { InfoButton } from "@/components/InfoPopover";
import { EmptyState, SortTable, Tabs } from "@/components/ui";
import { columnsFor, playerRows, type PlayerTab } from "@/lib/player-columns";

const TABS: Array<{ id: PlayerTab; label: string }> = [
  { id: "box", label: "Standard Box" },
  { id: "advanced", label: "Advanced" },
  { id: "hustle", label: "Hustle" },
  { id: "touches", label: "Drives, Touches, Passing" },
  { id: "defense", label: "Defense" },
  { id: "rebounding", label: "Rebounding" },
  { id: "clutch", label: "Clutch & On/Off" },
];

export default function PlayersPage() {
  const { data } = useDashboard();
  const router = useRouter();
  const params = useSearchParams();
  const [tab, setTab] = useState<PlayerTab>("box");
  const [query, setQuery] = useState("");
  const [expandTov, setExpandTov] = useState(false);

  const players = useMemo(() => {
    const list = data?.players ?? [];
    return list.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()) || String(p.number).includes(query));
  }, [data, query]);

  if (!data) return null;
  if (data.emptyReason) return <EmptyState message={data.emptyReason} />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-navy inline-flex items-center gap-2">
          Players & Comprehensive Stat Tables
          <InfoButton statId="players-table" />
        </h1>
        <p className="text-slate-600 mt-1">Search, sort, and open any player profile. Click a row to view all seven stat sections.</p>
      </div>
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <Tabs tabs={TABS} value={tab} onChange={(id) => setTab(id as PlayerTab)} />
        <div className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search players"
            className="rounded-lg border border-[#d7e0ea] px-3 py-2 text-sm"
          />
          {tab === "box" && (
            <button className="rounded-lg border border-[#d7e0ea] px-3 py-2 text-sm" onClick={() => setExpandTov((v) => !v)}>
              {expandTov ? "Hide TOV detail" : "Expand TOV detail"}
            </button>
          )}
        </div>
      </div>
      <SortTable
        columns={columnsFor(tab, expandTov)}
        rows={playerRows(players, tab, expandTov)}
        onRowClick={(row) => router.push(`/players/${row.id}?${params.toString()}`)}
      />
    </div>
  );
}
