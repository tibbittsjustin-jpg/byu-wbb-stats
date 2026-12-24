import { ROSTER_BY_ID, SCHEDULE, SHOT_ZONES, VIDEO_GAME_IDS, WBB_SHOT_ZONES } from "./constants";
import { listImportedGames, resolveMode } from "./db";
import { getProvenance, getRealSeason, listBuiltInGames } from "./real-data";
import { efg, pct, rating, ts } from "./formulas";
import { generateAllSampleGames, sampleGameById } from "./sample/generate";
import type {
  AggregatedPlayer,
  BoxScore,
  ClutchSplit,
  DashboardPayload,
  DataMode,
  DriveSplit,
  GameChart,
  LineupRow,
  OnOffAnchor,
  OnOffTeammate,
  PairwiseRow,
  PlayTypeRow,
  PlayerChart,
  ScopeId,
  ShotContext,
  ShotContextBucket,
  ShotEvent,
  TeamChart,
  TimeoutEvent,
  ZoneSummary,
} from "./types";

function addNums<T extends Record<string, unknown>>(target: T, source: T): T {
  const out = { ...target };
  for (const key of Object.keys(source) as Array<keyof T>) {
    const a = target[key];
    const b = source[key];
    if (typeof a === "number" && typeof b === "number") {
      (out[key] as number) = a + b;
    } else if ((a === null || a === undefined) && typeof b === "number") {
      (out[key] as number) = b;
    } else if (typeof a === "number" && (b === null || b === undefined)) {
      (out[key] as number) = a;
    } else if ((a === null || a === undefined) && (b === null || b === undefined)) {
      (out[key] as null) = null;
    } else if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a)) {
      (out[key] as Record<string, unknown>) = addNums(a as Record<string, unknown>, b as Record<string, unknown>);
    }
  }
  return out;
}

function mergePlayers(charts: GameChart[]): AggregatedPlayer[] {
  const map = new Map<string, { player: PlayerChart; games: number }>();
  for (const chart of charts) {
    for (const player of chart.players) {
      const existing = map.get(player.playerId);
      if (!existing) {
        map.set(player.playerId, { player: structuredClone(player), games: 1 });
      } else {
        existing.player = addNums(existing.player as unknown as Record<string, unknown>, player as unknown as Record<string, unknown>) as unknown as PlayerChart;
        existing.player.playerId = player.playerId;
        existing.player.starter = existing.player.starter || player.starter;
        existing.games += 1;
      }
    }
  }
  return [...map.values()].map(({ player, games }) => {
    if (games > 1) {
      const avg = (value: number | null | undefined) => (typeof value === "number" ? value / games : null);
      player.advanced.usg = avg(player.advanced.usg) ?? 0;
      player.advanced.astPct = avg(player.advanced.astPct) ?? 0;
      player.advanced.tovPct = avg(player.advanced.tovPct) ?? 0;
      player.advanced.orbPct = avg(player.advanced.orbPct) ?? 0;
      player.advanced.drbPct = avg(player.advanced.drbPct) ?? 0;
      player.advanced.trbPct = avg(player.advanced.trbPct) ?? 0;
      player.advanced.stlPct = avg(player.advanced.stlPct) ?? 0;
      player.advanced.blkPct = avg(player.advanced.blkPct) ?? 0;
      player.advanced.ortg = avg(player.advanced.ortg);
      player.advanced.drtg = avg(player.advanced.drtg);
      player.advanced.pie = avg(player.advanced.pie);
      player.advanced.per = avg(player.advanced.per);
      player.advanced.bpm = avg(player.advanced.bpm);
      player.onCourt.ortg = avg(player.onCourt.ortg);
      player.onCourt.drtg = avg(player.onCourt.drtg);
      player.offCourt.ortg = avg(player.offCourt.ortg);
      player.offCourt.drtg = avg(player.offCourt.drtg);
      player.touches.avgDribblesPerTouch = avg(player.touches.avgDribblesPerTouch);
      const zonePct = (made: number | null, att: number | null) => (made == null || att == null ? null : pct(made, att));
      player.defense.overall.oppFgPct = zonePct(player.defense.overall.dfgm, player.defense.overall.dfga);
      player.defense.three.oppFgPct = zonePct(player.defense.three.dfgm, player.defense.three.dfga);
      player.defense.two.oppFgPct = zonePct(player.defense.two.dfgm, player.defense.two.dfga);
      player.defense.rim.oppFgPct = zonePct(player.defense.rim.dfgm, player.defense.rim.dfga);
      player.defense.paint.oppFgPct = zonePct(player.defense.paint.dfgm, player.defense.paint.dfga);
      player.defense.perimeter.oppFgPct = zonePct(player.defense.perimeter.dfgm, player.defense.perimeter.dfga);
    }
    return decoratePlayer(player, games);
  });
}

function decoratePlayer(player: PlayerChart, games: number): AggregatedPlayer {
  const roster = ROSTER_BY_ID[player.playerId];
  const box = player.box;
  return {
    ...player,
    name: roster?.name ?? player.playerId,
    number: roster?.number ?? 0,
    pos: roster?.pos ?? "",
    classYear: roster?.classYear ?? "",
    games,
    fgPct: pct(box.fgm, box.fga),
    twoPct: pct(box.twoPm, box.twoPa),
    threePct: pct(box.threePm, box.threePa),
    ftPct: pct(box.ftm, box.fta),
    efg: efg(box.fgm, box.threePm, box.fga),
    ts: ts(box.pts, box.fga, box.fta),
    ftr: pct(box.fta, box.fga),
    threePar: pct(box.threePa, box.fga),
    astTo: box.tov > 0 ? box.ast / box.tov : box.ast,
    foulsPerMin: box.min > 0 ? box.pf / box.min : 0,
    netRtg: player.advanced.ortg != null && player.advanced.drtg != null ? player.advanced.ortg - player.advanced.drtg : 0,
    avgSecPerTouch:
      player.touches.touches && player.touches.timeOfPossSec != null ? player.touches.timeOfPossSec / player.touches.touches : 0,
    ptsPerTouch: player.touches.touches && player.touches.pts != null ? player.touches.pts / player.touches.touches : 0,
    drivePtsPct: player.drives.overall.pts == null ? 0 : pct(player.drives.overall.pts, box.pts),
  };
}

function mergeTeam(charts: GameChart[]): TeamChart | null {
  if (!charts.length) return null;
  const merged = charts.slice(1).reduce(
    (acc, chart) => addNums(acc as unknown as Record<string, unknown>, chart.team as unknown as Record<string, unknown>) as unknown as TeamChart,
    structuredClone(charts[0]!.team),
  );
  merged.biggestLead = Math.max(...charts.map((c) => c.team.biggestLead));
  merged.biggestRun = Math.max(...charts.map((c) => c.team.biggestRun));
  const remaining = charts.map((c) => c.team.timeoutsRemaining).filter((value): value is number => typeof value === "number");
  merged.timeoutsRemaining = remaining.length ? Math.round(remaining.reduce((s, value) => s + value, 0) / remaining.length) : null;
  merged.pace = merged.pace / charts.length;
  return merged;
}

function mergePlayTypes(charts: GameChart[]): PlayTypeRow[] {
  const map = new Map<string, PlayTypeRow>();
  for (const chart of charts) {
    for (const row of chart.playTypes) {
      const existing = map.get(row.key);
      if (!existing) map.set(row.key, { ...row });
      else {
        existing.poss += row.poss;
        existing.pts += row.pts;
        existing.fgm += row.fgm;
        existing.fga += row.fga;
        existing.tov += row.tov;
        existing.fta += row.fta;
        existing.scores = existing.scores == null || row.scores == null ? null : existing.scores + row.scores;
      }
    }
  }
  return [...map.values()];
}

function mergeBuckets(a: ShotContextBucket[], b: ShotContextBucket[]): ShotContextBucket[] {
  const map = new Map(a.map((row) => [row.key, { ...row }]));
  for (const row of b) {
    const existing = map.get(row.key);
    if (!existing) map.set(row.key, { ...row });
    else {
      existing.fgm += row.fgm;
      existing.fga += row.fga;
      existing.threePm += row.threePm;
      existing.threePa += row.threePa;
    }
  }
  return [...map.values()];
}

function mergeShotContext(charts: GameChart[]): ShotContext | null {
  if (!charts.length) return null;
  return charts.slice(1).reduce((acc, chart) => {
    const next = chart.shotContext;
    return {
      shotTypes: mergeBuckets(acc.shotTypes, next.shotTypes),
      assisted: addNums(acc.assisted as unknown as Record<string, number>, next.assisted as unknown as Record<string, number>) as ShotContext["assisted"],
      dribbles: mergeBuckets(acc.dribbles, next.dribbles),
      touchTime: mergeBuckets(acc.touchTime, next.touchTime),
      defenderDistance: acc.defenderDistance && next.defenderDistance ? mergeBuckets(acc.defenderDistance, next.defenderDistance) : null,
      shotClock: mergeBuckets(acc.shotClock, next.shotClock),
    };
  }, structuredClone(charts[0]!.shotContext));
}

function mergeLineups(charts: GameChart[]): LineupRow[] {
  const map = new Map<string, LineupRow>();
  for (const chart of charts) {
    for (const row of chart.lineups) {
      const key = [...row.playerIds].sort().join("|") + `:${row.playerIds.length}`;
      const existing = map.get(key);
      if (!existing) map.set(key, { ...row, playerIds: [...row.playerIds] });
      else {
        existing.min += row.min;
        existing.pts += row.pts;
        existing.oppPts += row.oppPts;
        existing.poss = existing.poss == null || row.poss == null ? null : existing.poss + row.poss;
        existing.oppPoss = existing.oppPoss == null || row.oppPoss == null ? null : existing.oppPoss + row.oppPoss;
        existing.fgm += row.fgm;
        existing.fga += row.fga;
        existing.threePm += row.threePm;
        existing.threePa += row.threePa;
        existing.rimFga = existing.rimFga == null || row.rimFga == null ? null : existing.rimFga + row.rimFga;
        existing.midFga = existing.midFga == null || row.midFga == null ? null : existing.midFga + row.midFga;
        existing.threeFga += row.threeFga;
      }
    }
  }
  return [...map.values()].sort((a, b) => b.min - a.min);
}

function mergeOnOff(charts: GameChart[]): OnOffAnchor[] {
  const map = new Map<string, Map<string, OnOffTeammate>>();
  for (const chart of charts) {
    for (const anchor of chart.onOff) {
      if (!map.has(anchor.anchorId)) map.set(anchor.anchorId, new Map());
      const mates = map.get(anchor.anchorId)!;
      for (const row of anchor.teammates) {
        const existing = mates.get(row.teammateId);
        if (!existing) mates.set(row.teammateId, { ...row });
        else {
          mates.set(row.teammateId, addNums(existing as unknown as Record<string, number>, row as unknown as Record<string, number>) as unknown as OnOffTeammate);
          mates.get(row.teammateId)!.teammateId = row.teammateId;
        }
      }
    }
  }
  return [...map.entries()].map(([anchorId, mates]) => ({ anchorId, teammates: [...mates.values()] }));
}

function mergePairwise(charts: GameChart[]): PairwiseRow[] {
  const map = new Map<string, PairwiseRow>();
  for (const chart of charts) {
    for (const row of chart.pairwise) {
      const [a, b] = [row.playerA, row.playerB].sort();
      const key = `${a}|${b}`;
      const existing = map.get(key);
      if (!existing) map.set(key, { playerA: a!, playerB: b!, minTogether: row.minTogether, fgaA: row.playerA === a ? row.fgaA : row.fgaB, fgaB: row.playerB === b ? row.fgaB : row.fgaA });
      else {
        existing.minTogether += row.minTogether;
        const addA = row.playerA === a ? row.fgaA : row.fgaB;
        const addB = row.playerB === b ? row.fgaB : row.fgaA;
        existing.fgaA = existing.fgaA == null || addA == null ? null : existing.fgaA + addA;
        existing.fgaB = existing.fgaB == null || addB == null ? null : existing.fgaB + addB;
      }
    }
  }
  return [...map.values()];
}

function zonesFromShots(shots: ShotEvent[]): ZoneSummary[] {
  const catalog = shots.some((shot) => WBB_SHOT_ZONES.some((zone) => zone.id === shot.zone)) ? WBB_SHOT_ZONES : SHOT_ZONES;
  return catalog.map((zone) => {
    const zoneShots = shots.filter((s) => s.zone === zone.id);
    return {
      zone: zone.id,
      label: zone.label,
      fgm: zoneShots.filter((s) => s.made).length,
      fga: zoneShots.length,
      three: zone.three,
    };
  });
}

function timeoutKpis(timeouts: TimeoutEvent[]) {
  const offensive = timeouts.filter((t) => t.hasOffensiveAto ?? t.byuOnOffense);
  const defensive = timeouts.filter((t) => t.hasDefensiveAto ?? !t.byuOnOffense);
  const offFga = offensive.reduce((s, t) => s + (t.offensiveFga ?? 0), 0);
  const offFgm = offensive.reduce((s, t) => s + (t.offensiveFgm ?? 0), 0);
  const offTov = offensive.reduce((s, t) => s + (t.offensiveTov ?? 0), 0);
  const offPts = offensive.reduce((s, t) => s + (t.offensivePoints ?? 0), 0);
  const offPoss = offensive.reduce((s, t) => s + (t.offPoss ?? 1), 0);
  const defStops = defensive.filter((t) => t.defensiveStop).length;
  const ptsAllowed = defensive.reduce((s, t) => s + (t.pointsAllowed ?? 0), 0);
  const oppPoss = defensive.reduce((s, t) => s + t.oppPoss, 0);
  const fgCharted = offensive.every((t) => t.offensiveFga != null);
  const tovCharted = offensive.every((t) => t.offensiveTov != null);
  return {
    total: timeouts.length,
    byu: timeouts.filter((t) => t.calledBy === "BYU").length,
    opponent: timeouts.filter((t) => t.calledBy === "Opponent").length,
    media: timeouts.filter((t) => t.calledBy === "Media").length,
    offensiveAtoPts: offPts,
    offensiveAtoPoss: offPoss,
    offensiveAtoPpp: offPoss ? offPts / offPoss : 0,
    offensiveAtoFg: fgCharted && offFga ? pct(offFgm, offFga) : null,
    offensiveAtoTov: tovCharted && offensive.length ? offTov / offensive.length : null,
    defensiveStopRate: defensive.length ? defStops / defensive.length : 0,
    defensiveStops: defStops,
    defensivePoss: defensive.length,
    pointsAllowed: ptsAllowed,
    opponentPpp: oppPoss ? ptsAllowed / oppPoss : 0,
  };
}

function loadCharts(mode: DataMode): GameChart[] {
  if (mode === "sample") return generateAllSampleGames();
  const imported = new Map(listImportedGames().map((game) => [game.gameId, game.chart]));
  const builtIn = listBuiltInGames().map((game) => imported.get(game.gameId) ?? game);
  const extras = [...imported.values()].filter((chart) => !builtIn.some((game) => game.gameId === chart.gameId));
  return [...builtIn, ...extras];
}

function chartsForScope(mode: DataMode, scope: ScopeId): { charts: GameChart[]; emptyReason: string | null } {
  const all = loadCharts(mode);
  if (scope === "season") {
    if (!all.length) {
      return {
        charts: [],
        emptyReason:
          mode === "real"
            ? "No real charted games imported yet. Switch to Sample Preview Data or import a WBball JSON file."
            : "No sample games available.",
      };
    }
    return { charts: all, emptyReason: null };
  }
  const game = SCHEDULE.find((g) => g.id === scope);
  if (!game) return { charts: [], emptyReason: "Unknown game scope." };
  if (!game.hasFullGameVideo) {
    return { charts: [], emptyReason: `${game.opponent}: Audio Only (No Full-Game Video). Video charting is unavailable.` };
  }
  if (mode === "sample") {
    const sample = sampleGameById(scope);
    return sample ? { charts: [sample], emptyReason: null } : { charts: [], emptyReason: "Sample chart missing." };
  }
  const real = all.find((c) => c.gameId === scope);
  if (!real) {
    return {
      charts: [],
      emptyReason: `${game.videoNote}. Import a WBball JSON file for this game to replace the empty chart.`,
    };
  }
  return { charts: [real], emptyReason: null };
}

function scheduleWithExtras(charts: GameChart[], mode: DataMode, chartedIds: Set<string>) {
  const known = new Set(SCHEDULE.map((game) => game.id));
  const extras = charts
    .filter((chart) => !known.has(chart.gameId))
    .map((chart) => ({
      id: chart.gameId,
      date: chart.date,
      opponent: chart.opponent,
      opponentShort: chart.opponent,
      location: chart.location,
      venue: "",
      byuScore: chart.byuScore,
      oppScore: chart.oppScore,
      result: (chart.byuScore >= chart.oppScore ? "W" : "L") as "W" | "L",
      hasFullGameVideo: true,
      videoStatus: "charted" as const,
      videoNote: "Imported chart",
      charted: true,
      dataSource: "real" as const,
    }));
  const base = SCHEDULE.map((game) => {
    const charted = chartedIds.has(game.id);
    return {
      ...game,
      charted,
      dataSource: charted ? mode : ("none" as const),
      videoStatus: charted && mode === "real" ? ("charted" as const) : game.videoStatus,
      videoNote: game.hasFullGameVideo ? (charted && mode === "real" ? "Video charted" : game.videoNote) : game.videoNote,
    };
  });
  return [...base, ...extras];
}

export function buildDashboard(scope: ScopeId, requestedMode?: string | null): DashboardPayload {
  const imported = listImportedGames();
  const mode = resolveMode(requestedMode);
  const { charts, emptyReason } = chartsForScope(mode, scope);
  const realCharts = mode === "real" ? loadCharts("real") : [];
  const realIds = new Set(realCharts.map((g) => g.gameId));
  const sampleIds = new Set(VIDEO_GAME_IDS);
  const schedule = scheduleWithExtras(realCharts, mode, mode === "sample" ? sampleIds : realIds);
  const seasonRollup = mode === "real" && scope === "season" && imported.length === 0 ? getRealSeason() : null;
  const realSeason = mode === "real" ? getRealSeason() : null;
  const provenance = mode === "real" ? getProvenance() : null;
  const team = seasonRollup ? seasonRollup.team : mergeTeam(charts);
  const players = seasonRollup
    ? seasonRollup.players.map((player) => decoratePlayer(player, player.box.gp ?? 1))
    : mergePlayers(charts);
  const onOffSource = seasonRollup ? seasonRollup.onOff : mergeOnOff(charts);
  const onOff = onOffSource.map((anchor) => ({
    ...anchor,
    teammates: anchor.teammates.map((row) => {
      const mate = players.find((p) => p.playerId === row.teammateId);
      const totalMin = mate?.box.min ?? row.minOn + row.minOff;
      return {
        ...row,
        threePmOn: row.threePmOn ?? 0,
        threePmOff: row.threePmOff ?? 0,
        minOff: row.minOff ?? Math.max(0, totalMin - row.minOn),
      };
    }),
  }));
  const shots = charts.flatMap((c) => c.shots);
  const timeouts = seasonRollup
    ? seasonRollup.timeouts
    : charts.flatMap((c) => c.timeouts.map((t) => ({ ...t, gameId: c.gameId, opponent: c.opponent, date: c.date })));
  const officialPts = seasonRollup?.official.pts ?? charts.reduce((sum, chart) => sum + chart.byuScore, 0);
  const pts = officialPts || players.reduce((s, p) => s + p.box.pts, 0);
  const fgm = team?.fgm ?? players.reduce((s, p) => s + p.box.fgm, 0);
  const fga = team?.fga ?? players.reduce((s, p) => s + p.box.fga, 0);
  const threePm = team?.threePm ?? players.reduce((s, p) => s + p.box.threePm, 0);
  const fta = team?.fta ?? players.reduce((s, p) => s + p.box.fta, 0);
  const oppPts = seasonRollup?.official.oppPts ?? team?.oppPts ?? 0;
  const poss = team?.possessions ?? 0;
  const oppPoss = team?.oppPossessions ?? 0;
  const gameChart = charts[0];
  const official = seasonRollup?.official ?? gameChart?.official;
  const game = SCHEDULE.find((g) => g.id === scope);
  const scopeLabel =
    scope === "season"
      ? "Season Cumulative"
        : game
        ? `${game.date} ${game.location === "away" ? "at" : "vs."} ${game.opponent}`
        : "Unknown scope";

  return {
    mode,
    sampleActive: mode === "sample",
    realGameCount: mode === "real" ? realCharts.length : imported.length,
    scope,
    scopeLabel,
    schedule,
    charting: {
      videoGames: VIDEO_GAME_IDS.length,
      chartedVideoGames: mode === "sample" ? VIDEO_GAME_IDS.length : realCharts.filter((g) => VIDEO_GAME_IDS.includes(g.gameId)).length,
      realCharted: mode === "real" ? realCharts.length : imported.length,
    },
    record:
      mode === "real" && scope === "season" && realSeason
        ? { wins: realSeason.record.wins, losses: realSeason.record.losses }
        : {
            wins: SCHEDULE.filter((g) => g.result === "W").length,
            losses: SCHEDULE.filter((g) => g.result === "L").length,
          },
    overallRecord: {
      wins: SCHEDULE.filter((g) => g.result === "W").length,
      losses: SCHEDULE.filter((g) => g.result === "L").length,
    },
    videoRecord: realSeason
      ? {
          wins: realSeason.record.wins,
          losses: realSeason.record.losses,
          home: `${realSeason.record.homeWins}-${realSeason.record.homeLosses}`,
          road: `${realSeason.record.roadWins}-${realSeason.record.roadLosses}`,
        }
      : { wins: 12, losses: 1, home: "10-0", road: "2-1" },
    provenance: provenance
      ? {
          label: provenance.label,
          videoRecord: provenance.videoRecord,
          overallRecord: provenance.overallRecord,
          byuPts: provenance.byuPts,
          oppPts: provenance.oppPts,
          visiblePlayerPts: provenance.visiblePlayerPts,
          preVideoPts: provenance.preVideoPts,
          visibleMinutes: provenance.visibleMinutes,
          preVideoMinutes: provenance.preVideoMinutes,
          totalMinutes: provenance.totalMinutes,
        }
      : null,
    preVideoNote: gameChart?.notes ?? (scope === "season" && mode === "real" ? "Games 8 and 9 include 6 documented pre-video points that are not attributed to a player." : null),
    emptyReason,
    team,
    kpis: team
      ? {
          ortg: official?.ortg ?? rating(pts, poss),
          drtg: official?.drtg ?? rating(oppPts, oppPoss),
          net: official?.net ?? (official?.ortg ?? rating(pts, poss)) - (official?.drtg ?? rating(oppPts, oppPoss)),
          pace: official?.pace ?? team.pace,
          efg: efg(fgm, threePm, fga),
          ts: ts(pts, fga, fta),
          ppp: official?.ppp ?? (poss ? pts / poss : 0),
          pts,
          oppPts,
        }
      : null,
    players: players.sort((a, b) => b.box.pts - a.box.pts),
    shots,
    zones: seasonRollup?.zones ?? charts[0]?.zones ?? zonesFromShots(shots),
    playTypes: seasonRollup?.playTypes ?? (charts.length === 1 ? charts[0]!.playTypes : mergePlayTypes(charts)),
    shotContext: seasonRollup?.shotContext ?? mergeShotContext(charts),
    lineups: seasonRollup?.lineups ?? (charts.length === 1 ? charts[0]!.lineups : mergeLineups(charts)),
    onOff,
    pairwise: seasonRollup?.pairwise ?? (charts.length === 1 ? charts[0]!.pairwise : mergePairwise(charts)),
    timeouts,
    timeoutKpis: seasonRollup?.timeoutKpis ?? (charts.length === 1 ? charts[0]!.timeoutKpis ?? (timeouts.length ? timeoutKpis(timeouts) : null) : timeouts.length ? timeoutKpis(timeouts) : null),
  };
}

export function listGamesApi(requestedMode?: string | null) {
  const dash = buildDashboard("season", requestedMode);
  return {
    mode: dash.mode,
    sampleActive: dash.sampleActive,
    realGameCount: dash.realGameCount,
    games: dash.schedule,
  };
}

// silence unused type imports used only for documentation of merge helpers
export type { BoxScore, ClutchSplit, DriveSplit };
