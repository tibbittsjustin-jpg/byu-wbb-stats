import { PLAY_TYPE_DEFS, ROSTER, ROSTER_BY_ID, SCHEDULE, SHOT_ZONES, VIDEO_GAME_IDS } from "../constants";
import { gameScore, pct, possessions } from "../formulas";
import { clamp, hashSeed, mulberry32, pick, randInt } from "../rng";
import type {
  BoxScore,
  ClutchSplit,
  DriveSplit,
  GameChart,
  LineupRow,
  OnOffAnchor,
  PairwiseRow,
  PlayTypeRow,
  PlayerChart,
  ScheduleGame,
  ShotEvent,
  TeamChart,
  TimeoutEvent,
} from "../types";
import { buildShotContext } from "../shot-context";
import { IDAHO_STATE_BOX, PROFILES, type PlayerProfile } from "./profiles";

const SHOT_TYPES_RIM = ["layup_right", "layup_left", "layup_driving", "layup_standing", "layup_reverse", "finger_roll", "dunk", "tip_in"];
const SHOT_TYPES_PAINT = ["floater", "hook", "layup_driving", "jump_pullup"];
const SHOT_TYPES_MID = ["jump_pullup", "jump_cs", "fadeaway", "turnaround", "bank", "hook"];
const SHOT_TYPES_THREE = ["jump_cs", "jump_pullup", "step_back", "side_step", "fadeaway"];

function emptyClutch(): ClutchSplit {
  return { pts: 0, fgm: 0, fga: 0, threePm: 0, threePa: 0, ftm: 0, fta: 0, ast: 0, tov: 0, stl: 0, blk: 0, plusMinus: 0 };
}

function profileFor(id: string): PlayerProfile {
  return PROFILES.find((p) => p.id === id) ?? PROFILES[PROFILES.length - 1]!;
}

function distribute(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const raw = weights.map((w) => (w / sum) * total);
  const ints = raw.map((n) => Math.floor(n));
  let remain = total - ints.reduce((a, b) => a + b, 0);
  const order = raw
    .map((n, i) => ({ i, frac: n - Math.floor(n) }))
    .sort((a, b) => b.frac - a.frac);
  for (const item of order) {
    if (remain <= 0) break;
    ints[item.i] += 1;
    remain -= 1;
  }
  return ints;
}

function idahoBox(game: ScheduleGame): PlayerChart[] | null {
  if (game.id !== "2026-11-03-idaho-state") return null;
  return ROSTER.map((player) => {
    const raw = IDAHO_STATE_BOX[player.id];
    if (!raw) {
      return buildPlayerFromBox(player.id, game, emptyBox(), false, mulberry32(hashSeed(game.id + player.id)));
    }
    const twoPm = raw.fgm - raw.threePm;
    const twoPa = raw.fga - raw.threePa;
    const box: BoxScore = {
      min: raw.min,
      plusMinus: Math.round((game.byuScore - game.oppScore) * (raw.min / 40) * 0.7),
      dd2: raw.pts >= 10 && raw.oreb + raw.dreb >= 10 ? 1 : 0,
      td3: 0,
      pts: raw.pts,
      fgm: raw.fgm,
      fga: raw.fga,
      twoPm,
      twoPa,
      threePm: raw.threePm,
      threePa: raw.threePa,
      ftm: raw.ftm,
      fta: raw.fta,
      oreb: raw.oreb,
      dreb: raw.dreb,
      reb: raw.oreb + raw.dreb,
      ast: raw.ast,
      tov: raw.tov,
      tovBadPass: Math.ceil(raw.tov * 0.4),
      tovLostBall: Math.floor(raw.tov * 0.3),
      tovTravel: raw.tov > 2 ? 1 : 0,
      tovOffFoul: 0,
      tov3Sec: 0,
      tov5Sec: 0,
      tov8Sec: 0,
      stl: raw.stl,
      blk: raw.blk,
      ba: randInt(mulberry32(hashSeed(player.id + "ba")), 0, 2),
      pf: raw.pf,
      shootingFouls: Math.max(0, raw.pf - 1),
      offensiveFouls: raw.pf > 3 ? 1 : 0,
      fd: randInt(mulberry32(hashSeed(player.id + "fd")), 0, 4),
      tf: 0,
      ff: 0,
    };
    return buildPlayerFromBox(player.id, game, box, raw.starter, mulberry32(hashSeed(game.id + player.id)));
  });
}

function emptyBox(): BoxScore {
  return {
    min: 0, plusMinus: 0, dd2: 0, td3: 0, pts: 0, fgm: 0, fga: 0, twoPm: 0, twoPa: 0, threePm: 0, threePa: 0,
    ftm: 0, fta: 0, oreb: 0, dreb: 0, reb: 0, ast: 0, tov: 0, tovBadPass: 0, tovLostBall: 0, tovTravel: 0,
    tovOffFoul: 0, tov3Sec: 0, tov5Sec: 0, tov8Sec: 0, stl: 0, blk: 0, ba: 0, pf: 0, shootingFouls: 0,
    offensiveFouls: 0, fd: 0, tf: 0, ff: 0,
  };
}

function generateBoxes(game: ScheduleGame, rand: () => number): PlayerChart[] {
  const idaho = idahoBox(game);
  if (idaho) return idaho.filter((p) => p.box.min > 0);

  const available = PROFILES.filter((p) => !(p.sitGames ?? []).includes(game.id));
  const minutes = distribute(
    200,
    available.map((p) => p.mpg * (0.85 + rand() * 0.3)),
  );
  const pts = distribute(
    game.byuScore,
    available.map((p, i) => Math.max(0.2, p.ppg * (minutes[i]! / Math.max(1, p.mpg)))),
  );

  return available.map((profile, i) => {
    const min = Math.max(1, minutes[i]!);
    const targetPts = pts[i]!;
    const fga = Math.max(targetPts > 0 ? 1 : 0, Math.round(profile.fga * (min / Math.max(1, profile.mpg)) * (0.85 + rand() * 0.3)));
    const threePa = Math.min(fga, Math.round(profile.threePa * (min / Math.max(1, profile.mpg))));
    const twoPa = Math.max(0, fga - threePa);
    const threePm = Math.min(threePa, Math.round(threePa * clamp(profile.threePct + (rand() - 0.5) * 0.12, 0, 0.7)));
    let twoPm = Math.min(twoPa, Math.round(twoPa * clamp(profile.fg + 0.08 + (rand() - 0.5) * 0.1, 0.2, 0.85)));
    const ftmTarget = Math.max(0, targetPts - (twoPm * 2 + threePm * 3));
    const fta = Math.min(Math.max(ftmTarget, Math.round(ftmTarget / Math.max(0.5, profile.ftPct))), Math.max(2, Math.round(min / 3)));
    const ftm = Math.min(fta, ftmTarget);
    let ptsNow = twoPm * 2 + threePm * 3 + ftm;
    while (ptsNow + 2 <= targetPts && twoPm < twoPa) {
      twoPm += 1;
      ptsNow += 2;
    }
    while (ptsNow > targetPts + 1 && twoPm > 0) {
      twoPm -= 1;
      ptsNow -= 2;
    }
    const fgm = twoPm + threePm;
    const oreb = Math.round(profile.rpg * 0.28 * (min / Math.max(1, profile.mpg)));
    const dreb = Math.max(0, Math.round(profile.rpg * (min / Math.max(1, profile.mpg))) - oreb);
    const ast = Math.round(profile.apg * (min / Math.max(1, profile.mpg)) * (0.8 + rand() * 0.4));
    const tov = Math.round(profile.tpg * (min / Math.max(1, profile.mpg)) * (0.7 + rand() * 0.5));
    const stl = Math.round(profile.spg * (min / Math.max(1, profile.mpg)));
    const blk = Math.round(profile.bpg * (min / Math.max(1, profile.mpg)));
    const pf = randInt(rand, 0, min > 24 ? 3 : min > 10 ? 2 : 1);
    const box: BoxScore = {
      min,
      plusMinus: Math.round((game.byuScore - game.oppScore) * (min / 40) * (0.5 + rand() * 0.6)),
      dd2: ptsNow >= 10 && oreb + dreb >= 10 ? 1 : ptsNow >= 10 && ast >= 10 ? 1 : 0,
      td3: ptsNow >= 10 && oreb + dreb >= 10 && ast >= 10 ? 1 : 0,
      pts: ptsNow,
      fgm,
      fga,
      twoPm,
      twoPa,
      threePm,
      threePa,
      ftm,
      fta,
      oreb,
      dreb,
      reb: oreb + dreb,
      ast,
      tov,
      tovBadPass: Math.round(tov * 0.45),
      tovLostBall: Math.round(tov * 0.3),
      tovTravel: tov > 2 ? 1 : 0,
      tovOffFoul: tov > 3 ? 1 : 0,
      tov3Sec: 0,
      tov5Sec: 0,
      tov8Sec: 0,
      stl,
      blk,
      ba: randInt(rand, 0, 2),
      pf,
      shootingFouls: Math.max(0, pf - 1),
      offensiveFouls: pf > 3 ? 1 : 0,
      fd: randInt(rand, 0, 5),
      tf: 0,
      ff: 0,
    };
    return buildPlayerFromBox(profile.id, game, box, profile.starterGames.includes(game.id), rand);
  });
}

function buildPlayerFromBox(
  playerId: string,
  game: ScheduleGame,
  box: BoxScore,
  starter: boolean,
  rand: () => number,
): PlayerChart {
  const profile = profileFor(playerId);
  const min = box.min;
  const teamPoss = 70;
  const ortg = clamp(98 + (box.pts / Math.max(8, min)) * 18 + box.ast * 0.4 - box.tov * 0.5, 88, 128);
  const drtg = clamp(92 + rand() * 10 - box.stl * 1.2 - box.blk * 1.4, 78, 112);
  const drives = Math.round((playerId === "gibb" || playerId === "hamlin" || playerId === "benally" ? 8 : 3) * (min / 28) * (0.8 + rand() * 0.4));
  const leftDrives = Math.round(drives * (0.4 + rand() * 0.2));
  const makeDrive = (count: number): DriveSplit => {
    const fga = Math.round(count * 0.45);
    const fgm = Math.round(fga * 0.48);
    const fta = Math.round(count * 0.18);
    const ftm = Math.round(fta * 0.7);
    return {
      drives: count,
      pts: fgm * 2 + ftm,
      fgm,
      fga,
      ftm,
      fta,
      passes: Math.round(count * 0.32),
      ast: Math.round(count * 0.12),
      tov: Math.round(count * 0.08),
      foulsDrawn: Math.round(count * 0.14),
    };
  };
  const touches = Math.round(min * (2.1 + profile.usage * 4));
  const clutch = (scale: number): ClutchSplit => ({
    pts: Math.round(box.pts * scale),
    fgm: Math.round(box.fgm * scale),
    fga: Math.max(Math.round(box.fga * scale), Math.round(box.fgm * scale)),
    threePm: Math.round(box.threePm * scale),
    threePa: Math.max(Math.round(box.threePa * scale), Math.round(box.threePm * scale)),
    ftm: Math.round(box.ftm * scale),
    fta: Math.max(Math.round(box.fta * scale), Math.round(box.ftm * scale)),
    ast: Math.round(box.ast * scale),
    tov: Math.round(box.tov * scale),
    stl: Math.round(box.stl * scale),
    blk: Math.round(box.blk * scale),
    plusMinus: Math.round(box.plusMinus * scale),
  });

  return {
    playerId,
    starter,
    box,
    advanced: {
      usg: profile.usage * 100,
      astPct: clamp(box.ast / Math.max(1, teamPoss * (min / 40)) * 100, 0, 55),
      tovPct: pct(box.tov, box.fga + 0.44 * box.fta + box.tov) * 100,
      orbPct: clamp((box.oreb / Math.max(1, min)) * 18, 0, 22),
      drbPct: clamp((box.dreb / Math.max(1, min)) * 22, 0, 32),
      trbPct: clamp((box.reb / Math.max(1, min)) * 20, 0, 28),
      stlPct: clamp((box.stl / Math.max(1, min)) * 28, 0, 8),
      blkPct: clamp((box.blk / Math.max(1, min)) * 30, 0, 10),
      ortg: roundSafe(ortg),
      drtg: roundSafe(drtg),
      gmsc: roundSafe(gameScore(box)),
      pie: clamp(8 + box.pts * 0.4 + box.reb * 0.3 + box.ast * 0.3, 2, 28),
      per: clamp(8 + box.pts * 0.45 + box.reb * 0.25 + box.ast * 0.3 - box.tov * 0.4, 4, 34),
      bpm: clamp((box.plusMinus / Math.max(8, min)) * 12 + (box.pts - 8) * 0.15, -8, 12),
      ws: clamp(box.pts / 40 + box.reb / 80, 0, 0.4),
      vorp: clamp(box.pts / 180, 0, 0.2),
    },
    hustle: {
      deflections: Math.round(box.stl * 1.8 + min * 0.08),
      looseBallsOff: Math.round(box.oreb * 0.35),
      looseBallsDef: Math.round(box.dreb * 0.2 + box.stl * 0.3),
      chargesDrawn: rand() > 0.82 ? 1 : 0,
      screenAssists: playerId === "yussuf" || playerId === "traore" || playerId === "taylor" ? randInt(rand, 1, 4) : randInt(rand, 0, 2),
      screenAssistPts: randInt(rand, 0, 6),
      contested2: randInt(rand, 1, 6),
      contested3: randInt(rand, 1, 7),
      boxOutsOff: Math.round(box.oreb * 0.8),
      boxOutsDef: Math.round(box.dreb * 0.7),
      floorBurns: rand() > 0.7 ? 1 : 0,
    },
    touches: {
      touches,
      frontcourtTouches: Math.round(touches * 0.78),
      paintTouches: Math.round(touches * (profile.fg > 0.55 ? 0.28 : 0.12)),
      elbowTouches: Math.round(touches * 0.08),
      postTouches: Math.round(touches * (profile.id === "yussuf" || profile.id === "traore" || profile.id === "taylor" ? 0.18 : 0.05)),
      timeOfPossSec: Math.round(touches * (1.8 + rand())),
      avgDribblesPerTouch: roundSafe(0.6 + profile.usage * 4),
      pts: box.pts,
    },
    drives: {
      overall: makeDrive(drives),
      left: makeDrive(leftDrives),
      right: makeDrive(Math.max(0, drives - leftDrives)),
    },
    passing: {
      passesMade: Math.round(touches * 0.62),
      passesReceived: Math.round(touches * 0.7),
      potentialAst: box.ast + randInt(rand, 1, 4),
      secondaryAst: randInt(rand, 0, 2),
      hockeyAst: rand() > 0.75 ? 1 : 0,
      ftAst: randInt(rand, 0, 2),
      astPtsCreated: box.ast * 2 + randInt(rand, 0, 3),
      astRim: Math.round(box.ast * 0.4),
      astMid: Math.round(box.ast * 0.15),
      astCorner3: Math.round(box.ast * 0.15),
      astAtb3: Math.max(0, box.ast - Math.round(box.ast * 0.7)),
    },
    defense: {
      overall: zoneDef(rand, 8 + min / 6, 0.38),
      three: zoneDef(rand, 3 + min / 12, 0.32),
      two: zoneDef(rand, 4 + min / 10, 0.44),
      rim: zoneDef(rand, 1 + min / 18, 0.52),
      paint: zoneDef(rand, 2 + min / 14, 0.46),
      perimeter: zoneDef(rand, 3 + min / 12, 0.34),
      iso: playDef(rand, 2),
      pnrBh: playDef(rand, 4),
      pnrScreenNav: randInt(rand, 2, 9),
      pnrRoll: playDef(rand, 2),
      post: playDef(rand, 2),
      spotUp: playDef(rand, 3),
      stealsOnBall: Math.round(box.stl * 0.45),
      stealsPassingLane: Math.max(0, box.stl - Math.round(box.stl * 0.45)),
      blocksRim: Math.round(box.blk * 0.7),
      blocksJump: Math.max(0, box.blk - Math.round(box.blk * 0.7)),
      blocksRetained: Math.round(box.blk * 0.6),
      blocksOob: Math.max(0, box.blk - Math.round(box.blk * 0.6)),
      blowbysAllowed: randInt(rand, 0, 3),
      foulsShooting: box.shootingFouls,
      foulsReach: randInt(rand, 0, 2),
      foulsOffBall: randInt(rand, 0, 1),
      foulsLooseBall: randInt(rand, 0, 1),
      foulsChargeTaken: rand() > 0.9 ? 1 : 0,
    },
    rebounding: {
      contestedOff: Math.round(box.oreb * 0.45),
      contestedDef: Math.round(box.dreb * 0.4),
      uncontestedOff: Math.max(0, box.oreb - Math.round(box.oreb * 0.45)),
      uncontestedDef: Math.max(0, box.dreb - Math.round(box.dreb * 0.4)),
      chancesOff: box.oreb + randInt(rand, 1, 4),
      chancesDef: box.dreb + randInt(rand, 1, 5),
      deferredOff: randInt(rand, 0, 2),
      deferredDef: randInt(rand, 0, 2),
      avgDistanceFt: null,
      boxOutsOff: Math.round(box.oreb * 0.8),
      boxOutsDef: Math.round(box.dreb * 0.7),
      teamRebounds: randInt(rand, 0, 1),
    },
    clutchLast5: min > 8 ? clutch(0.12) : emptyClutch(),
    clutchLast2: min > 8 ? clutch(0.05) : emptyClutch(),
    onCourt: { min, ortg: roundSafe(108 + rand() * 10), drtg: roundSafe(78 + rand() * 12) },
    offCourt: { min: Math.max(0, 40 - min), ortg: roundSafe(100 + rand() * 12), drtg: roundSafe(84 + rand() * 12) },
    conditioning: {
      distanceMiles: null,
      distanceFeet: null,
      avgSpeedMph: null,
      maxSpeedMph: null,
      sprintCount: null,
    },
  };
}

function zoneDef(rand: () => number, attempts: number, base: number) {
  const dfga = Math.max(1, Math.round(attempts));
  const dfgm = Math.round(dfga * clamp(base + (rand() - 0.5) * 0.1, 0.15, 0.7));
  return { dfgm, dfga, oppFgPct: pct(dfgm, dfga) };
}

function playDef(rand: () => number, poss: number) {
  const p = Math.max(1, poss + randInt(rand, 0, 2));
  const fga = Math.max(1, p - randInt(rand, 0, 1));
  const fgm = Math.round(fga * 0.4);
  return { poss: p, pts: fgm * 2, fgm, fga, tov: randInt(rand, 0, 1) };
}

function roundSafe(n: number): number {
  return Math.round(n * 10) / 10;
}

function generateShots(players: PlayerChart[], gameId: string, rand: () => number): ShotEvent[] {
  const shots: ShotEvent[] = [];
  for (const player of players) {
    const zonesTwo = SHOT_ZONES.filter((z) => !z.three).map((z) => z.id);
    const zonesThree = SHOT_ZONES.filter((z) => z.three).map((z) => z.id);
    const twoMakesLeft = { n: player.box.twoPm };
    const threeMakesLeft = { n: player.box.threePm };
    for (let i = 0; i < player.box.twoPa; i += 1) {
      const made = twoMakesLeft.n > 0 && (i < player.box.twoPm || rand() > 0.55);
      if (made) twoMakesLeft.n -= 1;
      const zone = pick(rand, player.playerId === "yussuf" || player.playerId === "traore" || player.playerId === "notoa" ? ["ra_left", "ra_straight", "ra_right", "paint_left", "paint_mid", "paint_right"] : zonesTwo);
      shots.push(makeShot(`${gameId}-${player.playerId}-2-${i}`, player, zone, made, false, rand));
    }
    for (let i = 0; i < player.box.threePa; i += 1) {
      const made = threeMakesLeft.n > 0 && (i < player.box.threePm || rand() > 0.6);
      if (made) threeMakesLeft.n -= 1;
      shots.push(makeShot(`${gameId}-${player.playerId}-3-${i}`, player, pick(rand, zonesThree), made, true, rand));
    }
  }
  return shots;
}

function makeShot(
  id: string,
  player: PlayerChart,
  zone: string,
  made: boolean,
  three: boolean,
  rand: () => number,
): ShotEvent {
  const types = three ? SHOT_TYPES_THREE : zone.startsWith("ra") ? SHOT_TYPES_RIM : zone.startsWith("paint") ? SHOT_TYPES_PAINT : SHOT_TYPES_MID;
  return {
    id,
    playerId: player.playerId,
    zone,
    made,
    assisted: rand() > 0.46,
    shotType: pick(rand, types),
    dribbles: three ? randInt(rand, 0, 3) : randInt(rand, 0, 8),
    touchTimeSec: randInt(rand, 1, 8),
    defenderDistanceFt: null,
    shotClock: randInt(rand, 2, 24),
    playType: pick(rand, PLAY_TYPE_DEFS.map((p) => p.key)),
  };
}

function generatePlayTypes(game: ScheduleGame, rand: () => number): PlayTypeRow[] {
  return PLAY_TYPE_DEFS.map((def) => {
    const poss = randInt(rand, 2, def.group === "PnR Ball Handler" || def.group === "Spot-Up" || def.group === "Transition" ? 14 : 8);
    const fga = Math.max(1, poss - randInt(rand, 0, 2));
    const fgm = Math.round(fga * (0.38 + rand() * 0.18));
    const scores = Math.min(poss, fgm + randInt(rand, 0, 2));
    return {
      key: def.key,
      label: def.label,
      group: def.group,
      poss,
      pts: Math.round(scores * (2.05 + rand() * 0.4)),
      fgm,
      fga,
      tov: Math.max(0, poss - fga - randInt(rand, 0, 1)),
      fta: randInt(rand, 0, 4),
      scores,
    };
  });
}

function generateTeam(game: ScheduleGame, players: PlayerChart[], rand: () => number): TeamChart {
  const fga = players.reduce((s, p) => s + p.box.fga, 0);
  const oreb = players.reduce((s, p) => s + p.box.oreb, 0);
  const tov = players.reduce((s, p) => s + p.box.tov, 0) + 1;
  const fta = players.reduce((s, p) => s + p.box.fta, 0);
  const poss = possessions(fga, oreb, tov, fta);
  const oppFga = Math.round(52 + rand() * 8);
  const oppOreb = Math.round(7 + rand() * 4);
  const oppTov = Math.round(16 + rand() * 8);
  const oppFta = Math.round(12 + rand() * 6);
  const oppPoss = possessions(oppFga, oppOreb, oppTov, oppFta);
  const coverage = (share: number, pppAllow: number) => {
    const cPoss = Math.max(2, Math.round(oppPoss * share));
    return { poss: cPoss, ptsAllowed: Math.round(cPoss * pppAllow) };
  };
  return {
    possessions: roundSafe(poss),
    oppPossessions: roundSafe(oppPoss),
    pace: roundSafe(((poss + oppPoss) / 2) * (40 / 40)),
    pitp: game.id === "2026-11-03-idaho-state" ? 30 : Math.round(game.byuScore * 0.42),
    secondChance: game.id === "2026-11-03-idaho-state" ? 13 : Math.round(8 + rand() * 8),
    fastBreak: game.id === "2026-11-03-idaho-state" ? 14 : Math.round(6 + rand() * 10),
    ptsOffTov: game.id === "2026-11-03-idaho-state" ? 28 : Math.round(12 + rand() * 12),
    benchPts: game.id === "2026-11-03-idaho-state" ? 25 : Math.round(game.byuScore * 0.32),
    biggestLead: Math.max(4, game.byuScore - game.oppScore + randInt(rand, 0, 8)),
    biggestRun: randInt(rand, 8, 16),
    leadChanges: game.id === "2026-11-03-idaho-state" ? 8 : randInt(rand, 1, 10),
    timesTied: game.id === "2026-11-03-idaho-state" ? 5 : randInt(rand, 1, 8),
    timeLeadingSec: (() => {
      const leading = game.result === "W" ? randInt(rand, 1500, 2000) : randInt(rand, 400, 980);
      return leading;
    })(),
    timeTrailingSec: (() => {
      const trailing = game.result === "W" ? randInt(rand, 80, 360) : randInt(rand, 820, 1300);
      return trailing;
    })(),
    teamReb: game.id === "2026-11-03-idaho-state" ? 2 : randInt(rand, 2, 6),
    teamTov: 1,
    timeoutsUsed: randInt(rand, 2, 4),
    timeoutsRemaining: randInt(rand, 1, 3),
    challengesWon: rand() > 0.7 ? 1 : 0,
    challengesLost: rand() > 0.85 ? 1 : 0,
    jumpBallsWon: rand() > 0.45 ? 1 : 0,
    jumpBallsLost: rand() > 0.45 ? 1 : 0,
    oppFgm: Math.round(game.oppScore * 0.36),
    oppFga,
    opp3pm: Math.round(game.oppScore * 0.1),
    opp3pa: Math.round(oppFga * 0.38),
    oppFtm: Math.round(game.oppScore * 0.16),
    oppFta,
    oppOreb,
    oppDreb: Math.round(20 + rand() * 6),
    oppTov,
    oppPts: game.oppScore,
    coverage: {
      man: coverage(0.46, 0.86),
      zone23: coverage(0.12, 0.92),
      zone32: coverage(0.06, 0.95),
      zone131: coverage(0.04, 0.9),
      press: coverage(0.1, 0.8),
      switch: coverage(0.1, 0.88),
      drop: coverage(0.08, 0.84),
      blitz: coverage(0.04, 0.78),
    },
  };
}

function generateLineups(players: PlayerChart[], game: ScheduleGame, rand: () => number): LineupRow[] {
  const ids = players.filter((p) => p.box.min >= 8).map((p) => p.playerId);
  const rows: LineupRow[] = [];
  const add = (combo: string[], min: number) => {
    const fga = Math.max(2, Math.round(min * 1.5));
    const fgm = Math.round(fga * 0.45);
    const threePa = Math.round(fga * 0.38);
    const threePm = Math.round(threePa * 0.32);
    rows.push({
      playerIds: combo,
      min,
      pts: Math.round(min * (game.byuScore / 40) * (0.85 + rand() * 0.3)),
      oppPts: Math.round(min * (game.oppScore / 40) * (0.85 + rand() * 0.3)),
      poss: Math.max(1, min * 1.7),
      oppPoss: Math.max(1, min * 1.7),
      fgm,
      fga,
      threePm,
      threePa,
      rimFga: Math.round(fga * 0.32),
      midFga: Math.round(fga * 0.22),
      threeFga: threePa,
    });
  };
  for (let i = 0; i < ids.length; i += 1) {
    for (let j = i + 1; j < ids.length; j += 1) {
      add([ids[i]!, ids[j]!], roundSafe(Math.min(players.find((p) => p.playerId === ids[i])!.box.min, players.find((p) => p.playerId === ids[j])!.box.min) * 0.7));
    }
  }
  const starters = players.filter((p) => p.starter).map((p) => p.playerId);
  const rotation = [...players].sort((a, b) => b.box.min - a.box.min).map((p) => p.playerId);
  const combos = (size: number, limit: number) => {
    const pool = rotation.slice(0, Math.min(rotation.length, size + 3));
    const out: string[][] = [];
    const walk = (start: number, acc: string[]) => {
      if (acc.length === size) {
        out.push([...acc]);
        return;
      }
      for (let i = start; i < pool.length; i += 1) walk(i + 1, [...acc, pool[i]!]);
    };
    walk(0, []);
    return out.slice(0, limit);
  };
  for (const combo of combos(3, 10)) add(combo, randInt(rand, 6, 16));
  for (const combo of combos(4, 8)) add(combo, randInt(rand, 4, 12));
  for (const combo of combos(5, 6)) add(combo, randInt(rand, 5, 14));
  if (starters.length >= 5) add(starters.slice(0, 5), randInt(rand, 8, 16));
  return rows;
}

function generateOnOff(players: PlayerChart[], rand: () => number): { onOff: OnOffAnchor[]; pairwise: PairwiseRow[] } {
  const onOff: OnOffAnchor[] = players.map((anchor) => ({
    anchorId: anchor.playerId,
    teammates: players
      .filter((p) => p.playerId !== anchor.playerId)
      .map((mate) => {
        const minOn = roundSafe(Math.min(anchor.box.min, mate.box.min) * (0.55 + rand() * 0.3));
        const minOff = roundSafe(Math.max(0, mate.box.min - minOn));
        const usageDrag = anchor.playerId === "gibb" ? 0.82 : 0.94 + rand() * 0.12;
        const offBoost = anchor.playerId === "gibb" ? 1.16 : 0.96 + rand() * 0.1;
        const threeShift = 0.9 + rand() * 0.25;
        const astShift = 0.88 + rand() * 0.28;
        const fgOn = clamp(per(mate.box.fgm, mate.box.fga) + (rand() - 0.45) * 0.08, 0.15, 0.8);
        const fgOff = clamp(per(mate.box.fgm, mate.box.fga) + (rand() - 0.55) * 0.08, 0.15, 0.8);
        const fgaOn = roundSafe(per(mate.box.fga, mate.box.min) * minOn * usageDrag);
        const fgaOff = roundSafe(per(mate.box.fga, mate.box.min) * minOff * offBoost);
        const threePaOn = roundSafe(per(mate.box.threePa, mate.box.min) * minOn * threeShift);
        const threePaOff = roundSafe(per(mate.box.threePa, mate.box.min) * minOff * (2 - threeShift));
        return {
          teammateId: mate.playerId,
          minOn,
          minOff,
          fgaOn,
          fgaOff,
          threePaOn,
          threePaOff,
          ptsOn: roundSafe(fgaOn * fgOn * 2.1),
          ptsOff: roundSafe(fgaOff * fgOff * 2.1),
          fgmOn: roundSafe(fgaOn * fgOn),
          fgmOff: roundSafe(fgaOff * fgOff),
          threePmOn: roundSafe(threePaOn * clamp(per(mate.box.threePm, mate.box.threePa) + (rand() - 0.5) * 0.08, 0, 0.7)),
          threePmOff: roundSafe(threePaOff * clamp(per(mate.box.threePm, mate.box.threePa) + (rand() - 0.5) * 0.08, 0, 0.7)),
          astOn: roundSafe(per(mate.box.ast, mate.box.min) * minOn * astShift),
          astOff: roundSafe(per(mate.box.ast, mate.box.min) * minOff * (2 - astShift)),
          tovOn: roundSafe(per(mate.box.tov, mate.box.min) * minOn * (0.9 + rand() * 0.2)),
          tovOff: roundSafe(per(mate.box.tov, mate.box.min) * minOff * (0.9 + rand() * 0.2)),
        };
      }),
  }));
  const pairwise: PairwiseRow[] = [];
  for (let i = 0; i < players.length; i += 1) {
    for (let j = i + 1; j < players.length; j += 1) {
      const a = players[i]!;
      const b = players[j]!;
      const minTogether = roundSafe(Math.min(a.box.min, b.box.min) * (0.5 + rand() * 0.25));
      const noiseA = 0.92 + rand() * 0.16;
      const noiseB = 0.92 + rand() * 0.16;
      pairwise.push({
        playerA: a.playerId,
        playerB: b.playerId,
        minTogether,
        fgaA: roundSafe(per(a.box.fga, a.box.min) * minTogether * (b.playerId === "gibb" ? 0.84 : noiseA)),
        fgaB: roundSafe(per(b.box.fga, b.box.min) * minTogether * (a.playerId === "gibb" ? 0.84 : noiseB)),
      });
    }
  }
  return { onOff, pairwise };
}

function per(value: number, min: number): number {
  return min > 0 ? value / min : 0;
}

function generateTimeouts(game: ScheduleGame, rand: () => number): TimeoutEvent[] {
  const events: TimeoutEvent[] = [];
  const count = randInt(rand, 6, 10);
  let byu = 0;
  let opp = 0;
  const timeline = Array.from({ length: count }, (_, i) => {
    const quarter = Math.min(4, Math.floor((i / count) * 4) + 1);
    const indexInQuarter = i - Math.ceil(((quarter - 1) * count) / 4);
    const remainingMin = Math.max(1, 8 - indexInQuarter * 3);
    return { quarter, remainingMin, seconds: remainingMin * 60 + randInt(rand, 0, 50) };
  }).sort((a, b) => a.quarter - b.quarter || b.seconds - a.seconds);
  for (let i = 0; i < timeline.length; i += 1) {
    const calledBy = pick(rand, ["BYU", "Opponent", "Media"] as const);
    const quarter = timeline[i]!.quarter;
    const remainingMin = Math.floor(timeline[i]!.seconds / 60);
    const remainingSec = timeline[i]!.seconds % 60;
    const byuOnOffense = calledBy === "BYU" ? rand() > 0.35 : rand() > 0.55;
    const offensivePoints = byuOnOffense ? pick(rand, [0, 0, 2, 2, 3]) : 0;
    const pointsAllowed = byuOnOffense ? 0 : pick(rand, [0, 0, 0, 2, 3]);
    const progress = (i + 1) / count;
    byu = Math.max(byu, Math.min(game.byuScore, Math.round(game.byuScore * progress)));
    opp = Math.max(opp, Math.min(game.oppScore, Math.round(game.oppScore * progress)));
    events.push({
      id: `${game.id}-to-${i}`,
      quarter,
      gameClock: `${remainingMin}:${String(remainingSec).padStart(2, "0")}`,
      scoreByu: byu,
      scoreOpp: opp,
      videoTimestamp: `${quarter}Q ${randInt(rand, 8, 22)}:${String(randInt(rand, 0, 59)).padStart(2, "0")}`,
      calledBy,
      timeoutType: calledBy === "Media" ? "media" : rand() > 0.7 ? "30s" : "full",
      byuOnOffense,
      offensiveOutcome: byuOnOffense ? (offensivePoints > 0 ? "Score" : rand() > 0.5 ? "Miss" : "Turnover") : "Defend",
      offensivePoints,
      offensiveFgm: offensivePoints >= 2 ? 1 : 0,
      offensiveFga: byuOnOffense ? 1 : 0,
      offensiveTov: byuOnOffense && offensivePoints === 0 && rand() > 0.5 ? 1 : 0,
      defensiveStop: !byuOnOffense && pointsAllowed === 0,
      pointsAllowed,
      oppPoss: byuOnOffense ? 0 : 1,
    });
  }
  return events;
}

export function generateSampleGame(game: ScheduleGame): GameChart {
  const rand = mulberry32(hashSeed(`sample-${game.id}`));
  const players = generateBoxes(game, rand);
  const shots = generateShots(players, game.id, rand);
  const { onOff, pairwise } = generateOnOff(players, rand);
  const timeouts = generateTimeouts(game, rand);
  const team = generateTeam(game, players, rand);
  team.timeoutsUsed = timeouts.filter((t) => t.calledBy === "BYU").length;
  team.timeoutsRemaining = Math.max(0, 4 - team.timeoutsUsed);
  if (team.timeLeadingSec + team.timeTrailingSec > 2280) {
    const scale = 2280 / (team.timeLeadingSec + team.timeTrailingSec);
    team.timeLeadingSec = Math.round(team.timeLeadingSec * scale);
    team.timeTrailingSec = Math.round(team.timeTrailingSec * scale);
  }
  return {
    schemaVersion: "1.0.0",
    gameId: game.id,
    date: game.date,
    opponent: game.opponent,
    location: game.location,
    byuScore: game.byuScore,
    oppScore: game.oppScore,
    source: "sample-preview",
    chartedAt: "2026-12-16T00:00:00.000Z",
    notes: "Sample preview chart generated for UI development. Replace with WBball video-chart JSON.",
    team,
    players,
    shots,
    playTypes: generatePlayTypes(game, rand),
    shotContext: buildShotContext(shots),
    lineups: generateLineups(players, game, rand),
    onOff,
    pairwise,
    timeouts,
  };
}

export function generateAllSampleGames(): GameChart[] {
  return SCHEDULE.filter((g) => VIDEO_GAME_IDS.includes(g.id)).map(generateSampleGame);
}

export function sampleGameById(gameId: string): GameChart | undefined {
  const game = SCHEDULE.find((g) => g.id === gameId);
  if (!game || !game.hasFullGameVideo) return undefined;
  return generateSampleGame(game);
}

export { ROSTER_BY_ID };
