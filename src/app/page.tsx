"use client";

import { useDashboard } from "@/components/DashboardProvider";
import { InfoButton } from "@/components/InfoPopover";
import { EmptyState, Kpi, Section, SortTable } from "@/components/ui";
import { locationLabel, num, pct } from "@/lib/format";

const SITUATIONAL_INFO: Record<string, string> = {
  PITP: "pitp",
  "Second Chance": "second-chance",
  "Fast Break": "fast-break",
  "Pts Off TOV": "pts-off-tov",
  "Bench Pts": "bench-pts",
  "Biggest Lead": "biggest-lead",
  "Biggest Run": "biggest-run",
  "Lead Changes": "lead-changes",
  "Times Tied": "times-tied",
  "Time Leading": "time-leading",
  "Time Trailing": "time-trailing",
  "Team Rebounds": "team-rebounds",
  "Team TOV": "team-tov",
  "Timeouts Used": "timeouts-used",
  "Timeouts Left": "timeouts-left",
  "Challenges W-L": "challenges",
  "Jump Balls W-L": "jump-balls",
  PPP: "ppp",
};

export default function OverviewPage() {
  const { data, setScope } = useDashboard();
  if (!data) return null;

  const coverage: Array<[string, { poss: number; ptsAllowed: number }]> = data.team?.coverage
    ? [
        ["Man-to-Man", data.team.coverage.man],
        ["Zone 2-3", data.team.coverage.zone23],
        ["Zone 3-2", data.team.coverage.zone32],
        ["Zone 1-3-1", data.team.coverage.zone131],
        ["Press", data.team.coverage.press],
        ["Switch", data.team.coverage.switch],
        ["Drop", data.team.coverage.drop],
        ["Blitz / Hedge", data.team.coverage.blitz],
      ]
    : [];

  return (
    <div className="space-y-5">
      <div className="relative pr-8">
        <h1 className="text-2xl font-semibold text-navy">Overview & Team Dashboard</h1>
        <p className="text-slate-600 mt-1">Season record, charting progress, situational stats, and defensive coverage.</p>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <Kpi
          label={data.scope === "season" ? "Record" : "Game Result"}
          infoId={data.scope === "season" ? "record" : "game-result"}
          value={
            data.scope === "season"
              ? `${data.record.wins}–${data.record.losses}`
              : (() => {
                  const game = data.schedule.find((g) => g.id === data.scope);
                  return game ? `${game.result} ${game.byuScore}-${game.oppScore}` : `${data.record.wins}-${data.record.losses}`;
                })()
          }
          hint={
            data.scope === "season"
              ? data.mode === "real"
                ? `Video-charted · Home ${data.videoRecord?.home ?? "10-0"} · Road ${data.videoRecord?.road ?? "2-1"} · Overall ${data.overallRecord?.wins ?? 13}–${data.overallRecord?.losses ?? 2}`
                : "Through Dec 19, 2026"
              : data.scopeLabel
          }
        />
        <Kpi
          label="Charting Progress"
          infoId="charting-progress"
          value={`${data.charting.chartedVideoGames} of ${data.charting.videoGames}`}
          hint={data.sampleActive ? "Sample preview games loaded" : `${data.charting.realCharted} video-charted games loaded`}
        />
        <Kpi label="Video Games" infoId="video-games" value={String(data.charting.videoGames)} hint="2 games audio only" />
        <Kpi label="Scope" infoId="scope" value={data.scope === "season" ? "Season" : "Game"} hint={data.scopeLabel} />
      </div>

      {data.emptyReason || !data.kpis || !data.team ? (
        <EmptyState message={data.emptyReason ?? "No charted data for this scope."} />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3">
            <Kpi label="Points" infoId="points" value={`${data.kpis.pts}–${data.kpis.oppPts}`} hint={data.kpis.pts - data.kpis.oppPts >= 0 ? `+${data.kpis.pts - data.kpis.oppPts}` : String(data.kpis.pts - data.kpis.oppPts)} />
            <Kpi label="ORtg" infoId="ortg" value={num(data.kpis.ortg)} />
            <Kpi label="DRtg" infoId="drtg" value={num(data.kpis.drtg)} />
            <Kpi label="NetRtg" infoId="netrtg" value={num(data.kpis.net)} />
            <Kpi label="Pace" infoId="pace" value={num(data.kpis.pace)} />
            <Kpi label="eFG%" infoId="efg" value={pct(data.kpis.efg)} />
            <Kpi label="TS%" infoId="ts" value={pct(data.kpis.ts)} />
            <Kpi label="PPP" infoId="ppp" value={num(data.kpis.ppp, 2)} />
          </div>

          <Section title="Situational & Team Stats" infoId="situational-team">
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3">
              {[
                ["PITP", data.team.pitp],
                ["Second Chance", data.team.secondChance],
                ["Fast Break", data.team.fastBreak],
                ["Pts Off TOV", data.team.ptsOffTov],
                ["Bench Pts", data.team.benchPts],
                ["Biggest Lead", data.team.biggestLead],
                ["Biggest Run", data.team.biggestRun],
                ["Lead Changes", data.team.leadChanges],
                ["Times Tied", data.team.timesTied],
                ["Time Leading", `${Math.round(data.team.timeLeadingSec / 60)} min`],
                ["Time Trailing", `${Math.round(data.team.timeTrailingSec / 60)} min`],
                ["Team Rebounds", data.team.teamReb],
                ["Team TOV", data.team.teamTov],
                ["Timeouts Used", data.team.timeoutsUsed],
                ["Timeouts Left", data.team.timeoutsRemaining ?? "N/A (Not charted)"],
                ["Challenges W-L", data.team.challengesWon == null || data.team.challengesLost == null ? "N/A (Not charted)" : `${data.team.challengesWon}-${data.team.challengesLost}`],
                ["Jump Balls W-L", `${data.team.jumpBallsWon}-${data.team.jumpBallsLost}`],
                ["PPP", num(data.kpis.ppp, 2)],
              ].map(([label, value]) => (
                <div key={String(label)} className="relative rounded-xl bg-[#f7fafc] border border-[#e6eef6] p-3 pr-7">
                  <InfoCorner infoId={SITUATIONAL_INFO[String(label)]} />
                  <div className="text-[11px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
                  <div className="tabular font-semibold text-navy mt-1">{value}</div>
                </div>
              ))}
            </div>
          </Section>

          {data.preVideoNote && (
            <div className="rounded-xl border border-[#d7e0ea] bg-white px-4 py-3 text-sm text-slate-600">{data.preVideoNote}</div>
          )}

          <Section title="Defensive Coverage Breakdown" infoId="defensive-coverage">
            {coverage.length === 0 ? (
              <div className="text-sm text-slate-600">N/A (Not charted). Broadcast film in this WBball export does not include defensive coverage splits.</div>
            ) : (
            <SortTable
              columns={[
                { key: "name", label: "Coverage", left: true, infoId: "coverage" },
                { key: "poss", label: "Poss", infoId: "poss" },
                { key: "pts", label: "Pts Allowed", infoId: "pts-allowed" },
                { key: "ppp", label: "PPP", infoId: "coverage-ppp" },
              ]}
              rows={coverage.map(([name, split]) => ({
                id: name,
                name,
                poss: split.poss,
                pts: split.ptsAllowed,
                ppp: split.poss ? (split.ptsAllowed / split.poss).toFixed(2) : "—",
              }))}
            />
            )}
          </Section>
        </>
      )}

      <Section title="Game Log / Schedule" infoId="game-log">
        <SortTable
          columns={[
            { key: "date", label: "Date", left: true, infoId: "date" },
            { key: "opp", label: "Opponent", left: true, infoId: "opponent" },
            { key: "result", label: "Result", left: true, infoId: "result" },
            { key: "video", label: "Video Charting", left: true, infoId: "video-charting" },
            { key: "data", label: "Data", left: true, infoId: "data-source" },
          ]}
          rows={data.schedule.map((game) => ({
            id: game.id,
            date: game.date,
            opp: locationLabel(game.location, game.opponent),
            result: `${game.result} ${game.byuScore}-${game.oppScore}`,
            video: game.videoNote,
            data: game.charted ? (game.dataSource === "sample" ? "Sample preview" : "Real chart") : "No chart",
          }))}
          onRowClick={(row) => setScope(String(row.id))}
          defaultKey="date"
          defaultDir="asc"
        />
      </Section>
    </div>
  );
}

function InfoCorner({ infoId }: { infoId?: string }) {
  if (!infoId) return null;
  return <InfoButton statId={infoId} className="absolute top-2 right-2" />;
}
