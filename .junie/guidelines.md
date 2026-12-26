# Clutch Call — Junie guidelines
- Vanilla JS/HTML/CSS static web game, no build step, no external assets/CDN. Must run offline after first load and from file:// where possible.
- Original names/art only. No Riot/VALORANT agent, map, or asset names. Generic tactical-round situations only.
- Pure game logic in src/engine.js (no DOM), unit tests in tests/ runnable with `node --test`.
- Keep sessions 60-90 seconds, one-tap reset, localStorage leaderboard.
- Never commit GRID raw data or derivatives (jsonl/zst/parquet/sqlite/csv meta). Only anonymised aggregate decks.
