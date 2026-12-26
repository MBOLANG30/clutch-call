# Clutch Call: 60-Second Coach

**Cloud9 x JetBrains: Sky's The Limit — Category 3 (Event Mini Game)**

A booth mini game where a fan becomes the coach for ~70 seconds. Each round
shows an anonymised aggregate professional tactical-shooter round state —
players alive, spike status, round clock, map state, economy — and the player
has 8 seconds to make the call: **Push · Hold · Save · Retake**. The game
then reveals the coach call and the historical base rate for that state bucket. Eight
rounds, a coach rating (Rookie → Head Coach), a local leaderboard, one-tap
reset for the next player, and an attract screen that returns automatically
when the booth goes idle.

**Play:** https://mbolang30.github.io/clutch-call/ (static, works offline after first load, no account, no install)

## Why it fits a Cloud9 booth
- **< 3 minute sessions** (about 70 seconds), zero tutorial: one prompt, four big buttons, keys 1–4 also work.
- **Clean reset between players**: "Next player" returns to the attract screen; 90 seconds idle does it automatically.
- **Offline local leaderboard** in `localStorage` — no network, no login, nothing to break on venue Wi-Fi.
- **It teaches the game**: every reveal explains the pro decision and the base rate, so casual fans leave understanding round-calling, not just tapping.

## How it is built
- Vanilla HTML/CSS/JS, no build step, no CDN, no external assets — original names and presentation throughout.
- Pure engine in `src/engine.js` (scoring, coach titles, deck shuffling, session grading), DOM layer in `src/app.js`, situation deck in `src/deck.js`.
- Unit tests with the built-in Node test runner: `npm test` (8 tests).
- Run locally: `npm run serve` then open http://localhost:8000

## JetBrains tooling
Built with **Junie CLI** (JetBrains AI coding agent) as the coding partner:
project guidelines live in `.junie/guidelines.md` and are committed as
evidence, per the hackathon rules. The full workflow story — prompts, what
Junie produced, what was fixed by hand — is in [AI_SHOWCASE.md](AI_SHOWCASE.md).

## Data
The situation deck is generated from **anonymised aggregate statistics** of
the official GRID starter data for this hackathon
(`tools/build_deck.py`): freeze-end and post-plant state buckets (alive
counts, economy tier, map-score state) mapped to the historical round-win
base rate and sample size. Raw GRID data is proprietary, is never committed
to this repository, and no team/player/map names appear in the game.
**Real run, 26 Dec 2026:** 79 series processed outside the repo, 3,636
rounds, 3,628 freeze-end + 2,336 post-plant snapshots, 578 aggregate
buckets; the shipped deck holds 24 situations (12 freeze-end, 12
post-plant), each backed by at least 17 professional rounds. Example base
rates: full-buy vs full-buy freeze-end, map close — attackers won 51% of
572 rounds; post-plant 5v4 retake state — defenders won 68% of 25 rounds;
post-plant 3v5 — defenders won 8% of 25 rounds, so the coach call is Save.
The footer of the game states the deck source. Correct calls are a coach
heuristic over the aggregate state (economy/numbers), scored against the
historical base rate — the game does not claim to replay a specific match.

## Methodology
Category 3 asks for a mini game playable at a Cloud9 booth. Aim trainers and
reaction games already exist in this field, so Clutch Call uses the one asset
only this hackathon has — real professional round data — as the game content:
decision-making under a clock, scored against what the pros actually called,
with the base rate turning each reveal into a small lesson. Scope is locked
small on purpose: a finished, polished 70-second loop beats a half-built
bigger game for booth play and for judging.

## License
MIT — see [LICENSE](LICENSE).
