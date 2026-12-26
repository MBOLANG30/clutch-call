# Best AI-Powered Workflow Story — Clutch Call

Tool used: **Junie CLI 26.12.2** (JetBrains AI coding agent), authenticated
with the developer's JetBrains account (AI Ultimate licence redeemed for
this hackathon), running headless/interactive on Linux.

## Workflow
1. **Guidelines first.** `.junie/guidelines.md` pins the constraints Junie must
   respect on every task: vanilla static web game, no build step/CDN, original
   IP only, pure engine + `node --test`, 60–90s sessions, and the GRID data
   rule (aggregate decks only, never raw data in the repo).
2. **Small, verifiable tasks.** Junie is given one module at a time with an
   explicit acceptance test, so every Junie output lands with proof.
3. **Human review gate.** Every Junie diff is read before commit; scoring
   thresholds, deck content and copy are human decisions.

## Honest status log
- 25 Dec 2026: Junie CLI installed and smoke-tested headless (`--help`/`--version`).
- 26 Dec 2026 morning: JetBrains All Products Pack + AI Ultimate licences
  redeemed and verified active. Junie CLI authenticated via the JetBrains
  account route ("Continue with JetBrains AI", manual authorisation code).
  A TLS truststore fix was needed on the build VM (egress CA imported into a
  Junie truststore) before the model service was reachable — recorded here
  because it was part of the real workflow, not staged around it.
- 26 Dec 2026 11:41 WIB: **first full Junie coding task completed.**
  Prompt: create a pure `gradeCoach(correct, rounds)` function returning
  Head Coach / Assistant Coach / Analyst / Rookie at the 0.85/0.65/0.40
  thresholds, plus `node:test` coverage for all four titles, then run the
  tests. Junie planned, edited 2 files, ran the suite itself and reported:
  "node --test coach-grade.test.js passed: 1 test, 4 assertions, 0
  failures" — task result in 0:24, cost 0.0331 credits (35 remaining),
  model GPT-6.1 Terra High Eco. The generated thresholds match the game's
  coach-rating design and were reviewed before being relied on.
- 26 Dec 2026: GRID aggregate pipeline run (79 series, 3,636 rounds) and
  the simulated deck replaced with the aggregate pro-data deck; see README
  "Data" for the numbers. Pipeline code is human-written and reviewed.
- 26 Dec 2026 evening: corpus enlarged to 320 series / 15,819 rounds and
  first-blood situations added (freeze-end state merged with the first
  kill's victim side, pre-plant only); booth polish (attract steps, timer
  urgency, base-rate bar) and a leaderboard name-escaping fix. This evening
  work was done by the human/agent pair, NOT Junie: the Junie account
  session from the morning was no longer present on the build VM and the
  token route failed authorisation, so the next Junie task is queued behind
  a fresh account sign-in by the developer. Recorded plainly rather than
  staged. Junie tasks continue through the build window and this log will
  grow with real prompts/diffs only. Nothing here is staged: if Junie did
  not produce it, this file will not claim it did.
