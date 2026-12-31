#!/usr/bin/env python3
"""Convert WBball video-chart exports into the app's built-in real-data JSON.

Usage:
  python3 scripts/load_wbball_real.py /path/to/extracted-or-archive

Every number written here is copied or arithmetically derived from the WBball
files. Fields the broadcast chart does not contain are written as null.
"""

from __future__ import annotations

import json
import sys
import tarfile
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "real"

NAME_TO_ID = {
    "Prasaysus Notoa": "notoa",
    "Sydney Benally": "benally",
    "Bolanle Yussuf": "yussuf",
    "Liza Astakhova": "astakhova",
    "Virginia Seumanutafa": "seumanutafa",
    "Olivia Hamlin": "hamlin",
    "Kailey Woolston": "woolston",
    "Delaney Gibb": "gibb",
    "Stella Sakalas": "sakalas",
    "Kambree Taylor": "taylor",
    "Brinley Cannon": "cannon",
    "Mariam Traore": "traore",
}

GAMES = [
    ("game01_idaho_state", "2026-11-03-idaho-state", "2026-11-03", "Idaho State", "home"),
    ("game02_portland", "2026-11-05-portland", "2026-11-05", "Portland", "home"),
    ("game03_montana", "2026-11-07-montana", "2026-11-07", "Montana", "home"),
    ("game04_bethune_cookman", "2026-11-11-bethune-cookman", "2026-11-11", "Bethune-Cookman", "home"),
    ("game05_new_mexico", "2026-11-14-new-mexico", "2026-11-14", "New Mexico", "home"),
    ("game06_utah_state", "2026-11-18-utah-state", "2026-11-18", "Utah State", "home"),
    ("game07_northern_colorado", "2026-11-21-northern-colorado", "2026-11-21", "Northern Colorado", "home"),
    ("game08_utah_valley", "2026-11-24-utah-valley", "2026-11-24", "Utah Valley", "away"),
    ("game09_oregon_state", "2026-12-05-oregon-state", "2026-12-05", "Oregon State", "away"),
    ("game10_southern_utah", "2026-12-09-southern-utah", "2026-12-09", "Southern Utah", "home"),
    ("game11_cal_baptist", "2026-12-12-california-baptist", "2026-12-12", "California Baptist", "home"),
    ("game12_weber_state", "2026-12-15-weber-state", "2026-12-15", "Weber State", "home"),
    ("game13_arizona", "2026-12-19-arizona", "2026-12-19", "Arizona", "away"),
    ("game14_kansas_state", "2026-12-30-kansas-state", "2026-12-30", "Kansas State", "home"),
]

PLAY_LABELS = {
    "pnr_ball_handler": ("PnR Ball Handler", "PnR Ball Handler"),
    "pnr_roll_pop": ("PnR Roll / Pop", "PnR Roll Man"),
    "iso": ("ISO", "ISO"),
    "post_up": ("Post-Up", "Post-Up"),
    "spot_up": ("Spot-Up", "Spot-Up"),
    "off_screen": ("Off-Screen", "Off-Screen"),
    "dho": ("DHO", "DHO"),
    "cut": ("Cut", "Cuts"),
    "transition": ("Transition", "Transition"),
    "putback": ("Putback", "Putbacks"),
    "other": ("Other", "Other"),
}

THREE_ZONES = {"corner_3_left", "corner_3_right", "above_break_3", "backcourt"}
# Game 13 PBP uses a combined corner_3 label. The same game's official zone tables
# place every three in above_break_3 and leave left/right corners at 0-0.
ZONE_ALIASES = {"corner_3": "above_break_3"}


def load_json(path: Path):
    return json.loads(path.read_text())


def find_one(directory: Path, pattern: str) -> Path:
    matches = sorted(directory.rglob(pattern))
    if not matches:
        raise FileNotFoundError(f"{pattern} not found under {directory}")
    return matches[0]


def game_source_dir(source: Path, game_key: str) -> Path | None:
    direct = source / game_key
    if direct.exists():
        return direct
    matches = [path for path in source.rglob(game_key) if path.is_dir()]
    return matches[0] if matches else None


def game_stats_path(game_dir: Path, game_key: str) -> Path:
    num = game_key[4:6]
    byu = list(game_dir.rglob(f"game{num}_byu_stats.json"))
    if byu:
        return byu[0]
    return find_one(game_dir, f"game{num}_stats.json")


def pid(name: str) -> str:
    if name not in NAME_TO_ID:
        raise KeyError(f"Unmapped player name: {name}")
    return NAME_TO_ID[name]


def n(value, default=None):
    if value is None:
        return default
    if isinstance(value, str):
        return None
    return value


def pct_points(value):
    """WBball advanced rates are stored on a 0-100 scale."""
    if value is None or isinstance(value, str):
        return None
    return float(value)


def empty_drive():
    return {
        "drives": None,
        "pts": None,
        "fgm": None,
        "fga": None,
        "ftm": None,
        "fta": None,
        "passes": None,
        "ast": None,
        "tov": None,
        "foulsDrawn": None,
    }


def defense_zone(fgm, fga):
    if fgm is None or fga is None:
        return {"dfgm": None, "dfga": None, "oppFgPct": None}
    return {"dfgm": fgm, "dfga": fga, "oppFgPct": (fgm / fga) if fga else 0}


def empty_play_def():
    return {"poss": None, "pts": None, "fgm": None, "fga": None, "tov": None}


def map_player(raw: dict, advanced: dict, starter: bool, on_off: dict | None) -> dict:
    box_tov = raw.get("tov_breakdown") or {}
    fouls = raw.get("pf_breakdown") or {}
    adv = advanced or {}
    on = on_off or {}
    min_sec = float(raw.get("min_sec") or 0)
    dfgm = raw.get("dfgm")
    dfga = raw.get("dfga")
    dfg3m = raw.get("dfg3m")
    dfg3a = raw.get("dfg3a")
    two_m = None if dfgm is None or dfg3m is None else dfgm - dfg3m
    two_a = None if dfga is None or dfg3a is None else dfga - dfg3a
    assists_zone = raw.get("assists_by_zone") or {}
    ortg_on = on.get("on_ortg", adv.get("ortg_on"))
    drtg_on = on.get("on_drtg", adv.get("drtg_on"))
    return {
        "playerId": pid(raw["name"]),
        "starter": starter,
        "box": {
            "min": min_sec / 60,
            "minSec": min_sec,
            "plusMinus": raw.get("plus_minus"),
            "dd2": raw.get("dd2"),
            "td3": raw.get("td3"),
            "pts": raw.get("pts"),
            "fgm": raw.get("fgm"),
            "fga": raw.get("fga"),
            "twoPm": raw.get("fg2m"),
            "twoPa": raw.get("fg2a"),
            "threePm": raw.get("fg3m"),
            "threePa": raw.get("fg3a"),
            "ftm": raw.get("ftm"),
            "fta": raw.get("fta"),
            "oreb": raw.get("oreb"),
            "dreb": raw.get("dreb"),
            "reb": raw.get("reb"),
            "ast": raw.get("ast"),
            "tov": raw.get("tov"),
            "tovBadPass": box_tov.get("bad_pass"),
            "tovLostBall": box_tov.get("lost_ball"),
            "tovOutOfBounds": box_tov.get("out_of_bounds"),
            "tovTravel": None,
            "tovOffFoul": None,
            "tov3Sec": None,
            "tov5Sec": None,
            "tov8Sec": None,
            "stl": raw.get("stl"),
            "blk": raw.get("blk"),
            "ba": raw.get("ba"),
            "pf": raw.get("pf"),
            "shootingFouls": fouls.get("shooting"),
            "offensiveFouls": None,
            "looseBallFouls": fouls.get("loose_ball"),
            "fd": raw.get("fd"),
            "tf": raw.get("tf"),
            "ff": raw.get("ff"),
            "gp": raw.get("gp"),
            "gs": raw.get("gs"),
        },
        "advanced": {
            "usg": pct_points(adv.get("usg_pct")),
            "astPct": pct_points(adv.get("ast_pct")),
            "tovPct": pct_points(adv.get("tov_pct")),
            "orbPct": pct_points(adv.get("orb_pct")),
            "drbPct": pct_points(adv.get("drb_pct")),
            "trbPct": pct_points(adv.get("trb_pct")),
            "stlPct": pct_points(adv.get("stl_pct")),
            "blkPct": pct_points(adv.get("blk_pct")),
            "ortg": n(ortg_on),
            "drtg": n(drtg_on),
            "gmsc": n(adv.get("gmsc")),
            "pie": n(adv.get("pie")),
            "per": None,
            "bpm": None,
            "ws": None,
            "vorp": None,
            "unavailableNote": "N/A (requires league baselines)",
        },
        "hustle": {
            "deflections": raw.get("deflections"),
            "looseBalls": raw.get("loose_balls"),
            "looseBallsOff": None,
            "looseBallsDef": None,
            "chargesDrawn": raw.get("charges_drawn"),
            "screenAssists": raw.get("screen_assists"),
            "screenAssistPts": None,
            "contested2": raw.get("contested_2"),
            "contested3": raw.get("contested_3"),
            "boxOuts": raw.get("box_outs"),
            "boxOutsOff": None,
            "boxOutsDef": None,
            "floorBurns": None,
            "dives": raw.get("dives"),
        },
        "touches": {
            "touches": None,
            "frontcourtTouches": None,
            "paintTouches": None,
            "elbowTouches": None,
            "postTouches": None,
            "timeOfPossSec": None,
            "avgDribblesPerTouch": None,
            "pts": None,
        },
        "drives": {
            "overall": {
                **empty_drive(),
                "fgm": None
                if raw.get("drive_left_fgm") is None
                else (raw.get("drive_left_fgm") or 0) + (raw.get("drive_right_fgm") or 0),
                "fga": None
                if raw.get("drive_left_fga") is None
                else (raw.get("drive_left_fga") or 0) + (raw.get("drive_right_fga") or 0),
            },
            "left": {**empty_drive(), "fgm": raw.get("drive_left_fgm"), "fga": raw.get("drive_left_fga")},
            "right": {**empty_drive(), "fgm": raw.get("drive_right_fgm"), "fga": raw.get("drive_right_fga")},
            "finishLeft": {"fgm": raw.get("finish_left_fgm"), "fga": raw.get("finish_left_fga")},
            "finishRight": {"fgm": raw.get("finish_right_fgm"), "fga": raw.get("finish_right_fga")},
        },
        "passing": {
            "passesMade": None,
            "passesReceived": None,
            "potentialAst": None,
            "secondaryAst": None,
            "hockeyAst": None,
            "ftAst": None,
            "astPtsCreated": None,
            "astRim": (assists_zone.get("restricted_area") or 0) + (assists_zone.get("paint_non_ra") or 0)
            if assists_zone
            else None,
            "astMid": assists_zone.get("mid_range") if assists_zone else None,
            "astCorner3": None
            if not assists_zone
            else (assists_zone.get("corner_3_left") or 0) + (assists_zone.get("corner_3_right") or 0),
            "astAtb3": assists_zone.get("above_break_3") if assists_zone else None,
            "assistedFgm": raw.get("assisted_fgm"),
            "unassistedFgm": raw.get("unassisted_fgm"),
            "assisted3pm": raw.get("assisted_3pm"),
            "unassisted3pm": raw.get("unassisted_3pm"),
        },
        "defense": {
            "overall": defense_zone(dfgm, dfga),
            "three": defense_zone(dfg3m, dfg3a),
            "two": defense_zone(two_m, two_a),
            "rim": defense_zone(None, None),
            "paint": defense_zone(None, None),
            "perimeter": defense_zone(None, None),
            "iso": empty_play_def(),
            "pnrBh": empty_play_def(),
            "pnrScreenNav": None,
            "pnrRoll": empty_play_def(),
            "post": empty_play_def(),
            "spotUp": empty_play_def(),
            "stealsOnBall": None,
            "stealsPassingLane": None,
            "blocksRim": None,
            "blocksJump": None,
            "blocksRetained": None,
            "blocksOob": None,
            "blowbysAllowed": None,
            "foulsShooting": fouls.get("shooting"),
            "foulsReach": None,
            "foulsOffBall": None,
            "foulsLooseBall": fouls.get("loose_ball"),
            "foulsChargeTaken": None,
        },
        "rebounding": {
            "contestedOff": raw.get("oreb_contested"),
            "contestedDef": raw.get("dreb_contested"),
            "uncontestedOff": raw.get("oreb_uncontested"),
            "uncontestedDef": raw.get("dreb_uncontested"),
            "chancesOff": None,
            "chancesDef": None,
            "deferredOff": None,
            "deferredDef": None,
            "avgDistanceFt": None,
            "boxOutsOff": None,
            "boxOutsDef": None,
            "boxOuts": raw.get("box_outs"),
            "teamRebounds": None,
        },
        "clutchLast5": {
            "pts": raw.get("clutch_pts"),
            "fgm": raw.get("clutch_fgm"),
            "fga": raw.get("clutch_fga"),
            "threePm": raw.get("clutch_fg3m"),
            "threePa": raw.get("clutch_fg3a"),
            "ftm": raw.get("clutch_ftm"),
            "fta": raw.get("clutch_fta"),
            "ast": raw.get("clutch_ast"),
            "tov": raw.get("clutch_tov"),
            "stl": None,
            "blk": None,
            "plusMinus": raw.get("clutch_plus_minus"),
            "reb": raw.get("clutch_reb"),
            "sec": raw.get("clutch_sec"),
        },
        "clutchLast2": {
            "pts": None,
            "fgm": None,
            "fga": None,
            "threePm": None,
            "threePa": None,
            "ftm": None,
            "fta": None,
            "ast": None,
            "tov": None,
            "stl": None,
            "blk": None,
            "plusMinus": None,
        },
        "onCourt": {
            "min": on.get("on_min", min_sec / 60),
            "ortg": n(ortg_on),
            "drtg": n(drtg_on),
            "net": n(on.get("on_netrtg", adv.get("netrtg_on"))),
        },
        "offCourt": {
            "min": on.get("off_min"),
            "ortg": n(on.get("off_ortg")),
            "drtg": n(on.get("off_drtg")),
            "net": n(on.get("off_netrtg")),
        },
        "conditioning": {
            "distanceMiles": None,
            "distanceFeet": None,
            "avgSpeedMph": None,
            "maxSpeedMph": None,
            "sprintCount": None,
        },
        "shotChart": {
            "contestedFgm": raw.get("contested_fgm"),
            "contestedFga": raw.get("contested_fga"),
            "openFgm": raw.get("open_fgm"),
            "openFga": raw.get("open_fga"),
            "zones": raw.get("zones"),
        },
    }


def map_team(team: dict, official: dict) -> dict:
    return {
        "byuPts": official["pts"],
        "possessions": team.get("byu_poss"),
        "oppPossessions": team.get("opp_poss"),
        "pace": official.get("pace", team.get("pace")),
        "ortg": official.get("ortg"),
        "drtg": official.get("drtg"),
        "netrtg": official.get("net"),
        "ppp": official.get("ppp", team.get("ppp")),
        "pitp": team.get("pitp"),
        "secondChance": team.get("second_chance_pts"),
        "fastBreak": team.get("fast_break_pts"),
        "ptsOffTov": team.get("pts_off_tov"),
        "benchPts": team.get("bench_pts"),
        "starterPts": team.get("starter_pts"),
        "biggestLead": team.get("biggest_lead"),
        "biggestDeficit": team.get("biggest_deficit"),
        "biggestRun": team.get("biggest_byu_run"),
        "leadChanges": team.get("lead_changes"),
        "timesTied": team.get("times_tied"),
        "timeLeadingSec": team.get("time_leading_sec"),
        "timeTrailingSec": team.get("time_trailing_sec"),
        "timeTiedSec": team.get("time_tied_sec"),
        "teamReb": (team.get("byu_team_oreb") or 0) + (team.get("byu_team_dreb") or 0),
        "teamTov": team.get("byu_team_tov"),
        "timeoutsUsed": team.get("byu_timeouts"),
        "timeoutsRemaining": None,
        "challengesWon": None,
        "challengesLost": None,
        "jumpBallsWon": team.get("jump_balls_won"),
        "jumpBallsLost": team.get("jump_balls_lost"),
        "oppFgm": team.get("opp_fgm"),
        "oppFga": team.get("opp_fga"),
        "opp3pm": team.get("opp_fg3m"),
        "opp3pa": team.get("opp_fg3a"),
        "oppFtm": team.get("opp_ftm"),
        "oppFta": team.get("opp_fta"),
        "oppOreb": team.get("opp_oreb"),
        "oppDreb": team.get("opp_dreb"),
        "oppTov": team.get("opp_tov"),
        "oppPts": official["oppPts"],
        "fgm": team.get("byu_fgm"),
        "fga": team.get("byu_fga"),
        "threePm": team.get("byu_fg3m"),
        "threePa": team.get("byu_fg3a"),
        "ftm": team.get("byu_ftm"),
        "fta": team.get("byu_fta"),
        "visiblePts": official.get("visiblePts"),
        "preVideoPts": official.get("preVideoPts", 0),
        "preVideoOppPts": official.get("preVideoOppPts", 0),
        "coverage": None,
        "possessionNote": team.get("possession_note"),
    }


def map_play_types(play_types: dict) -> list:
    rows = []
    for key, row in (play_types or {}).items():
        label, group = PLAY_LABELS.get(key, (key, key))
        poss = row.get("poss") or 0
        pts = row.get("pts") or 0
        rows.append(
            {
                "key": key,
                "label": label,
                "group": group,
                "poss": poss,
                "pts": pts,
                "fgm": row.get("fgm") or 0,
                "fga": row.get("fga") or 0,
                "tov": row.get("tov") or 0,
                "fta": row.get("fta") or 0,
                "fg3m": row.get("fg3m") or 0,
                "scores": None,
            }
        )
    return rows


def map_zones(zones: dict) -> list:
    labels = {
        "restricted_area": "Restricted Area",
        "paint_non_ra": "Paint (Non-RA)",
        "mid_range": "Mid-Range",
        "corner_3_left": "Left Corner 3",
        "corner_3_right": "Right Corner 3",
        "above_break_3": "Above-the-Break 3",
        "backcourt": "Backcourt",
    }
    out = []
    for key, label in labels.items():
        row = (zones or {}).get(key) or {"fgm": 0, "fga": 0}
        out.append(
            {
                "zone": key,
                "label": label,
                "fgm": row.get("fgm") or 0,
                "fga": row.get("fga") or 0,
                "three": key in THREE_ZONES and key != "backcourt",
            }
        )
    return out


def map_lineups(combos: dict) -> list:
    rows = []
    for size in ("2", "3", "4", "5"):
        for row in combos.get(size) or []:
            rows.append(
                {
                    "playerIds": [pid(name) for name in row["players"]],
                    "min": float(row.get("min_sec") or 0) / 60,
                    "minSec": row.get("min_sec"),
                    "minLabel": row.get("min_str"),
                    "pts": row.get("byu_pts"),
                    "oppPts": row.get("opp_pts"),
                    "poss": row.get("byu_poss"),
                    "oppPoss": None,
                    "ortg": row.get("ortg"),
                    "drtg": row.get("drtg"),
                    "netrtg": row.get("netrtg"),
                    "fgm": row.get("fgm"),
                    "fga": row.get("fga"),
                    "threePm": row.get("fg3m"),
                    "threePa": row.get("fg3a"),
                    "efg": None if row.get("efg_pct") is None else float(row["efg_pct"]) / 100,
                    "rimFga": None,
                    "midFga": None,
                    "threeFga": row.get("fg3a"),
                    "plusMinus": row.get("plus_minus"),
                }
            )
    return rows


def map_pairwise(rows: list) -> tuple[list, list]:
    pairwise = []
    anchors: dict[str, list] = {}
    for row in rows or []:
        anchor = pid(row["teammate_X"])
        mate = pid(row["player_Y"])
        min_with = float(row.get("min_with") or 0)
        min_without = float(row.get("min_without") or 0)
        mapped = {
            "teammateId": mate,
            "minOn": min_with,
            "minOff": min_without,
            "fgaOn": row.get("fga_with"),
            "fgaOff": row.get("fga_without"),
            "fgaPerMinOn": row.get("fga_per_min_with"),
            "fgaPerMinOff": row.get("fga_per_min_without"),
            "deltaFgaPerMin": row.get("delta_fga_per_min"),
            "threePaPerMinOn": row.get("fg3a_per_min_with"),
            "threePaPerMinOff": row.get("fg3a_per_min_without"),
            "ptsPerMinOn": row.get("pts_per_min_with"),
            "ptsPerMinOff": row.get("pts_per_min_without"),
            "fgPctOn": None if row.get("fg_pct_with") is None else float(row["fg_pct_with"]) / 100,
            "fgPctOff": None if row.get("fg_pct_without") is None else float(row["fg_pct_without"]) / 100,
            "efgPctOn": None if row.get("efg_pct_with") is None else float(row["efg_pct_with"]) / 100,
            "efgPctOff": None if row.get("efg_pct_without") is None else float(row["efg_pct_without"]) / 100,
            "astPerMinOn": row.get("ast_per_min_with"),
            "astPerMinOff": row.get("ast_per_min_without"),
            "tovPerMinOn": row.get("tov_per_min_with"),
            "tovPerMinOff": row.get("tov_per_min_without"),
            "threePaOn": None,
            "threePaOff": None,
            "ptsOn": None,
            "ptsOff": None,
            "fgmOn": None,
            "fgmOff": None,
            "threePmOn": None,
            "threePmOff": None,
            "astOn": None,
            "astOff": None,
            "tovOn": None,
            "tovOff": None,
        }
        anchors.setdefault(anchor, []).append(mapped)
        pairwise.append(
            {
                "playerA": anchor,
                "playerB": mate,
                "minTogether": min_with,
                "fgaA": None,
                "fgaB": row.get("fga_with"),
                "fgaPerMinWith": row.get("fga_per_min_with"),
                "fgaPerMinWithout": row.get("fga_per_min_without"),
                "deltaFgaPerMin": row.get("delta_fga_per_min"),
            }
        )
    on_off = [{"anchorId": anchor, "teammates": mates} for anchor, mates in anchors.items()]
    return on_off, pairwise


def clock_to_elapsed(quarter: int, clock: str) -> float:
    minutes, seconds = clock.split(":")
    remaining = int(minutes) * 60 + float(seconds)
    return (quarter - 1) * 600 + (600 - remaining)


def score_before(events: list, elapsed: float, start_byu: int, start_opp: int) -> tuple[int, int]:
    byu, opp = start_byu, start_opp
    for event in events:
        if float(event.get("elapsed_sec") or 0) > elapsed:
            break
        team = event.get("team")
        kind = event.get("type")
        pts = 0
        if kind == "fg2_make":
            pts = 2
        elif kind == "fg3_make":
            pts = 3
        elif kind == "ft_make":
            pts = 1
        if pts:
            if team == "BYU":
                byu += pts
            elif team == "OPP":
                opp += pts
    return byu, opp


def map_timeouts(records: list, pbp: dict | None, game_id: str) -> list:
    events = sorted((pbp or {}).get("events") or [], key=lambda e: float(e.get("elapsed_sec") or 0))
    pre = (pbp or {}).get("pre_video_segment") or {}
    start_byu = int(pre.get("pre_video_unattributed_pts") or 0)
    start_opp = int(pre.get("pre_video_opp_unattributed_pts") or 0)
    # Game 9 stores opponent pre-video points only on the stats file in some exports.
    out = []
    for index, row in enumerate(records or []):
        elapsed = clock_to_elapsed(int(row["quarter"]), row["game_clock"])
        score_byu = score_opp = None
        if events:
            score_byu, score_opp = score_before(events, elapsed, start_byu, start_opp)
        off = row.get("byu_off_ato")
        deff = row.get("byu_def_ato")
        called = {"BYU": "BYU", "OPP": "Opponent", "MEDIA": "Media"}[row["called_by"]]
        out.append(
            {
                "id": f"{game_id}-to-{index + 1}",
                "quarter": row["quarter"],
                "gameClock": row["game_clock"],
                "scoreByu": score_byu,
                "scoreOpp": score_opp,
                "videoTimestamp": row.get("video_ts"),
                "calledBy": called,
                "timeoutType": None,
                "byuOnOffense": bool(off) and not deff,
                "hasOffensiveAto": bool(off),
                "hasDefensiveAto": bool(deff),
                "offensiveOutcome": None if not off else off.get("result"),
                "offensivePoints": None if not off else off.get("pts"),
                "offensiveFgm": None,
                "offensiveFga": None,
                "offensiveTov": None,
                "defensiveStop": None if not deff else bool(deff.get("stop")),
                "pointsAllowed": None if not deff else deff.get("opp_pts"),
                "defensiveOutcome": None if not deff else deff.get("result"),
                "oppPoss": 1 if deff else 0,
                "offPoss": 1 if off else 0,
            }
        )
    return out


def map_shots(pbp: dict, game_id: str) -> list:
    shots = []
    index = 0
    for event in pbp.get("events") or []:
        if event.get("team") != "BYU" or event.get("type") not in {"fg2_make", "fg2_miss", "fg3_make", "fg3_miss"}:
            continue
        index += 1
        made = event["type"].endswith("make")
        contested = event.get("contested")
        player_name = event.get("player")
        if player_name:
            player_id = pid(player_name)
        elif event.get("confidence") == "unidentified" or event.get("is_team"):
            # Keep unidentified team attempts on the team chart without assigning a player.
            player_id = None
        else:
            raise KeyError(f"Shot is missing a player name in {game_id}")
        shots.append(
            {
                "id": f"{game_id}-shot-{index}",
                "playerId": player_id,
                "zone": ZONE_ALIASES.get(event.get("zone"), event.get("zone")),
                "made": made,
                "assisted": bool(event.get("assisted_by")),
                "assistedBy": NAME_TO_ID.get(event["assisted_by"]) if event.get("assisted_by") in NAME_TO_ID else None,
                "shotType": "contested" if contested else "open" if contested is False else "uncharted",
                "contested": contested,
                "driveHand": event.get("drive_hand"),
                "finishHand": event.get("finish_hand"),
                "dribbles": None,
                "touchTimeSec": None,
                "defenderDistanceFt": None,
                "shotClock": None,
                "playType": event.get("play_type"),
                "quarter": event.get("quarter"),
                "elapsedSec": event.get("elapsed_sec"),
            }
        )
    return shots


def shot_context(players: list, shots: list) -> dict:
    def bucket(key, label, pred):
        subset = [s for s in shots if pred(s)]
        return {
            "key": key,
            "label": label,
            "fgm": sum(1 for s in subset if s["made"]),
            "fga": len(subset),
            "threePm": sum(1 for s in subset if s["made"] and s["zone"] in {"corner_3_left", "corner_3_right", "above_break_3"}),
            "threePa": sum(1 for s in subset if s["zone"] in {"corner_3_left", "corner_3_right", "above_break_3"}),
        }

    assisted_fgm = sum(p["passing"].get("assistedFgm") or 0 for p in players)
    unassisted_fgm = sum(p["passing"].get("unassistedFgm") or 0 for p in players)
    assisted_3 = sum(p["passing"].get("assisted3pm") or 0 for p in players)
    three_pm = sum(1 for s in shots if s["made"] and s["zone"] in {"corner_3_left", "corner_3_right", "above_break_3"})
    two_pm = sum(1 for s in shots if s["made"] and s["zone"] not in {"corner_3_left", "corner_3_right", "above_break_3", "backcourt"})
    return {
        "shotTypes": [
            bucket("contested", "Contested", lambda s: s.get("contested") is True),
            bucket("open", "Open", lambda s: s.get("contested") is False),
            bucket("drive_left", "Drive left", lambda s: s.get("driveHand") == "L"),
            bucket("drive_right", "Drive right", lambda s: s.get("driveHand") == "R"),
        ],
        "assisted": {
            "twoPmAssisted": max(0, assisted_fgm - assisted_3),
            "twoPm": two_pm,
            "threePmAssisted": assisted_3,
            "threePm": three_pm,
            "assistedFgm": assisted_fgm,
            "assistedFga": None,
            "unassistedFgm": unassisted_fgm,
            "unassistedFga": None,
        },
        "dribbles": [],
        "touchTime": [],
        "defenderDistance": None,
        "shotClock": [],
        "unavailable": ["dribbles", "touchTime", "shotClock", "defenderDistance"],
    }


def timeout_kpis(summary: dict | None, timeouts: list) -> dict:
    if summary:
        return {
            "total": summary["count"],
            "byu": None,
            "opponent": None,
            "media": None,
            "offensiveAtoPts": summary["off_pts"],
            "offensiveAtoPoss": summary["off_poss"],
            "offensiveAtoPpp": summary["off_ppp"],
            "offensiveAtoFg": None,
            "offensiveAtoTov": None,
            "defensiveStopRate": summary["def_stop_pct"] / 100,
            "defensiveStops": summary["def_stops"],
            "defensivePoss": summary["def_poss"],
            "pointsAllowed": summary["def_pts_allowed"],
            "opponentPpp": summary["def_ppp_allowed"],
        }
    off = [t for t in timeouts if t["hasOffensiveAto"]]
    deff = [t for t in timeouts if t["hasDefensiveAto"]]
    off_pts = sum(t["offensivePoints"] or 0 for t in off)
    stops = sum(1 for t in deff if t["defensiveStop"])
    allowed = sum(t["pointsAllowed"] or 0 for t in deff)
    return {
        "total": len(timeouts),
        "offensiveAtoPts": off_pts,
        "offensiveAtoPoss": len(off),
        "offensiveAtoPpp": (off_pts / len(off)) if off else 0,
        "offensiveAtoFg": None,
        "offensiveAtoTov": None,
        "defensiveStopRate": (stops / len(deff)) if deff else 0,
        "defensiveStops": stops,
        "defensivePoss": len(deff),
        "pointsAllowed": allowed,
        "opponentPpp": (allowed / len(deff)) if deff else 0,
    }


def official_from_game(stats: dict, log_row: dict | None) -> dict:
    team = stats["team"]
    pre = stats.get("pre_video_segment") or {}
    pts = team["byu_pts"]
    opp = team["opp_pts"]
    ortg = team.get("ortg")
    drtg = None
    net = None
    if log_row:
        ortg = log_row.get("ortg", ortg)
        drtg = log_row.get("drtg_byu_poss", log_row.get("drtg"))
        net = log_row.get("netrtg_byu_poss", log_row.get("netrtg"))
    if drtg is None:
        drtg = team.get("drtg_normalized_byu_poss", team.get("drtg"))
        net = team.get("netrtg_normalized_byu_poss", team.get("netrtg"))
    return {
        "pts": pts,
        "oppPts": opp,
        "ortg": ortg,
        "drtg": drtg,
        "net": net,
        "pace": team.get("pace"),
        "ppp": team.get("ppp"),
        "visiblePts": pre.get("visible_byu_pts", pts),
        "preVideoPts": pre.get("pre_video_unattributed_pts", 0),
        "preVideoOppPts": pre.get("pre_video_opp_unattributed_pts", 0),
    }


def build_game(source: Path, game_key: str, schedule_id: str, date: str, opponent: str, location: str, log_row: dict | None, pre_audit: dict | None) -> dict:
    game_dir = game_source_dir(source, game_key)
    if game_dir is None:
        raise FileNotFoundError(f"{game_key} not found under {source}")
    stats = load_json(game_stats_path(game_dir, game_key))
    pbp = load_json(find_one(game_dir, f"{game_key[:6]}_pbp.json"))
    if not stats.get("pre_video_segment") and pbp.get("pre_video_segment"):
        stats["pre_video_segment"] = pbp["pre_video_segment"]
    # Opponent pre-video points live on the reconciliation audit when the segment omits them.
    pre = stats.get("pre_video_segment") or {}
    if pre and "pre_video_opp_unattributed_pts" not in pre and stats.get("reconciliation_adjusted"):
        adj = stats["reconciliation_adjusted"][0]
        pre["pre_video_opp_unattributed_pts"] = adj.get("pre_video_opp_pts", 0)
        stats["pre_video_segment"] = pre
    if pre and pre_audit and "pre_video_opp_unattributed_pts" not in pre:
        pre["pre_video_opp_unattributed_pts"] = pre_audit.get("pre_video_opp_pts", 0)
        stats["pre_video_segment"] = pre
    if pre and "pre_video_opp_unattributed_pts" not in pre and "pre_video_opp_pts" in pre:
        pre["pre_video_opp_unattributed_pts"] = pre.get("pre_video_opp_pts", 0)
        stats["pre_video_segment"] = pre
    starters = {row["name"] for row in pbp.get("roster") or [] if row.get("starter")}
    players_raw = stats["players"]
    advanced = stats.get("advanced") or {}
    players = [
        map_player(raw, advanced.get(name) or {}, name in starters, None)
        for name, raw in players_raw.items()
    ]
    official = official_from_game(stats, log_row)
    shots = map_shots(pbp, schedule_id)
    if len(shots) != stats["team"]["byu_fga"]:
        raise SystemExit(f"{game_key}: PBP shots {len(shots)} != FGA {stats['team']['byu_fga']}")
    on_off, pairwise = map_pairwise(stats.get("pairwise_on_off") or [])
    pbp_for_score = {**pbp, "pre_video_segment": stats.get("pre_video_segment") or pbp.get("pre_video_segment")}
    timeouts = map_timeouts(stats.get("ato_records") or [], pbp_for_score, schedule_id)
    note = None
    if stats.get("pre_video_segment"):
        note = stats["pre_video_segment"].get("note") or stats["pre_video_segment"].get("description")
    if game_key == "game14_kansas_state":
        note = (
            "Game 14 data note: 25 play-by-play events are marked inferred and 9 are marked unidentified, "
            "including unidentified team shot attempts. Substitution timing is partly inferred. "
            "Three BYU fouls could not be tied to a player."
        )
    return {
        "schemaVersion": "1.0.0",
        "gameId": schedule_id,
        "wbballGameId": game_key,
        "date": date,
        "opponent": opponent,
        "location": location,
        "byuScore": official["pts"],
        "oppScore": official["oppPts"],
        "source": "wbball-video-chart",
        "chartedAt": (
            "2026-12-31T16:55:00.000Z"
            if game_key == "game14_kansas_state"
            else "2026-12-23T20:07:00.000Z"
            if game_key == "game13_arizona"
            else "2026-12-19T00:00:00.000Z"
        ),
        "notes": note,
        "preVideo": stats.get("pre_video_segment"),
        "official": official,
        "team": map_team(stats["team"], official),
        "players": players,
        "shots": shots,
        "zones": map_zones(stats["team"].get("zones") or {}),
        "playTypes": map_play_types(stats["team"].get("play_types") or {}),
        "shotContext": shot_context(players, shots),
        "lineups": map_lineups(stats.get("combos") or {}),
        "onOff": on_off,
        "pairwise": pairwise,
        "timeouts": timeouts,
        "timeoutKpis": timeout_kpis((stats.get("ato_summary") or {}).get("ALL"), timeouts),
        "atoSummary": stats.get("ato_summary"),
    }


def build_season(source: Path, games: list[dict]) -> dict:
    season = load_json(source / "season_2026_27" / "season_2026_27_byu_stats.json")
    audit = season["reconciliation_audit"]
    team = season["team"]
    official = {
        "pts": audit["byu_final_pts"],
        "oppPts": audit["opp_final_pts"],
        "ortg": team.get("ortg"),
        "drtg": team.get("drtg_normalized_byu_poss"),
        "net": team.get("netrtg_normalized_byu_poss"),
        "pace": team.get("pace"),
        "ppp": team.get("ppp"),
        "visiblePts": audit["byu_visible_charted_pts"],
        "preVideoPts": audit["byu_pre_video_pts"],
        "preVideoOppPts": audit["opp_pre_video_pts"],
    }
    on_off_src = season.get("player_on_off") or {}
    players = []
    for name, raw in season["players"].items():
        mapped = map_player(raw, (season.get("advanced") or {}).get(name) or {}, False, on_off_src.get(name))
        mapped["box"]["gp"] = raw.get("gp")
        mapped["box"]["gs"] = raw.get("gs")
        players.append(mapped)
    shots = [shot for game in games for shot in game["shots"]]
    on_off, pairwise = map_pairwise(season.get("pairwise_on_off") or [])
    timeouts = []
    for game in games:
        for timeout in game["timeouts"]:
            timeouts.append({**timeout, "gameId": game["gameId"], "opponent": game["opponent"], "date": game["date"]})
    ato = season["ato_summary"]["ALL"]
    if ato["count"] != 94 or round(ato["off_ppp"], 3) != 1.022 or round(ato["def_stop_pct"], 1) != 71.1:
        raise SystemExit(f"ATO summary mismatch: {ato}")
    if audit["byu_final_pts"] != 1088 or audit["opp_final_pts"] != 828:
        raise SystemExit("Season points do not reconcile to 1088-828")
    if sum(p["box"]["pts"] for p in players) != 1082:
        raise SystemExit("Visible player points do not sum to 1082")
    if len(players) != 12:
        raise SystemExit("Season roster is not 12 players")
    video_wins = sum(1 for game in games if game["byuScore"] > game["oppScore"])
    video_losses = len(games) - video_wins
    home_wins = sum(1 for game in games if game["location"] == "home" and game["byuScore"] > game["oppScore"])
    home_losses = sum(1 for game in games if game["location"] == "home" and game["byuScore"] < game["oppScore"])
    road_wins = sum(1 for game in games if game["location"] == "away" and game["byuScore"] > game["oppScore"])
    road_losses = sum(1 for game in games if game["location"] == "away" and game["byuScore"] < game["oppScore"])
    if (video_wins, video_losses, home_wins, home_losses, road_wins, road_losses) != (12, 2, 10, 1, 2, 1):
        raise SystemExit("Video-charted record does not reconcile to 12-2 (10-1 home, 2-1 road)")
    return {
        "record": {
            "wins": video_wins,
            "losses": video_losses,
            "homeWins": home_wins,
            "homeLosses": home_losses,
            "roadWins": road_wins,
            "roadLosses": road_losses,
        },
        "overallRecord": {"wins": 13, "losses": 3},
        "official": official,
        "audit": audit,
        "team": map_team(team, official),
        "players": players,
        "zones": map_zones(team.get("zones") or {}),
        "playTypes": map_play_types(team.get("play_types") or {}),
        "shotContext": shot_context(players, shots),
        "lineups": map_lineups(season.get("combos") or {}),
        "onOff": on_off,
        "pairwise": pairwise,
        "timeouts": timeouts,
        "timeoutKpis": {
            **timeout_kpis(ato, timeouts),
            "byu": season["ato_summary"]["BYU"]["count"],
            "opponent": season["ato_summary"]["OPP"]["count"],
            "media": season["ato_summary"]["MEDIA"]["count"],
        },
        "atoSummary": season["ato_summary"],
        "gameLog": season.get("game_log"),
        "shotCount": len(shots),
    }


def extract_source(path: Path) -> Path:
    if path.is_dir():
        return path
    tmp = Path(tempfile.mkdtemp(prefix="wbball-real-"))
    with tarfile.open(path, "r:gz") as tar:
        tar.extractall(tmp)
    # Archive may contain a single top-level folder or the game dirs directly.
    if (tmp / "season_2026_27").exists():
        return tmp
    children = [p for p in tmp.iterdir() if p.is_dir()]
    if len(children) == 1 and (children[0] / "season_2026_27").exists():
        return children[0]
    return tmp


def main() -> None:
    source_arg = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/wbball-real")
    source = extract_source(source_arg)
    season_src = load_json(source / "season_2026_27" / "season_2026_27_byu_stats.json")
    log_by_id = {row["game_id"]: row for row in season_src.get("game_log") or []}
    pre_by_id = (season_src.get("reconciliation_audit") or {}).get("pre_video_games") or {}
    games = []
    games_dir = OUT / "games"
    games_dir.mkdir(parents=True, exist_ok=True)
    for game_key, schedule_id, date, opponent, location in GAMES:
        out_path = games_dir / f"{schedule_id}.json"
        if game_source_dir(source, game_key) is None:
            if not out_path.exists():
                raise SystemExit(f"Missing source and built-in chart for {game_key}")
            chart = load_json(out_path)
            games.append(chart)
            print(f"kept {schedule_id} pts {chart['byuScore']}-{chart['oppScore']} shots {len(chart['shots'])} timeouts {len(chart['timeouts'])}")
            continue
        chart = build_game(source, game_key, schedule_id, date, opponent, location, log_by_id.get(game_key), pre_by_id.get(game_key))
        out_path.write_text(json.dumps(chart, separators=(",", ":")))
        games.append(chart)
        print(f"wrote {schedule_id} pts {chart['byuScore']}-{chart['oppScore']} shots {len(chart['shots'])} timeouts {len(chart['timeouts'])}")
    season = build_season(source, games)
    (OUT / "season.json").write_text(json.dumps(season, separators=(",", ":")))
    audit = season["audit"]
    ato = season["timeoutKpis"]
    provenance = {
        "label": "14/14 Video-Charted Games · Nov 3 – Dec 30, 2026 · Score and Minutes Reconciled",
        "videoRecord": "12-2",
        "videoHome": "10-1",
        "videoRoad": "2-1",
        "overallRecord": "13-3",
        "byuPts": audit["byu_final_pts"],
        "oppPts": audit["opp_final_pts"],
        "visiblePlayerPts": audit["byu_visible_charted_pts"],
        "preVideoPts": audit["byu_pre_video_pts"],
        "visibleMinutes": audit["visible_player_min"],
        "preVideoMinutes": audit["pre_video_player_min"],
        "totalMinutes": audit["expected_player_min"],
        "timeouts": ato["total"],
        "offensiveAtoPpp": round(ato["offensiveAtoPpp"], 3),
        "defensiveStopPct": round(ato["defensiveStopRate"] * 100, 1),
        "audioOnly": [
            {"date": "2026-11-27", "opponent": "Fairfield", "result": "L 60-62"},
            {"date": "2026-11-28", "opponent": "Boston College", "result": "W 79-56"},
        ],
    }
    (OUT / "provenance.json").write_text(json.dumps(provenance, indent=2))
    print("season shots", season["shotCount"], "timeouts", season["timeoutKpis"]["total"], "ppp", round(season["timeoutKpis"]["offensiveAtoPpp"], 3))


if __name__ == "__main__":
    main()
