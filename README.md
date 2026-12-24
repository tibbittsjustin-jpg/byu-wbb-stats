# BYU WBB Video Chart Lab (2026-27)

Full-stack analytics platform for BYU Women's Basketball video-charted statistics.

## Features

- Season cumulative and individual-game scope switching
- Overview, players, shot zones, lineups/on-off, timeout ATO, and JSON import
- Built-in real charted data for all 13 video-charted games and the season rollup
- JSON import for later games without replacing the built-in 13 unless the same game id is imported
- SQLite persistence and REST import API
- Broadcast-only tracking fields render as `N/A (Broadcast)` when null

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Import API

- `GET /api/games`
- `POST /api/games/import`
- `DELETE /api/games/:id`
- `GET /api/schema`

Download the game template from the Import page so WBball can emit matching JSON.
