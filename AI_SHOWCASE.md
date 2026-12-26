# Best AI-Powered Workflow Story — Clutch Call

Tool used: **Junie CLI 26.12.2** (JetBrains AI coding agent), headless on Linux.

## Workflow
1. **Guidelines first.** `.junie/guidelines.md` pins the constraints Junie must
   respect on every task: vanilla static web game, no build step/CDN, original
   IP only, pure engine + `node --test`, 60–90s sessions, and the GRID data
   rule (aggregate decks only, never raw data in the repo).
2. **Small, verifiable tasks.** Junie is given one module at a time with an
   explicit acceptance test (e.g. "create the scoring engine and its tests;
   run `node --test` and fix until green"), so every Junie output lands with
   proof, not vibes.
3. **Human review gate.** Every Junie diff is read before commit; scoring
   thresholds, deck content and copy are human decisions.

## Honest status log
- 25 Dec 2026: Junie CLI installed and smoke-tested headless (`--help`/`--version`).
- 26 Dec 2026: Junie CLI authentication with the hackathon token succeeded
  ("Authenticated successfully"). The model-service call is currently blocked
  by a credential-host registration gap in our environment (the token is not
  forwarded to the model host), so the first full Junie coding task has not
  completed yet. This file will be updated with the real task log — prompts,
  diffs, test runs — once that is resolved. Nothing here is staged: if Junie
  did not produce it, this file will not claim it did.
