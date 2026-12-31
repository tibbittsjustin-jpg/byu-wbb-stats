export type DataMode = "sample" | "real";
export type ScopeId = "season" | string;
export type Location = "home" | "away" | "neutral";
export type VideoStatus =
  | "charting_in_progress"
  | "queued"
  | "no_video"
  | "charted"
  | "sample";

export type BroadcastNumber = number | null;
export type ChartedNumber = number | null;

export interface RosterPlayer {
  id: string;
  number: number;
  name: string;
  pos: string;
  classYear: string;
  height: string;
  hometown: string;
}

export interface ScheduleGame {
  id: string;
  date: string;
  opponent: string;
  opponentShort: string;
  location: Location;
  venue: string;
  byuScore: number;
  oppScore: number;
  result: "W" | "L";
  hasFullGameVideo: boolean;
  videoStatus: VideoStatus;
  videoNote: string;
}

export interface BoxScore {
  min: number;
  minSec?: number;
  plusMinus: number;
  dd2: number;
  td3: number;
  pts: number;
  fgm: number;
  fga: number;
  twoPm: number;
  twoPa: number;
  threePm: number;
  threePa: number;
  ftm: number;
  fta: number;
  oreb: number;
  dreb: number;
  reb: number;
  ast: number;
  tov: number;
  tovBadPass: ChartedNumber;
  tovLostBall: ChartedNumber;
  tovOutOfBounds?: ChartedNumber;
  tovTravel: ChartedNumber;
  tovOffFoul: ChartedNumber;
  tov3Sec: ChartedNumber;
  tov5Sec: ChartedNumber;
  tov8Sec: ChartedNumber;
  stl: number;
  blk: number;
  ba: number;
  pf: number;
  shootingFouls: ChartedNumber;
  offensiveFouls: ChartedNumber;
  looseBallFouls?: ChartedNumber;
  fd: number;
  tf: number;
  ff: number;
  gp?: number;
  gs?: number;
}

export interface AdvancedStats {
  usg: number;
  astPct: number;
  tovPct: number;
  orbPct: number;
  drbPct: number;
  trbPct: number;
  stlPct: number;
  blkPct: number;
  ortg: ChartedNumber;
  drtg: ChartedNumber;
  gmsc: ChartedNumber;
  pie: ChartedNumber;
  per: ChartedNumber;
  bpm: ChartedNumber;
  ws: ChartedNumber;
  vorp: ChartedNumber;
  unavailableNote?: string;
}

export interface HustleStats {
  deflections: ChartedNumber;
  looseBalls?: ChartedNumber;
  looseBallsOff: ChartedNumber;
  looseBallsDef: ChartedNumber;
  chargesDrawn: ChartedNumber;
  screenAssists: ChartedNumber;
  screenAssistPts: ChartedNumber;
  contested2: ChartedNumber;
  contested3: ChartedNumber;
  boxOuts?: ChartedNumber;
  boxOutsOff: ChartedNumber;
  boxOutsDef: ChartedNumber;
  floorBurns: ChartedNumber;
  dives?: ChartedNumber;
}

export interface DriveSplit {
  drives: ChartedNumber;
  pts: ChartedNumber;
  fgm: ChartedNumber;
  fga: ChartedNumber;
  ftm: ChartedNumber;
  fta: ChartedNumber;
  passes: ChartedNumber;
  ast: ChartedNumber;
  tov: ChartedNumber;
  foulsDrawn: ChartedNumber;
}

export interface TouchStats {
  touches: ChartedNumber;
  frontcourtTouches: ChartedNumber;
  paintTouches: ChartedNumber;
  elbowTouches: ChartedNumber;
  postTouches: ChartedNumber;
  timeOfPossSec: ChartedNumber;
  avgDribblesPerTouch: ChartedNumber;
  pts: ChartedNumber;
}

export interface PassingStats {
  passesMade: ChartedNumber;
  passesReceived: ChartedNumber;
  potentialAst: ChartedNumber;
  secondaryAst: ChartedNumber;
  hockeyAst: ChartedNumber;
  ftAst: ChartedNumber;
  astPtsCreated: ChartedNumber;
  astRim: ChartedNumber;
  astMid: ChartedNumber;
  astCorner3: ChartedNumber;
  astAtb3: ChartedNumber;
  assistedFgm?: ChartedNumber;
  unassistedFgm?: ChartedNumber;
  assisted3pm?: ChartedNumber;
  unassisted3pm?: ChartedNumber;
}

export interface DefenseZone {
  dfgm: ChartedNumber;
  dfga: ChartedNumber;
  oppFgPct: ChartedNumber;
}

export interface PlayTypeDefense {
  poss: ChartedNumber;
  pts: ChartedNumber;
  fgm: ChartedNumber;
  fga: ChartedNumber;
  tov: ChartedNumber;
}

export interface DefenseStats {
  overall: DefenseZone;
  three: DefenseZone;
  two: DefenseZone;
  rim: DefenseZone;
  paint: DefenseZone;
  perimeter: DefenseZone;
  iso: PlayTypeDefense;
  pnrBh: PlayTypeDefense;
  pnrScreenNav: ChartedNumber;
  pnrRoll: PlayTypeDefense;
  post: PlayTypeDefense;
  spotUp: PlayTypeDefense;
  stealsOnBall: ChartedNumber;
  stealsPassingLane: ChartedNumber;
  blocksRim: ChartedNumber;
  blocksJump: ChartedNumber;
  blocksRetained: ChartedNumber;
  blocksOob: ChartedNumber;
  blowbysAllowed: ChartedNumber;
  foulsShooting: ChartedNumber;
  foulsReach: ChartedNumber;
  foulsOffBall: ChartedNumber;
  foulsLooseBall: ChartedNumber;
  foulsChargeTaken: ChartedNumber;
}

export interface ReboundStats {
  contestedOff: number;
  contestedDef: number;
  uncontestedOff: number;
  uncontestedDef: number;
  chancesOff: ChartedNumber;
  chancesDef: ChartedNumber;
  deferredOff: ChartedNumber;
  deferredDef: ChartedNumber;
  avgDistanceFt: BroadcastNumber;
  boxOuts?: ChartedNumber;
  boxOutsOff: ChartedNumber;
  boxOutsDef: ChartedNumber;
  teamRebounds: ChartedNumber;
}

export interface ClutchSplit {
  pts: ChartedNumber;
  fgm: ChartedNumber;
  fga: ChartedNumber;
  threePm: ChartedNumber;
  threePa: ChartedNumber;
  ftm: ChartedNumber;
  fta: ChartedNumber;
  ast: ChartedNumber;
  tov: ChartedNumber;
  stl: ChartedNumber;
  blk: ChartedNumber;
  plusMinus: ChartedNumber;
  reb?: ChartedNumber;
  sec?: ChartedNumber;
}

export interface ConditioningStats {
  distanceMiles: BroadcastNumber;
  distanceFeet: BroadcastNumber;
  avgSpeedMph: BroadcastNumber;
  maxSpeedMph: BroadcastNumber;
  sprintCount: BroadcastNumber;
}

export interface PlayerChart {
  playerId: string;
  starter: boolean;
  box: BoxScore;
  advanced: AdvancedStats;
  hustle: HustleStats;
  touches: TouchStats;
  drives: {
    overall: DriveSplit;
    left: DriveSplit;
    right: DriveSplit;
    finishLeft?: { fgm: ChartedNumber; fga: ChartedNumber };
    finishRight?: { fgm: ChartedNumber; fga: ChartedNumber };
  };
  passing: PassingStats;
  defense: DefenseStats;
  rebounding: ReboundStats;
  clutchLast5: ClutchSplit;
  clutchLast2: ClutchSplit;
  onCourt: { min: ChartedNumber; ortg: ChartedNumber; drtg: ChartedNumber; net?: ChartedNumber };
  offCourt: { min: ChartedNumber; ortg: ChartedNumber; drtg: ChartedNumber; net?: ChartedNumber };
  conditioning: ConditioningStats;
}

export interface CoverageSplit {
  poss: number;
  ptsAllowed: number;
}

export interface TeamChart {
  byuPts?: number;
  possessions: number;
  oppPossessions: number;
  pace: number;
  ortg?: number;
  drtg?: number;
  netrtg?: number;
  ppp?: number;
  pitp: number;
  secondChance: number;
  fastBreak: number;
  ptsOffTov: number;
  benchPts: number;
  starterPts?: number;
  biggestLead: number;
  biggestDeficit?: number;
  biggestRun: number;
  leadChanges: number;
  timesTied: number;
  timeLeadingSec: number;
  timeTrailingSec: number;
  timeTiedSec?: number;
  teamReb: number;
  teamTov: number;
  timeoutsUsed: number;
  timeoutsRemaining: ChartedNumber;
  challengesWon: ChartedNumber;
  challengesLost: ChartedNumber;
  jumpBallsWon: number;
  jumpBallsLost: number;
  fgm?: number;
  fga?: number;
  threePm?: number;
  threePa?: number;
  ftm?: number;
  fta?: number;
  visiblePts?: number;
  preVideoPts?: number;
  preVideoOppPts?: number;
  possessionNote?: string | null;
  oppFgm: number;
  oppFga: number;
  opp3pm: number;
  opp3pa: number;
  oppFtm: number;
  oppFta: number;
  oppOreb: number;
  oppDreb: number;
  oppTov: number;
  oppPts: number;
  coverage: {
    man: CoverageSplit;
    zone23: CoverageSplit;
    zone32: CoverageSplit;
    zone131: CoverageSplit;
    press: CoverageSplit;
    switch: CoverageSplit;
    drop: CoverageSplit;
    blitz: CoverageSplit;
  } | null;
}

export interface ShotEvent {
  id: string;
  playerId: string | null;
  zone: string;
  made: boolean;
  assisted: boolean;
  assistedBy?: string | null;
  shotType: string;
  contested?: boolean | null;
  driveHand?: string | null;
  finishHand?: string | null;
  dribbles: ChartedNumber;
  touchTimeSec: ChartedNumber;
  defenderDistanceFt: BroadcastNumber;
  shotClock: ChartedNumber;
  playType: string;
  quarter?: number;
  elapsedSec?: number;
}

export interface PlayTypeRow {
  key: string;
  label: string;
  group: string;
  poss: number;
  pts: number;
  fgm: number;
  fga: number;
  tov: number;
  fta: number;
  fg3m?: number;
  scores: ChartedNumber;
}

export interface ShotContextBucket {
  key: string;
  label: string;
  fgm: number;
  fga: number;
  threePm: number;
  threePa: number;
}

export interface ShotContext {
  shotTypes: ShotContextBucket[];
  assisted: {
    twoPmAssisted: number;
    twoPm: number;
    threePmAssisted: number;
    threePm: number;
    assistedFgm: number;
    assistedFga: ChartedNumber;
    unassistedFgm: number;
    unassistedFga: ChartedNumber;
  };
  dribbles: ShotContextBucket[];
  touchTime: ShotContextBucket[];
  defenderDistance: ShotContextBucket[] | null;
  shotClock: ShotContextBucket[];
  unavailable?: string[];
}

export interface LineupRow {
  playerIds: string[];
  min: number;
  minSec?: number;
  minLabel?: string;
  pts: number;
  oppPts: number;
  poss: ChartedNumber;
  oppPoss: ChartedNumber;
  ortg?: ChartedNumber;
  drtg?: ChartedNumber;
  netrtg?: ChartedNumber;
  fgm: number;
  fga: number;
  threePm: number;
  threePa: number;
  efg?: ChartedNumber;
  rimFga: ChartedNumber;
  midFga: ChartedNumber;
  threeFga: number;
  plusMinus?: number;
}

export interface OnOffTeammate {
  teammateId: string;
  minOn: number;
  minOff: number;
  fgaOn: number;
  fgaOff: number;
  threePaOn: number;
  threePaOff: number;
  ptsOn: number;
  ptsOff: number;
  fgmOn: number;
  fgmOff: number;
  threePmOn: ChartedNumber;
  threePmOff: ChartedNumber;
  astOn: ChartedNumber;
  astOff: ChartedNumber;
  tovOn: ChartedNumber;
  tovOff: ChartedNumber;
  fgaPerMinOn?: ChartedNumber;
  fgaPerMinOff?: ChartedNumber;
  deltaFgaPerMin?: ChartedNumber;
  threePaPerMinOn?: ChartedNumber;
  threePaPerMinOff?: ChartedNumber;
  ptsPerMinOn?: ChartedNumber;
  ptsPerMinOff?: ChartedNumber;
  fgPctOn?: ChartedNumber;
  fgPctOff?: ChartedNumber;
  efgPctOn?: ChartedNumber;
  efgPctOff?: ChartedNumber;
  astPerMinOn?: ChartedNumber;
  astPerMinOff?: ChartedNumber;
  tovPerMinOn?: ChartedNumber;
  tovPerMinOff?: ChartedNumber;
}

export interface OnOffAnchor {
  anchorId: string;
  teammates: OnOffTeammate[];
}

export interface PairwiseRow {
  playerA: string;
  playerB: string;
  minTogether: number;
  fgaA: ChartedNumber;
  fgaB: ChartedNumber;
  fgaPerMinWith?: ChartedNumber;
  fgaPerMinWithout?: ChartedNumber;
  deltaFgaPerMin?: ChartedNumber;
}

export interface TimeoutEvent {
  id: string;
  quarter: number;
  gameClock: string;
  scoreByu: ChartedNumber;
  scoreOpp: ChartedNumber;
  videoTimestamp: string;
  calledBy: "BYU" | "Opponent" | "Media";
  timeoutType: "full" | "30s" | "media" | null;
  byuOnOffense: boolean;
  hasOffensiveAto?: boolean;
  hasDefensiveAto?: boolean;
  offensiveOutcome: string | null;
  offensivePoints: ChartedNumber;
  offensiveFgm: ChartedNumber;
  offensiveFga: ChartedNumber;
  offensiveTov: ChartedNumber;
  defensiveStop: boolean | null;
  pointsAllowed: ChartedNumber;
  defensiveOutcome?: string | null;
  oppPoss: number;
  offPoss?: number;
}

export interface GameChart {
  schemaVersion: "1.0.0";
  gameId: string;
  date: string;
  opponent: string;
  location: Location;
  byuScore: number;
  oppScore: number;
  source: "wbball-video-chart" | "sample-preview";
  chartedAt: string;
  notes?: string;
  wbballGameId?: string;
  preVideo?: Record<string, unknown> | null;
  official?: {
    pts: number;
    oppPts: number;
    ortg: number;
    drtg: number;
    net: number;
    pace: number;
    ppp: number;
    visiblePts?: number;
    preVideoPts?: number;
    preVideoOppPts?: number;
  };
  zones?: ZoneSummary[];
  timeoutKpis?: DashboardPayloadTimeoutKpis;
  team: TeamChart;
  players: PlayerChart[];
  shots: ShotEvent[];
  playTypes: PlayTypeRow[];
  shotContext: ShotContext;
  lineups: LineupRow[];
  onOff: OnOffAnchor[];
  pairwise: PairwiseRow[];
  timeouts: TimeoutEvent[];
}

export interface StoredGame {
  gameId: string;
  importedAt: string;
  chart: GameChart;
}

export interface ZoneSummary {
  zone: string;
  label: string;
  fgm: number;
  fga: number;
  three: boolean;
}

export interface AggregatedPlayer extends PlayerChart {
  name: string;
  number: number;
  pos: string;
  classYear: string;
  games: number;
  fgPct: number;
  twoPct: number;
  threePct: number;
  ftPct: number;
  efg: number;
  ts: number;
  ftr: number;
  threePar: number;
  astTo: number;
  foulsPerMin: number;
  netRtg: number;
  avgSecPerTouch: number;
  ptsPerTouch: number;
  drivePtsPct: number;
}

export interface DashboardPayload {
  mode: DataMode;
  sampleActive: boolean;
  realGameCount: number;
  scope: ScopeId;
  scopeLabel: string;
  schedule: Array<
    ScheduleGame & {
      charted: boolean;
      dataSource: "sample" | "real" | "none";
    }
  >;
  charting: {
    videoGames: number;
    chartedVideoGames: number;
    realCharted: number;
  };
  record: { wins: number; losses: number };
  overallRecord?: { wins: number; losses: number };
  videoRecord?: { wins: number; losses: number; home: string; road: string };
  provenance?: {
    label: string;
    videoRecord: string;
    overallRecord: string;
    byuPts: number;
    oppPts: number;
    visiblePlayerPts: number;
    preVideoPts: number;
    visibleMinutes: string;
    preVideoMinutes: string;
    totalMinutes: string;
  } | null;
  preVideoNote?: string | null;
  emptyReason: string | null;
  team: TeamChart | null;
  kpis: {
    ortg: number;
    drtg: number;
    net: number;
    pace: number;
    efg: number;
    ts: number;
    ppp: number;
    pts: number;
    oppPts: number;
  } | null;
  players: AggregatedPlayer[];
  shots: ShotEvent[];
  zones: ZoneSummary[];
  playTypes: PlayTypeRow[];
  shotContext: ShotContext | null;
  lineups: LineupRow[];
  onOff: OnOffAnchor[];
  pairwise: PairwiseRow[];
  timeouts: Array<TimeoutEvent & { gameId: string; opponent: string; date: string }>;
  timeoutKpis: DashboardPayloadTimeoutKpis | null;
}

export interface DashboardPayloadTimeoutKpis {
  total: number;
  byu: ChartedNumber;
  opponent: ChartedNumber;
  media: ChartedNumber;
  offensiveAtoPts: number;
  offensiveAtoPoss?: number;
  offensiveAtoPpp: number;
  offensiveAtoFg: ChartedNumber;
  offensiveAtoTov: ChartedNumber;
  defensiveStopRate: number;
  defensiveStops?: number;
  defensivePoss?: number;
  pointsAllowed: number;
  opponentPpp: number;
}
