"use client";

import { use } from "react";
import { useDashboard } from "@/components/DashboardProvider";
import { ShotChart } from "@/components/ShotChart";
import { EmptyState, Section, StatGrid } from "@/components/ui";
import { broadcast, chartedText, minutesLabel, num, pct } from "@/lib/format";

export default function PlayerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data } = useDashboard();
  if (!data) return null;
  if (data.emptyReason) return <EmptyState message={data.emptyReason} />;
  const player = data.players.find((p) => p.playerId === id);
  if (!player) return <EmptyState message="Player not found in this scope." />;

  return (
    <div className="space-y-5">
      <div>
        <div className="text-sm text-slate-500">#{player.number}{player.pos ? ` · ${player.pos}` : ""}{player.classYear ? ` · ${player.classYear}` : ""}</div>
        <h1 className="text-2xl font-semibold text-navy">{player.name}</h1>
        <p className="text-slate-600 mt-1">{player.games} charted game{player.games === 1 ? "" : "s"} in this scope.</p>
      </div>

      <Section title="1. Standard Box Score" infoId="profile-box">
        <StatGrid
          items={[
            { label: "MIN", value: minutesLabel(player.box.min, player.box.minSec), infoId: "min" },
            { label: "+/-", value: num(player.box.plusMinus, 0), infoId: "plus-minus" },
            { label: "DD2 / TD3", value: `${player.box.dd2} / ${player.box.td3}`, infoId: "dd2-td3" },
            { label: "PTS", value: num(player.box.pts, 0), infoId: "pts" },
            { label: "FG", value: `${player.box.fgm}-${player.box.fga} (${pct(player.fgPct)})`, infoId: "fg-line" },
            { label: "2P", value: `${player.box.twoPm}-${player.box.twoPa} (${pct(player.twoPct)})`, infoId: "2p-line" },
            { label: "3P", value: `${player.box.threePm}-${player.box.threePa} (${pct(player.threePct)})`, infoId: "3p-line" },
            { label: "FT", value: `${player.box.ftm}-${player.box.fta} (${pct(player.ftPct)})`, infoId: "ft-line" },
            { label: "REB", value: `${player.box.oreb}-${player.box.dreb}-${player.box.reb}`, infoId: "reb-line" },
            { label: "AST / TOV", value: `${player.box.ast} / ${player.box.tov}`, infoId: "ast-tov" },
            { label: "STL / BLK / BA", value: `${player.box.stl} / ${player.box.blk} / ${player.box.ba}`, infoId: "stl-blk-ba" },
            { label: "PF / FD", value: `${player.box.pf} / ${player.box.fd}`, infoId: "pf-fd" },
            { label: "TOV Bad Pass", value: chartedText(player.box.tovBadPass), infoId: "bad-pass" },
            { label: "TOV Lost Ball", value: chartedText(player.box.tovLostBall), infoId: "lost-ball" },
            { label: "TOV Out of Bounds", value: chartedText(player.box.tovOutOfBounds), infoId: "travel-off-foul" },
            { label: "Travel / Off Foul", value: `${chartedText(player.box.tovTravel)} / ${chartedText(player.box.tovOffFoul)}`, infoId: "travel-off-foul" },
            { label: "3/5/8-sec", value: `${chartedText(player.box.tov3Sec)}/${chartedText(player.box.tov5Sec)}/${chartedText(player.box.tov8Sec)}`, infoId: "sec-358" },
            { label: "Shooting / Off F", value: `${chartedText(player.box.shootingFouls)} / ${chartedText(player.box.offensiveFouls)}`, infoId: "shooting-off-f" },
            { label: "TF / FF", value: `${player.box.tf} / ${player.box.ff}`, infoId: "tf-ff" },
            { label: "Fouls/Min", value: num(player.foulsPerMin, 3), infoId: "fouls-per-min" },
          ]}
        />
      </Section>

      <Section title="2. Advanced & Efficiency" infoId="profile-advanced">
        <StatGrid
          items={[
            { label: "eFG%", value: pct(player.efg), infoId: "efg" },
            { label: "TS%", value: pct(player.ts), infoId: "ts" },
            { label: "FTr", value: pct(player.ftr), infoId: "ftr" },
            { label: "3PAr", value: pct(player.threePar), infoId: "3par" },
            { label: "USG%", value: num(player.advanced.usg), infoId: "usg" },
            { label: "AST%", value: num(player.advanced.astPct), infoId: "ast-pct" },
            { label: "AST/TO", value: num(player.astTo, 2), infoId: "ast-to" },
            { label: "TOV%", value: num(player.advanced.tovPct), infoId: "tov-pct" },
            { label: "ORB/DRB/TRB%", value: `${num(player.advanced.orbPct)} / ${num(player.advanced.drbPct)} / ${num(player.advanced.trbPct)}`, infoId: "orb-drb-trb" },
            { label: "STL% / BLK%", value: `${num(player.advanced.stlPct)} / ${num(player.advanced.blkPct)}`, infoId: "stl-blk-pct" },
            { label: "ORtg / DRtg", value: `${num(player.advanced.ortg)} / ${num(player.advanced.drtg)}`, infoId: "ortg-drtg" },
            { label: "NetRtg", value: num(player.netRtg), infoId: "netrtg" },
            { label: "GmSc", value: num(player.advanced.gmsc), infoId: "gmsc" },
            { label: "PIE / PER", value: `${num(player.advanced.pie)} / ${player.advanced.per == null ? "N/A (requires league baselines)" : num(player.advanced.per)}`, infoId: "pie-per" },
            { label: "BPM", value: player.advanced.bpm == null ? "N/A (requires league baselines)" : num(player.advanced.bpm), infoId: "bpm" },
            { label: "WS / VORP", value: player.advanced.ws == null ? "N/A (requires league baselines)" : `${num(player.advanced.ws, 2)} / ${num(player.advanced.vorp, 2)}`, infoId: "ws-vorp" },
          ]}
        />
      </Section>

      <Section title="3. Hustle & Effort" infoId="profile-hustle">
        <StatGrid
          items={[
            { label: "Deflections", value: chartedText(player.hustle.deflections), infoId: "deflections" },
            { label: "Loose Balls", value: player.hustle.looseBallsOff == null ? chartedText(player.hustle.looseBalls) : `${player.hustle.looseBallsOff} / ${player.hustle.looseBallsDef}`, infoId: "loose-balls" },
            { label: "Charges Drawn", value: chartedText(player.hustle.chargesDrawn), infoId: "charges" },
            { label: "Screen AST / Pts", value: `${chartedText(player.hustle.screenAssists)} / ${chartedText(player.hustle.screenAssistPts)}`, infoId: "screen-ast-pts" },
            { label: "Contested 2 / 3", value: `${chartedText(player.hustle.contested2)} / ${chartedText(player.hustle.contested3)}`, infoId: "contested-23" },
            { label: "Box Outs", value: player.hustle.boxOutsOff == null ? chartedText(player.hustle.boxOuts) : `${player.hustle.boxOutsOff} / ${player.hustle.boxOutsDef}`, infoId: "box-outs-off-def" },
            { label: "Dives", value: chartedText(player.hustle.dives), infoId: "floor-burns" },
          ]}
        />
      </Section>

      <Section title="4. Drives, Touches & Passing" infoId="profile-touches">
        <StatGrid
          items={[
            { label: "Touches", value: chartedText(player.touches.touches), infoId: "touches" },
            { label: "FC / Paint / Elbow / Post", value: `${chartedText(player.touches.frontcourtTouches)} / ${chartedText(player.touches.paintTouches)} / ${chartedText(player.touches.elbowTouches)} / ${chartedText(player.touches.postTouches)}`, infoId: "touch-locations" },
            { label: "Time of Poss", value: player.touches.timeOfPossSec == null ? "N/A (Not charted)" : `${player.touches.timeOfPossSec}s`, infoId: "top-sec" },
            { label: "Sec/Touch", value: player.touches.touches == null ? "N/A (Not charted)" : num(player.avgSecPerTouch, 2), infoId: "sec-touch" },
            { label: "Dribbles/Touch", value: num(player.touches.avgDribblesPerTouch, 2), infoId: "drib-touch" },
            { label: "Pts/Touch", value: player.touches.touches == null ? "N/A (Not charted)" : num(player.ptsPerTouch, 3), infoId: "pts-touch" },
            { label: "Drive FG", value: player.drives.overall.fga == null ? "N/A (Not charted)" : `${player.drives.overall.fgm}-${player.drives.overall.fga}`, infoId: "drives" },
            { label: "Left / Right FG", value: `${chartedText(player.drives.left.fgm)}-${chartedText(player.drives.left.fga)} / ${chartedText(player.drives.right.fgm)}-${chartedText(player.drives.right.fga)}`, infoId: "drives-lr" },
            { label: "Drive FG%", value: player.drives.overall.fga == null || player.drives.overall.fgm == null ? "N/A (Not charted)" : pct(player.drives.overall.fga ? player.drives.overall.fgm / player.drives.overall.fga : 0), infoId: "drive-pts-fg" },
            { label: "Finish Left / Right", value: `${chartedText(player.drives.finishLeft?.fgm)}-${chartedText(player.drives.finishLeft?.fga)} / ${chartedText(player.drives.finishRight?.fgm)}-${chartedText(player.drives.finishRight?.fga)}`, infoId: "drive-ft-pass" },
            { label: "Drive AST% / TOV% / FD%", value: player.drives.overall.drives == null ? "N/A (Not charted)" : `${pct(player.drives.overall.drives ? (player.drives.overall.ast ?? 0) / player.drives.overall.drives : 0)} / ${pct(player.drives.overall.drives ? (player.drives.overall.tov ?? 0) / player.drives.overall.drives : 0)} / ${pct(player.drives.overall.drives ? (player.drives.overall.foulsDrawn ?? 0) / player.drives.overall.drives : 0)}`, infoId: "drive-ast-tov-fd" },
            { label: "Passes Made/Rec", value: `${chartedText(player.passing.passesMade)} / ${chartedText(player.passing.passesReceived)}`, infoId: "passes-made-rec" },
            { label: "Assisted / Unassisted FGM", value: `${chartedText(player.passing.assistedFgm)} / ${chartedText(player.passing.unassistedFgm)}`, infoId: "ast-family" },
            { label: "AST Pts Created", value: chartedText(player.passing.astPtsCreated), infoId: "ast-pts" },
            { label: "AST Zones Rim/Mid/C3/ATB", value: `${chartedText(player.passing.astRim)} / ${chartedText(player.passing.astMid)} / ${chartedText(player.passing.astCorner3)} / ${chartedText(player.passing.astAtb3)}`, infoId: "ast-zones" },
          ]}
        />
      </Section>

      <Section title="5. Individual Defense & Matchups" infoId="profile-defense">
        <StatGrid
          items={[
            { label: "DFG% Overall", value: pct(player.defense.overall.oppFgPct), infoId: "dfg" },
            { label: "DFG% 3 / 2", value: `${pct(player.defense.three.oppFgPct)} / ${pct(player.defense.two.oppFgPct)}`, infoId: "dfg-3-2" },
            { label: "Rim / Paint / Perim", value: `${pct(player.defense.rim.oppFgPct)} / ${pct(player.defense.paint.oppFgPct)} / ${pct(player.defense.perimeter.oppFgPct)}`, infoId: "dfg-locations" },
            { label: "ISO / PnR BH / Nav", value: `${chartedText(player.defense.iso.poss)} / ${chartedText(player.defense.pnrBh.poss)} / ${chartedText(player.defense.pnrScreenNav)}`, infoId: "iso-pnr-nav" },
            { label: "Roll / Post / Spot-Up", value: `${chartedText(player.defense.pnrRoll.poss)} / ${chartedText(player.defense.post.poss)} / ${chartedText(player.defense.spotUp.poss)}`, infoId: "roll-post-spot" },
            { label: "On-ball / Lane STL", value: `${chartedText(player.defense.stealsOnBall)} / ${chartedText(player.defense.stealsPassingLane)}`, infoId: "onball-lane-stl" },
            { label: "Rim / Jump BLK", value: `${chartedText(player.defense.blocksRim)} / ${chartedText(player.defense.blocksJump)}`, infoId: "rim-jump-blk" },
            { label: "Retained / OOB", value: `${chartedText(player.defense.blocksRetained)} / ${chartedText(player.defense.blocksOob)}`, infoId: "retained-oob" },
            { label: "Blow-bys Allowed", value: chartedText(player.defense.blowbysAllowed), infoId: "blow-bys" },
            { label: "Foul Types", value: `S${chartedText(player.defense.foulsShooting)} R${chartedText(player.defense.foulsReach)} OB${chartedText(player.defense.foulsOffBall)} LB${chartedText(player.defense.foulsLooseBall)}`, infoId: "foul-types" },
          ]}
        />
      </Section>

      <Section title="6. Rebounding Granularity" infoId="profile-rebounding">
        <StatGrid
          items={[
            { label: "Contested Off/Def", value: `${player.rebounding.contestedOff} / ${player.rebounding.contestedDef}`, infoId: "contested-reb" },
            { label: "Uncontested Off/Def", value: `${player.rebounding.uncontestedOff} / ${player.rebounding.uncontestedDef}`, infoId: "uncontested-reb" },
            { label: "Chances Off/Def", value: `${chartedText(player.rebounding.chancesOff)} / ${chartedText(player.rebounding.chancesDef)}`, infoId: "chances-reb" },
            { label: "Deferred Off/Def", value: `${chartedText(player.rebounding.deferredOff)} / ${chartedText(player.rebounding.deferredDef)}`, infoId: "deferred-reb" },
            { label: "Avg Rebound Dist", value: broadcast(player.rebounding.avgDistanceFt), infoId: "avg-reb-dist" },
            { label: "Box Outs", value: chartedText(player.rebounding.boxOuts ?? player.rebounding.boxOutsOff), infoId: "box-outs-team" },
          ]}
        />
      </Section>

      <Section title="7. Clutch & On/Off" infoId="profile-clutch">
        <StatGrid
          items={[
            { label: "Clutch PTS / FG%", value: `${chartedText(player.clutchLast5.pts)} / ${player.clutchLast5.fga == null || player.clutchLast5.fgm == null ? "N/A (Not charted)" : pct(player.clutchLast5.fga ? player.clutchLast5.fgm / player.clutchLast5.fga : 0)}`, infoId: "l5-pts-fg" },
            { label: "Clutch 3P% / FT%", value: `${player.clutchLast5.threePa == null || player.clutchLast5.threePm == null ? "N/A (Not charted)" : pct(player.clutchLast5.threePa ? player.clutchLast5.threePm / player.clutchLast5.threePa : 0)} / ${player.clutchLast5.fta == null || player.clutchLast5.ftm == null ? "N/A (Not charted)" : pct(player.clutchLast5.fta ? player.clutchLast5.ftm / player.clutchLast5.fta : 0)}`, infoId: "l5-3-ft" },
            { label: "Clutch AST/TOV/+/-", value: `${chartedText(player.clutchLast5.ast)}/${chartedText(player.clutchLast5.tov)}/${chartedText(player.clutchLast5.plusMinus)}`, infoId: "l5-counting" },
            { label: "Last 2 PTS", value: chartedText(player.clutchLast2.pts), infoId: "l2-pts" },
            { label: "On Court ORtg/DRtg/Net", value: `${num(player.onCourt.ortg)} / ${num(player.onCourt.drtg)} / ${player.onCourt.ortg == null || player.onCourt.drtg == null ? "N/A (Not charted)" : num(player.onCourt.ortg - player.onCourt.drtg)}`, infoId: "on-court-ratings" },
            { label: "Off Court ORtg/DRtg", value: `${num(player.offCourt.ortg)} / ${num(player.offCourt.drtg)}`, infoId: "off-court-ratings" },
            { label: "Distance / Speed / Sprints", value: `${broadcast(player.conditioning.distanceMiles)} · ${broadcast(player.conditioning.avgSpeedMph)} · ${broadcast(player.conditioning.sprintCount, 0)}`, infoId: "conditioning" },
          ]}
        />
      </Section>

      <Section title="Personal Half-Court Shot Chart" infoId="personal-shot-chart">
        <ShotChart shots={data.shots} zones={data.zones} playerId={player.playerId} />
      </Section>
    </div>
  );
}
