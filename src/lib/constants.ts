import type { RosterPlayer, ScheduleGame } from "./types";

export const BYU_NAVY = "#002E5D";
export const BYU_ROYAL = "#0062B8";

export const ROSTER: RosterPlayer[] = [
  { id: "notoa", number: 1, name: "Prasaysus Notoa", pos: "G-F", classYear: "FR", height: "6-2", hometown: "Brisbane, Australia" },
  { id: "benally", number: 2, name: "Sydney Benally", pos: "G", classYear: "SO", height: "5-8", hometown: "Albuquerque, NM" },
  { id: "yussuf", number: 3, name: "Bolanle Yussuf", pos: "F", classYear: "SO", height: "6-5", hometown: "Lagos, Nigeria" },
  { id: "astakhova", number: 5, name: "Liza Astakhova", pos: "G-F", classYear: "SO", height: "6-2", hometown: "Moscow, Russia" },
  { id: "seumanutafa", number: 6, name: "Virginia Seumanutafa", pos: "", classYear: "", height: "", hometown: "" },
  { id: "hamlin", number: 7, name: "Olivia Hamlin", pos: "G", classYear: "SO", height: "5-9", hometown: "Santa Clara, UT" },
  { id: "woolston", number: 10, name: "Kailey Woolston", pos: "G", classYear: "JR", height: "6-0", hometown: "Highland, UT" },
  { id: "gibb", number: 11, name: "Delaney Gibb", pos: "G", classYear: "JR", height: "5-11", hometown: "Raymond, AB" },
  { id: "sakalas", number: 12, name: "Stella Sakalas", pos: "G", classYear: "FR", height: "6-0", hometown: "Western Springs, IL" },
  { id: "taylor", number: 14, name: "Kambree Taylor", pos: "G-F", classYear: "JR", height: "6-0", hometown: "Rigby, ID" },
  { id: "cannon", number: 24, name: "Brinley Cannon", pos: "G-F", classYear: "JR", height: "6-1", hometown: "Shelley, ID" },
  { id: "traore", number: 30, name: "Mariam Traore", pos: "F", classYear: "JR", height: "6-3", hometown: "Kati, Mali" },
  { id: "bartholomew", number: 45, name: "Sarah Bartholomew", pos: "C", classYear: "SO", height: "6-3", hometown: "Highland, UT" },
];

export const ROSTER_BY_ID = Object.fromEntries(ROSTER.map((p) => [p.id, p]));

export const SCHEDULE: ScheduleGame[] = [
  { id: "2026-11-03-idaho-state", date: "2026-11-03", opponent: "Idaho State", opponentShort: "Idaho St.", location: "home", venue: "Marriott Center", byuScore: 67, oppScore: 50, result: "W", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-11-05-portland", date: "2026-11-05", opponent: "Portland", opponentShort: "Portland", location: "home", venue: "Marriott Center", byuScore: 74, oppScore: 64, result: "W", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-11-07-montana", date: "2026-11-07", opponent: "Montana", opponentShort: "Montana", location: "home", venue: "Marriott Center", byuScore: 97, oppScore: 53, result: "W", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-11-11-bethune-cookman", date: "2026-11-11", opponent: "Bethune-Cookman", opponentShort: "Bethune-Cookman", location: "home", venue: "Marriott Center", byuScore: 82, oppScore: 56, result: "W", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-11-14-new-mexico", date: "2026-11-14", opponent: "New Mexico", opponentShort: "New Mexico", location: "home", venue: "Marriott Center", byuScore: 82, oppScore: 65, result: "W", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-11-18-utah-state", date: "2026-11-18", opponent: "Utah State", opponentShort: "Utah St.", location: "home", venue: "Marriott Center", byuScore: 90, oppScore: 78, result: "W", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-11-21-northern-colorado", date: "2026-11-21", opponent: "Northern Colorado", opponentShort: "N. Colorado", location: "home", venue: "Marriott Center", byuScore: 76, oppScore: 45, result: "W", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-11-24-utah-valley", date: "2026-11-24", opponent: "Utah Valley", opponentShort: "Utah Valley", location: "away", venue: "UCCU Center", byuScore: 77, oppScore: 48, result: "W", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-11-27-fairfield", date: "2026-11-27", opponent: "Fairfield", opponentShort: "Fairfield", location: "neutral", venue: "Neutral site", byuScore: 60, oppScore: 62, result: "L", hasFullGameVideo: false, videoStatus: "no_video", videoNote: "Audio Only (No Full-Game Video)" },
  { id: "2026-11-28-boston-college", date: "2026-11-28", opponent: "Boston College", opponentShort: "Boston College", location: "neutral", venue: "Neutral site", byuScore: 79, oppScore: 56, result: "W", hasFullGameVideo: false, videoStatus: "no_video", videoNote: "Audio Only (No Full-Game Video)" },
  { id: "2026-12-05-oregon-state", date: "2026-12-05", opponent: "Oregon State", opponentShort: "Oregon St.", location: "away", venue: "Gill Coliseum", byuScore: 64, oppScore: 65, result: "L", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-12-09-southern-utah", date: "2026-12-09", opponent: "Southern Utah", opponentShort: "Southern Utah", location: "home", venue: "Marriott Center", byuScore: 70, oppScore: 57, result: "W", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-12-12-california-baptist", date: "2026-12-12", opponent: "California Baptist", opponentShort: "Cal Baptist", location: "home", venue: "Marriott Center", byuScore: 96, oppScore: 53, result: "W", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-12-15-weber-state", date: "2026-12-15", opponent: "Weber State", opponentShort: "Weber St.", location: "home", venue: "Marriott Center", byuScore: 81, oppScore: 57, result: "W", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-12-19-arizona", date: "2026-12-19", opponent: "Arizona", opponentShort: "Arizona", location: "away", venue: "McKale Center", byuScore: 74, oppScore: 71, result: "W", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
  { id: "2026-12-30-kansas-state", date: "2026-12-30", opponent: "Kansas State", opponentShort: "Kansas St.", location: "home", venue: "Marriott Center", byuScore: 58, oppScore: 66, result: "L", hasFullGameVideo: true, videoStatus: "charted", videoNote: "Video charted" },
];

export const SCHEDULE_BY_ID = Object.fromEntries(SCHEDULE.map((g) => [g.id, g]));

export const VIDEO_GAME_IDS = SCHEDULE.filter((g) => g.hasFullGameVideo).map((g) => g.id);

export const SHOT_ZONES = [
  { id: "ra_left", label: "RA Left", group: "Restricted Area (0-4 ft)", three: false },
  { id: "ra_straight", label: "RA Straight", group: "Restricted Area (0-4 ft)", three: false },
  { id: "ra_right", label: "RA Right", group: "Restricted Area (0-4 ft)", three: false },
  { id: "paint_left", label: "Left Short Paint", group: "Paint Non-RA (4-10 ft)", three: false },
  { id: "paint_mid", label: "Middle Floater", group: "Paint Non-RA (4-10 ft)", three: false },
  { id: "paint_right", label: "Right Short Paint", group: "Paint Non-RA (4-10 ft)", three: false },
  { id: "smr_l_base", label: "L Baseline SMR", group: "Short Mid-Range (10-16 ft)", three: false },
  { id: "smr_l_elbow", label: "L Elbow", group: "Short Mid-Range (10-16 ft)", three: false },
  { id: "smr_mid", label: "Middle / FT", group: "Short Mid-Range (10-16 ft)", three: false },
  { id: "smr_r_elbow", label: "R Elbow", group: "Short Mid-Range (10-16 ft)", three: false },
  { id: "smr_r_base", label: "R Baseline SMR", group: "Short Mid-Range (10-16 ft)", three: false },
  { id: "lmr_l_base", label: "L Baseline LMR", group: "Long Mid-Range (16 ft-3PT)", three: false },
  { id: "lmr_l_wing", label: "L Wing LMR", group: "Long Mid-Range (16 ft-3PT)", three: false },
  { id: "lmr_top", label: "Top of Key", group: "Long Mid-Range (16 ft-3PT)", three: false },
  { id: "lmr_r_wing", label: "R Wing LMR", group: "Long Mid-Range (16 ft-3PT)", three: false },
  { id: "lmr_r_base", label: "R Baseline LMR", group: "Long Mid-Range (16 ft-3PT)", three: false },
  { id: "three_l_corner", label: "L Corner 3", group: "3-Point Zones", three: true },
  { id: "three_l_wing", label: "L Wing ATB", group: "3-Point Zones", three: true },
  { id: "three_top", label: "Top ATB", group: "3-Point Zones", three: true },
  { id: "three_r_wing", label: "R Wing ATB", group: "3-Point Zones", three: true },
  { id: "three_r_corner", label: "R Corner 3", group: "3-Point Zones", three: true },
  { id: "deep_3", label: "Deep 3 (28+ ft)", group: "Extended Range", three: true },
  { id: "heave", label: "Heave", group: "Extended Range", three: true },
] as const;

export const WBB_SHOT_ZONES = [
  { id: "restricted_area", label: "Restricted Area", group: "Restricted Area", three: false },
  { id: "paint_non_ra", label: "Paint (Non-RA)", group: "Paint Non-RA", three: false },
  { id: "mid_range", label: "Mid-Range", group: "Mid-Range", three: false },
  { id: "corner_3_left", label: "Left Corner 3", group: "3-Point Zones", three: true },
  { id: "corner_3_right", label: "Right Corner 3", group: "3-Point Zones", three: true },
  { id: "above_break_3", label: "Above-the-Break 3", group: "3-Point Zones", three: true },
  { id: "backcourt", label: "Backcourt", group: "Backcourt", three: false },
] as const;

export const ZONE_BY_ID = Object.fromEntries([...SHOT_ZONES, ...WBB_SHOT_ZONES].map((z) => [z.id, z]));

export const PLAY_TYPE_DEFS = [
  { key: "pnr_bh", label: "PnR Ball Handler Overall", group: "PnR Ball Handler" },
  { key: "pnr_bh_left", label: "PnR BH Left", group: "PnR Ball Handler" },
  { key: "pnr_bh_right", label: "PnR BH Right", group: "PnR Ball Handler" },
  { key: "pnr_bh_over", label: "PnR BH vs Over", group: "PnR Ball Handler" },
  { key: "pnr_bh_under", label: "PnR BH vs Under", group: "PnR Ball Handler" },
  { key: "pnr_bh_switch", label: "PnR BH vs Switch", group: "PnR Ball Handler" },
  { key: "pnr_bh_drop", label: "PnR BH vs Drop", group: "PnR Ball Handler" },
  { key: "pnr_bh_blitz", label: "PnR BH vs Blitz", group: "PnR Ball Handler" },
  { key: "pnr_roll", label: "PnR Roll", group: "PnR Roll Man" },
  { key: "pnr_pop", label: "PnR Pop", group: "PnR Roll Man" },
  { key: "iso_top", label: "ISO Top", group: "ISO" },
  { key: "iso_l_wing", label: "ISO L Wing", group: "ISO" },
  { key: "iso_r_wing", label: "ISO R Wing", group: "ISO" },
  { key: "post_l_block", label: "Post L Block", group: "Post-Up" },
  { key: "post_r_block", label: "Post R Block", group: "Post-Up" },
  { key: "post_high", label: "High Post", group: "Post-Up" },
  { key: "post_l_turn", label: "Post L Turn", group: "Post-Up" },
  { key: "post_r_turn", label: "Post R Turn", group: "Post-Up" },
  { key: "post_face", label: "Face-up", group: "Post-Up" },
  { key: "post_back", label: "Back-down", group: "Post-Up" },
  { key: "spot_cs", label: "Spot-Up C&S", group: "Spot-Up" },
  { key: "spot_drive", label: "Spot-Up Drive Closeout", group: "Spot-Up" },
  { key: "off_curl", label: "Off-Screen Curl", group: "Off-Screen" },
  { key: "off_flare", label: "Off-Screen Flare", group: "Off-Screen" },
  { key: "off_fade", label: "Off-Screen Fade", group: "Off-Screen" },
  { key: "off_straight", label: "Off-Screen Straight", group: "Off-Screen" },
  { key: "dho_receiver", label: "DHO Receiver", group: "DHO" },
  { key: "dho_giver", label: "DHO Giver", group: "DHO" },
  { key: "cut_backdoor", label: "Backdoor Cut", group: "Cuts" },
  { key: "cut_flash", label: "Flash Cut", group: "Cuts" },
  { key: "cut_baseline", label: "Baseline Cut", group: "Cuts" },
  { key: "cut_dive", label: "Dive Cut", group: "Cuts" },
  { key: "trans_bh", label: "Transition Ball Handler", group: "Transition" },
  { key: "trans_l_wing", label: "Transition L Wing", group: "Transition" },
  { key: "trans_r_wing", label: "Transition R Wing", group: "Transition" },
  { key: "trans_trailer", label: "Transition Trailer", group: "Transition" },
  { key: "putback", label: "Putbacks", group: "Putbacks" },
] as const;

export const SAMPLE_BANNER =
  "Sample Preview Data — awaiting charted games from WBball";

export const REAL_PROVENANCE_LABEL =
  "14/14 Video-Charted Games · Nov 3 – Dec 30, 2026 · Score and Minutes Reconciled";
