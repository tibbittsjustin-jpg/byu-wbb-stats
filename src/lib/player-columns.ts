import { broadcast, chartedText, minutesLabel, num, pct } from "./format";
import type { AggregatedPlayer } from "./types";

export type PlayerTab =
  | "box"
  | "advanced"
  | "hustle"
  | "touches"
  | "defense"
  | "rebounding"
  | "clutch";

export function playerRows(players: AggregatedPlayer[], tab: PlayerTab, expandTov: boolean) {
  return players.map((p) => {
    const base = { id: p.playerId, name: `#${p.number} ${p.name}`, pos: p.pos || "—" };
    if (tab === "box") {
      return {
        ...base,
        min: minutesLabel(p.box.min, p.box.minSec),
        pm: p.box.plusMinus,
        dd2: p.box.dd2,
        td3: p.box.td3,
        pts: p.box.pts,
        fgm: p.box.fgm,
        fga: p.box.fga,
        fg: pct(p.fgPct),
        twoPm: p.box.twoPm,
        twoPa: p.box.twoPa,
        twoP: pct(p.twoPct),
        threePm: p.box.threePm,
        threePa: p.box.threePa,
        threeP: pct(p.threePct),
        ftm: p.box.ftm,
        fta: p.box.fta,
        ft: pct(p.ftPct),
        oreb: p.box.oreb,
        dreb: p.box.dreb,
        reb: p.box.reb,
        ast: p.box.ast,
        tov: p.box.tov,
        ...(expandTov
          ? {
              badPass: chartedText(p.box.tovBadPass),
              lostBall: chartedText(p.box.tovLostBall),
              travel: chartedText(p.box.tovTravel),
              offFoul: chartedText(p.box.tovOffFoul),
              sec3: chartedText(p.box.tov3Sec),
              sec5: chartedText(p.box.tov5Sec),
              sec8: chartedText(p.box.tov8Sec),
            }
          : {}),
        stl: p.box.stl,
        blk: p.box.blk,
        ba: p.box.ba,
        pf: p.box.pf,
        shootingFouls: chartedText(p.box.shootingFouls),
        offFouls: chartedText(p.box.offensiveFouls),
        fd: p.box.fd,
        tf: p.box.tf,
        ff: p.box.ff,
        fpm: num(p.foulsPerMin, 3),
      };
    }
    if (tab === "advanced") {
      return {
        ...base,
        efg: pct(p.efg),
        ts: pct(p.ts),
        ftr: pct(p.ftr),
        threePar: pct(p.threePar),
        usg: num(p.advanced.usg),
        astPct: num(p.advanced.astPct),
        astTo: num(p.astTo, 2),
        tovPct: num(p.advanced.tovPct),
        orb: num(p.advanced.orbPct),
        drb: num(p.advanced.drbPct),
        trb: num(p.advanced.trbPct),
        stlPct: num(p.advanced.stlPct),
        blkPct: num(p.advanced.blkPct),
        ortg: num(p.advanced.ortg),
        drtg: num(p.advanced.drtg),
        net: num(p.netRtg),
        gmsc: num(p.advanced.gmsc),
        pie: num(p.advanced.pie),
        per: p.advanced.per == null ? "N/A (requires league baselines)" : num(p.advanced.per),
        bpm: p.advanced.bpm == null ? "N/A (requires league baselines)" : num(p.advanced.bpm),
        ws: p.advanced.ws == null ? "N/A (requires league baselines)" : num(p.advanced.ws, 2),
        vorp: p.advanced.vorp == null ? "N/A (requires league baselines)" : num(p.advanced.vorp, 2),
      };
    }
    if (tab === "hustle") {
      return {
        ...base,
        defl: chartedText(p.hustle.deflections),
        lbOff: p.hustle.looseBallsOff == null && p.hustle.looseBalls != null ? chartedText(p.hustle.looseBalls) : chartedText(p.hustle.looseBallsOff),
        lbDef: chartedText(p.hustle.looseBallsDef),
        charges: chartedText(p.hustle.chargesDrawn),
        scrAst: chartedText(p.hustle.screenAssists),
        scrPts: chartedText(p.hustle.screenAssistPts),
        c2: chartedText(p.hustle.contested2),
        c3: chartedText(p.hustle.contested3),
        boOff: p.hustle.boxOutsOff == null && p.hustle.boxOuts != null ? chartedText(p.hustle.boxOuts) : chartedText(p.hustle.boxOutsOff),
        boDef: chartedText(p.hustle.boxOutsDef),
        burns: chartedText(p.hustle.floorBurns),
      };
    }
    if (tab === "touches") {
      const d = p.drives.overall;
      return {
        ...base,
        touches: chartedText(p.touches.touches),
        fc: chartedText(p.touches.frontcourtTouches),
        paint: chartedText(p.touches.paintTouches),
        elbow: chartedText(p.touches.elbowTouches),
        post: chartedText(p.touches.postTouches),
        top: chartedText(p.touches.timeOfPossSec),
        secTouch: p.touches.touches == null ? "N/A (Not charted)" : num(p.avgSecPerTouch, 2),
        drib: num(p.touches.avgDribblesPerTouch, 2),
        ppt: p.touches.touches == null ? "N/A (Not charted)" : num(p.ptsPerTouch, 3),
        drives: chartedText(d.drives),
        dPts: chartedText(d.pts),
        dFg: d.fga == null || d.fgm == null ? "N/A (Not charted)" : pct(d.fga ? d.fgm / d.fga : 0),
        dFt: d.fta == null || d.ftm == null ? "N/A (Not charted)" : pct(d.fta ? d.ftm / d.fta : 0),
        dPass: d.drives == null || d.passes == null ? "N/A (Not charted)" : pct(d.drives ? d.passes / d.drives : 0),
        dAst: d.drives == null || d.ast == null ? "N/A (Not charted)" : pct(d.drives ? d.ast / d.drives : 0),
        dTov: d.drives == null || d.tov == null ? "N/A (Not charted)" : pct(d.drives ? d.tov / d.drives : 0),
        dFd: d.drives == null || d.foulsDrawn == null ? "N/A (Not charted)" : pct(d.drives ? d.foulsDrawn / d.drives : 0),
        left: p.drives.left.fga == null ? chartedText(p.drives.left.drives) : `${p.drives.left.fgm}-${p.drives.left.fga}`,
        right: p.drives.right.fga == null ? chartedText(p.drives.right.drives) : `${p.drives.right.fgm}-${p.drives.right.fga}`,
        passes: chartedText(p.passing.passesMade),
        rec: chartedText(p.passing.passesReceived),
        potAst: chartedText(p.passing.potentialAst),
        secAst: chartedText(p.passing.secondaryAst),
        hockey: chartedText(p.passing.hockeyAst),
        ftAst: chartedText(p.passing.ftAst),
        astPts: chartedText(p.passing.astPtsCreated),
        astRim: chartedText(p.passing.astRim),
        astMid: chartedText(p.passing.astMid),
        astC3: chartedText(p.passing.astCorner3),
        astAtb: chartedText(p.passing.astAtb3),
        badPass: chartedText(p.box.tovBadPass),
        lostBall: chartedText(p.box.tovLostBall),
        travel: chartedText(p.box.tovTravel),
      };
    }
    if (tab === "defense") {
      return {
        ...base,
        dfg: pct(p.defense.overall.oppFgPct),
        dfg3: pct(p.defense.three.oppFgPct),
        dfg2: pct(p.defense.two.oppFgPct),
        rim: pct(p.defense.rim.oppFgPct),
        paint: pct(p.defense.paint.oppFgPct),
        peri: pct(p.defense.perimeter.oppFgPct),
        iso: chartedText(p.defense.iso.poss),
        pnrBh: chartedText(p.defense.pnrBh.poss),
        nav: chartedText(p.defense.pnrScreenNav),
        roll: chartedText(p.defense.pnrRoll.poss),
        post: chartedText(p.defense.post.poss),
        spot: chartedText(p.defense.spotUp.poss),
        onBall: chartedText(p.defense.stealsOnBall),
        lane: chartedText(p.defense.stealsPassingLane),
        rimBlk: chartedText(p.defense.blocksRim),
        jmpBlk: chartedText(p.defense.blocksJump),
        ret: chartedText(p.defense.blocksRetained),
        oob: chartedText(p.defense.blocksOob),
        blow: chartedText(p.defense.blowbysAllowed),
        shootF: chartedText(p.defense.foulsShooting),
        reach: chartedText(p.defense.foulsReach),
      };
    }
    if (tab === "rebounding") {
      const cOff = (p.rebounding.contestedOff ?? 0) + (p.rebounding.uncontestedOff ?? 0);
      const cDef = (p.rebounding.contestedDef ?? 0) + (p.rebounding.uncontestedDef ?? 0);
      const chances = p.rebounding.chancesOff == null || p.rebounding.chancesDef == null ? null : p.rebounding.chancesOff + p.rebounding.chancesDef;
      return {
        ...base,
        cOff: chartedText(p.rebounding.contestedOff),
        uOff: chartedText(p.rebounding.uncontestedOff),
        offPct: p.rebounding.contestedOff == null ? "N/A (Not charted)" : pct(cOff ? p.rebounding.contestedOff / cOff : 0),
        cDef: chartedText(p.rebounding.contestedDef),
        uDef: chartedText(p.rebounding.uncontestedDef),
        defPct: p.rebounding.contestedDef == null ? "N/A (Not charted)" : pct(cDef ? p.rebounding.contestedDef / cDef : 0),
        chOff: chartedText(p.rebounding.chancesOff),
        chDef: chartedText(p.rebounding.chancesDef),
        rebPct: chances == null ? "N/A (Not charted)" : pct(chances ? p.box.reb / chances : 0),
        defOff: chartedText(p.rebounding.deferredOff),
        defDef: chartedText(p.rebounding.deferredDef),
        dist: broadcast(p.rebounding.avgDistanceFt),
        boOff: p.rebounding.boxOutsOff == null && p.rebounding.boxOuts != null ? chartedText(p.rebounding.boxOuts) : chartedText(p.rebounding.boxOutsOff),
        boDef: chartedText(p.rebounding.boxOutsDef),
        team: chartedText(p.rebounding.teamRebounds),
      };
    }
    return {
      ...base,
      c5pts: chartedText(p.clutchLast5.pts),
      c5fg: p.clutchLast5.fga == null || p.clutchLast5.fgm == null ? "N/A (Not charted)" : pct(p.clutchLast5.fga ? p.clutchLast5.fgm / p.clutchLast5.fga : 0),
      c53: p.clutchLast5.threePa == null || p.clutchLast5.threePm == null ? "N/A (Not charted)" : pct(p.clutchLast5.threePa ? p.clutchLast5.threePm / p.clutchLast5.threePa : 0),
      c5ft: p.clutchLast5.fta == null || p.clutchLast5.ftm == null ? "N/A (Not charted)" : pct(p.clutchLast5.fta ? p.clutchLast5.ftm / p.clutchLast5.fta : 0),
      c5ast: chartedText(p.clutchLast5.ast),
      c5tov: chartedText(p.clutchLast5.tov),
      c5stl: chartedText(p.clutchLast5.stl),
      c5blk: chartedText(p.clutchLast5.blk),
      c5pm: chartedText(p.clutchLast5.plusMinus),
      c2pts: chartedText(p.clutchLast2.pts),
      onOrtg: num(p.onCourt.ortg),
      onDrtg: num(p.onCourt.drtg),
      onNet: p.onCourt.ortg == null || p.onCourt.drtg == null ? "N/A (Not charted)" : num(p.onCourt.ortg - p.onCourt.drtg),
      offOrtg: num(p.offCourt.ortg),
      offDrtg: num(p.offCourt.drtg),
      fpm: num(p.foulsPerMin, 3),
      miles: broadcast(p.conditioning.distanceMiles),
      speed: broadcast(p.conditioning.avgSpeedMph),
      sprints: broadcast(p.conditioning.sprintCount, 0),
    };
  });
}

const COLUMN_INFO: Record<PlayerTab, Record<string, string>> = {
  box: {
    name: "player", pos: "pos", min: "min", pm: "plus-minus", dd2: "dd2", td3: "td3", pts: "pts",
    fgm: "fgm", fga: "fga", fg: "fg-pct", twoPm: "2pm", twoPa: "2pa", twoP: "2p-pct",
    threePm: "3pm", threePa: "3pa", threeP: "3p-pct", ftm: "ftm", fta: "fta", ft: "ft-pct",
    oreb: "oreb", dreb: "dreb", reb: "reb", ast: "ast", tov: "tov", badPass: "bad-pass",
    lostBall: "lost-ball", travel: "travel", offFoul: "off-foul", sec3: "3-sec", sec5: "5-sec",
    sec8: "8-sec", stl: "stl", blk: "blk", ba: "ba", pf: "pf", shootingFouls: "shooting-f",
    offFouls: "off-f", fd: "fd", tf: "tf", ff: "ff", fpm: "fouls-per-min",
  },
  advanced: {
    name: "player", pos: "pos", efg: "efg", ts: "ts", ftr: "ftr", threePar: "3par", usg: "usg",
    astPct: "ast-pct", astTo: "ast-to", tovPct: "tov-pct", orb: "orb-pct", drb: "drb-pct",
    trb: "trb-pct", stlPct: "stl-pct", blkPct: "blk-pct", ortg: "ortg", drtg: "drtg", net: "netrtg",
    gmsc: "gmsc", pie: "pie", per: "per", bpm: "bpm", ws: "ws", vorp: "vorp",
  },
  hustle: {
    name: "player", pos: "pos", defl: "deflections", lbOff: "lb-off", lbDef: "lb-def", charges: "charges",
    scrAst: "screen-ast", scrPts: "screen-pts", c2: "cont-2", c3: "cont-3", boOff: "box-out-off",
    boDef: "box-out-def", burns: "floor-burns",
  },
  touches: {
    name: "player", pos: "pos", touches: "touches", fc: "fc-touches", paint: "paint-touches",
    elbow: "elbow-touches", post: "post-touches", top: "top-sec", secTouch: "sec-touch",
    drib: "drib-touch", ppt: "pts-touch", drives: "drives", dPts: "drv-pts", dFg: "drv-fg",
    dFt: "drv-ft", dPass: "drive-pass-pct", dAst: "drive-ast-pct", dTov: "drive-tov-pct",
    dFd: "drive-fd-pct", left: "drives-left", right: "drives-right", passes: "passes-made",
    rec: "passes-rec", potAst: "pot-ast", secAst: "sec-ast", hockey: "hockey-ast", ftAst: "ft-ast",
    astPts: "ast-pts", astRim: "ast-rim", astMid: "ast-mid", astC3: "ast-c3", astAtb: "ast-atb",
    badPass: "bad-pass", lostBall: "lost-ball", travel: "travel",
  },
  defense: {
    name: "player", pos: "pos", dfg: "dfg", dfg3: "dfg-3", dfg2: "dfg-2", rim: "dfg-rim",
    paint: "dfg-paint", peri: "dfg-perim", iso: "def-iso", pnrBh: "def-pnr-bh", nav: "screen-nav",
    roll: "def-roll", post: "def-post", spot: "def-spot", onBall: "on-ball-stl", lane: "lane-stl",
    rimBlk: "rim-blk", jmpBlk: "jump-blk", ret: "blk-retained", oob: "blk-oob", blow: "blow-bys",
    shootF: "shooting-f", reach: "reach-f",
  },
  rebounding: {
    name: "player", pos: "pos", cOff: "cont-off", uOff: "unc-off", offPct: "cont-off-pct",
    cDef: "cont-def", uDef: "unc-def", defPct: "cont-def-pct", chOff: "chances-off",
    chDef: "chances-def", rebPct: "reb-pct", defOff: "deferred-off", defDef: "deferred-def",
    dist: "avg-reb-dist", boOff: "box-off", boDef: "box-def", team: "team-reb",
  },
  clutch: {
    name: "player", pos: "pos", c5pts: "l5-pts", c5fg: "l5-fg", c53: "l5-3p", c5ft: "l5-ft",
    c5ast: "l5-ast", c5tov: "l5-tov", c5stl: "l5-stl", c5blk: "l5-blk", c5pm: "l5-pm",
    c2pts: "l2-pts", onOrtg: "on-ortg", onDrtg: "on-drtg", onNet: "on-net", offOrtg: "off-ortg",
    offDrtg: "off-drtg", fpm: "fouls-per-min", miles: "miles", speed: "speed", sprints: "sprints",
  },
};

function withInfo(tab: PlayerTab, columns: Array<{ key: string; label: string; left?: boolean }>) {
  return columns.map((col) => ({ ...col, infoId: COLUMN_INFO[tab][col.key] ?? col.key }));
}

export function columnsFor(tab: PlayerTab, expandTov: boolean) {
  const name = [
    { key: "name", label: "Player", left: true },
    { key: "pos", label: "Pos", left: true },
  ];
  if (tab === "box") {
    return withInfo(tab, [
      ...name,
      { key: "min", label: "MIN" },
      { key: "pm", label: "+/-" },
      { key: "dd2", label: "DD2" },
      { key: "td3", label: "TD3" },
      { key: "pts", label: "PTS" },
      { key: "fgm", label: "FGM" },
      { key: "fga", label: "FGA" },
      { key: "fg", label: "FG%" },
      { key: "twoPm", label: "2PM" },
      { key: "twoPa", label: "2PA" },
      { key: "twoP", label: "2P%" },
      { key: "threePm", label: "3PM" },
      { key: "threePa", label: "3PA" },
      { key: "threeP", label: "3P%" },
      { key: "ftm", label: "FTM" },
      { key: "fta", label: "FTA" },
      { key: "ft", label: "FT%" },
      { key: "oreb", label: "OREB" },
      { key: "dreb", label: "DREB" },
      { key: "reb", label: "REB" },
      { key: "ast", label: "AST" },
      { key: "tov", label: "TOV" },
      ...(expandTov
        ? [
            { key: "badPass", label: "Bad Pass" },
            { key: "lostBall", label: "Lost Ball" },
            { key: "travel", label: "Travel" },
            { key: "offFoul", label: "Off Foul" },
            { key: "sec3", label: "3-sec" },
            { key: "sec5", label: "5-sec" },
            { key: "sec8", label: "8-sec" },
          ]
        : []),
      { key: "stl", label: "STL" },
      { key: "blk", label: "BLK" },
      { key: "ba", label: "BA" },
      { key: "pf", label: "PF" },
      { key: "shootingFouls", label: "Shooting F" },
      { key: "offFouls", label: "Off F" },
      { key: "fd", label: "FD" },
      { key: "tf", label: "TF" },
      { key: "ff", label: "FF" },
      { key: "fpm", label: "Fouls/Min" },
    ]);
  }
  if (tab === "advanced") {
    return withInfo(tab, [
      ...name,
      { key: "efg", label: "eFG%" },
      { key: "ts", label: "TS%" },
      { key: "ftr", label: "FTr" },
      { key: "threePar", label: "3PAr" },
      { key: "usg", label: "USG%" },
      { key: "astPct", label: "AST%" },
      { key: "astTo", label: "AST/TO" },
      { key: "tovPct", label: "TOV%" },
      { key: "orb", label: "ORB%" },
      { key: "drb", label: "DRB%" },
      { key: "trb", label: "TRB%" },
      { key: "stlPct", label: "STL%" },
      { key: "blkPct", label: "BLK%" },
      { key: "ortg", label: "ORtg" },
      { key: "drtg", label: "DRtg" },
      { key: "net", label: "Net" },
      { key: "gmsc", label: "GmSc" },
      { key: "pie", label: "PIE" },
      { key: "per", label: "PER" },
      { key: "bpm", label: "BPM" },
      { key: "ws", label: "WS" },
      { key: "vorp", label: "VORP" },
    ]);
  }
  if (tab === "hustle") {
    return withInfo(tab, [
      ...name,
      { key: "defl", label: "Deflections" },
      { key: "lbOff", label: "LB Off" },
      { key: "lbDef", label: "LB Def" },
      { key: "charges", label: "Charges" },
      { key: "scrAst", label: "Screen AST" },
      { key: "scrPts", label: "Screen Pts" },
      { key: "c2", label: "Cont. 2" },
      { key: "c3", label: "Cont. 3" },
      { key: "boOff", label: "Box Out Off" },
      { key: "boDef", label: "Box Out Def" },
      { key: "burns", label: "Floor Burns" },
    ]);
  }
  if (tab === "touches") {
    return withInfo(tab, [
      ...name,
      { key: "touches", label: "Touches" },
      { key: "fc", label: "FC" },
      { key: "paint", label: "Paint" },
      { key: "elbow", label: "Elbow" },
      { key: "post", label: "Post" },
      { key: "top", label: "TOP sec" },
      { key: "secTouch", label: "Sec/Touch" },
      { key: "drib", label: "Drib/Touch" },
      { key: "ppt", label: "Pts/Touch" },
      { key: "drives", label: "Drives" },
      { key: "dPts", label: "Drv PTS" },
      { key: "dFg", label: "Drv FG%" },
      { key: "dFt", label: "Drv FT%" },
      { key: "dPass", label: "Pass%" },
      { key: "dAst", label: "AST%" },
      { key: "dTov", label: "TOV%" },
      { key: "dFd", label: "FD%" },
      { key: "left", label: "Left" },
      { key: "right", label: "Right" },
      { key: "passes", label: "Pass Made" },
      { key: "rec", label: "Pass Rec" },
      { key: "potAst", label: "Pot AST" },
      { key: "secAst", label: "Sec AST" },
      { key: "hockey", label: "Hockey" },
      { key: "ftAst", label: "FT AST" },
      { key: "astPts", label: "AST Pts" },
      { key: "astRim", label: "AST Rim" },
      { key: "astMid", label: "AST Mid" },
      { key: "astC3", label: "AST C3" },
      { key: "astAtb", label: "AST ATB" },
      { key: "badPass", label: "Bad Pass" },
      { key: "lostBall", label: "Lost Ball" },
      { key: "travel", label: "Travel" },
    ]);
  }
  if (tab === "defense") {
    return withInfo(tab, [
      ...name,
      { key: "dfg", label: "DFG%" },
      { key: "dfg3", label: "DFG 3" },
      { key: "dfg2", label: "DFG 2" },
      { key: "rim", label: "Rim <6" },
      { key: "paint", label: "Paint <10" },
      { key: "peri", label: "Perim >15" },
      { key: "iso", label: "ISO" },
      { key: "pnrBh", label: "PnR BH" },
      { key: "nav", label: "Screen Nav" },
      { key: "roll", label: "Roll" },
      { key: "post", label: "Post" },
      { key: "spot", label: "Spot-Up" },
      { key: "onBall", label: "On-ball STL" },
      { key: "lane", label: "Lane STL" },
      { key: "rimBlk", label: "Rim BLK" },
      { key: "jmpBlk", label: "Jump BLK" },
      { key: "ret", label: "Retained" },
      { key: "oob", label: "OOB" },
      { key: "blow", label: "Blow-bys" },
      { key: "shootF", label: "Shoot F" },
      { key: "reach", label: "Reach" },
    ]);
  }
  if (tab === "rebounding") {
    return withInfo(tab, [
      ...name,
      { key: "cOff", label: "Cont Off" },
      { key: "uOff", label: "Unc Off" },
      { key: "offPct", label: "Cont Off%" },
      { key: "cDef", label: "Cont Def" },
      { key: "uDef", label: "Unc Def" },
      { key: "defPct", label: "Cont Def%" },
      { key: "chOff", label: "Chances Off" },
      { key: "chDef", label: "Chances Def" },
      { key: "rebPct", label: "REB%" },
      { key: "defOff", label: "Deferred Off" },
      { key: "defDef", label: "Deferred Def" },
      { key: "dist", label: "Avg Dist" },
      { key: "boOff", label: "Box Off" },
      { key: "boDef", label: "Box Def" },
      { key: "team", label: "Team REB" },
    ]);
  }
  return withInfo(tab, [
    ...name,
    { key: "c5pts", label: "L5 PTS" },
    { key: "c5fg", label: "L5 FG%" },
    { key: "c53", label: "L5 3P%" },
    { key: "c5ft", label: "L5 FT%" },
    { key: "c5ast", label: "L5 AST" },
    { key: "c5tov", label: "L5 TOV" },
    { key: "c5stl", label: "L5 STL" },
    { key: "c5blk", label: "L5 BLK" },
    { key: "c5pm", label: "L5 +/-" },
    { key: "c2pts", label: "L2 PTS" },
    { key: "onOrtg", label: "On ORtg" },
    { key: "onDrtg", label: "On DRtg" },
    { key: "onNet", label: "On Net" },
    { key: "offOrtg", label: "Off ORtg" },
    { key: "offDrtg", label: "Off DRtg" },
    { key: "fpm", label: "Fouls/Min" },
    { key: "miles", label: "Miles" },
    { key: "speed", label: "Speed" },
    { key: "sprints", label: "Sprints" },
  ]);
}
