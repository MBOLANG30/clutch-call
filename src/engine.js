// Clutch Call — pure game engine (no DOM). Built for Cloud9 x JetBrains, Category 3.
export const CALLS = ["Push", "Hold", "Save", "Retake"];
export const SESSION_ROUNDS = 8;
export const SECONDS_PER_CALL = 8;

export function scoreCall(situation, choice, secondsLeft) {
  if (!choice || choice !== situation.correctCall) return 0;
  const t = Math.max(0, Math.min(SECONDS_PER_CALL, secondsLeft));
  return 100 + Math.round((t / SECONDS_PER_CALL) * 50);
}

export function maxScore(rounds = SESSION_ROUNDS) {
  return rounds * 150;
}

export function coachTitle(totalScore, max = maxScore()) {
  const pct = max > 0 ? (totalScore / max) * 100 : 0;
  if (pct >= 85) return "Head Coach";
  if (pct >= 65) return "Assistant Coach";
  if (pct >= 40) return "Analyst";
  return "Rookie";
}

export function shuffleDeck(deck, rng = Math.random) {
  const copy = deck.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickSession(deck, rounds = SESSION_ROUNDS, rng = Math.random) {
  return shuffleDeck(deck, rng).slice(0, Math.min(rounds, deck.length));
}

export function bestStreak(results) {
  let best = 0;
  let current = 0;
  for (const result of results) {
    current = result.points > 0 ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return best;
}

export function gradeSession(results) {
  const total = results.reduce((s, r) => s + r.points, 0);
  const correct = results.filter((r) => r.points > 0).length;
  return { total, correct, rounds: results.length, title: coachTitle(total, maxScore(results.length)) };
}
