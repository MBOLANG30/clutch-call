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
- 26 Dec 2026 ~21:00 WIB: **second full Junie coding task completed**
  after a fresh JetBrains account sign-in by the developer (the morning
  session had not survived on the build VM; a wrapper now rebuilds the
  egress truststore on every Junie launch). Prompt: refactor the
  leaderboard into a pure `src/board.js` module (`escapeHtml`,
  `parseBoard`, `addScore`, `topRows`) preserving storage shape,
  sorting, caps and escaping; wire `src/app.js` to it; add
  `tests/board.test.js` acceptance tests (escaping, malformed-storage
  parsing, sort/cap, non-mutating top rows); extend the test script;
  run the suite. Junie read the app, created both files, edited
  `src/app.js` and `package.json`, hit one failing test run mid-task,
  fixed it, and reported: "`npm test`: 15 tests passed" (9 existing +
  6 new board tests), model GPT-6.1 Terra High Eco, logged model cost
  ~0.0505 credits. Verified independently after the task: `npm test`
  15/15 pass, headless attract-screen render clean with no JS errors,
  diff reviewed before push.
- 29 Dec 2026 18:27 WIB: **third Junie coding task completed** after
  another fresh JetBrains account sign-in by the developer (the 26 Dec
  session had again not survived a VM replacement; manual authorisation
  code route). Prompt: add a pure exported `bestStreak(results)` to
  `src/engine.js` (longest run of consecutive correct calls, `points > 0`
  convention, empty array → 0), five `node:test` cases (empty, none
  correct, all correct, middle streak, end streak), show "Best streak: N"
  on the final screen in `src/app.js`, do not touch the deck/GRID data,
  run `npm test`. Junie read the engine/app/tests, edited the three
  files, ran the suite itself and reported all 20 tests passing, model
  GPT-6.1 Terra High Eco, ~0.04 credits shown spent at task end.
  Verified independently: diff reviewed, `npm test` 20/20 pass.
- 29 Dec 2026 ~18:29 WIB: **fourth Junie coding task completed** in the
  same session. Prompt: accessibility pass on the final screen —
  screen-reader announcement of the coach rating and an associated label
  for the player-name input, visual design unchanged, deck untouched,
  run `npm test`. Junie added a polite `role="status"` live region in
  `index.html`, wired `finish()`/`start()` in `src/app.js` to announce
  and clear it, added a visually hidden "Player name" label, and
  reported all 20 tests passing (0.10 credits cumulative for the
  session). Verified independently: diff reviewed, `npm test` 20/20.
