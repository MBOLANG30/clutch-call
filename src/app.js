import { CALLS, SECONDS_PER_CALL, scoreCall, pickSession, gradeSession, bestStreak } from "./engine.js";
import { DECK, DECK_META } from "./deck.js";
import { escapeHtml, parseBoard, addScore, topRows } from "./board.js";

const $ = (id) => document.getElementById(id);
const screens = ["attract", "play", "reveal", "final"];
let session = [], idx = 0, results = [], timer = null, deadline = 0, idleTimer = null;

function show(name) {
  screens.forEach((s) => ($("screen-" + s).hidden = s !== name));
  $("hud").hidden = !(name === "play" || name === "reveal");
  resetIdle(name);
}
function resetIdle(name) {
  clearTimeout(idleTimer);
  if (name !== "attract") idleTimer = setTimeout(() => { stopTimer(); show("attract"); renderBoards(); }, 90000);
}
function pips(n, cls) {
  let h = `<span class="pips ${cls}">`;
  for (let i = 0; i < 5; i++) h += `<span class="${i < n ? "on" : "off"}">●</span>`;
  return h + "</span>";
}
function boardHTML() {
  const rows = parseBoard(localStorage.getItem("clutchcall-board"));
  if (!rows.length) return "";
  return `<div class="board"><h3>🏆 BOOTH LEADERBOARD</h3><ol>` +
    topRows(rows, 5).map((r) => `<li>${escapeHtml(r.name)} <span class="pts">${Number(r.score) || 0}</span></li>`).join("") + "</ol></div>";
}
function renderBoards() { $("board-attract").innerHTML = boardHTML(); $("board-final").innerHTML = boardHTML(); }

function start() {
  $("coach-rating-status").textContent = "";
  session = pickSession(DECK); idx = 0; results = [];
  nextRound();
}
function hud() {
  $("hud-round").textContent = `ROUND ${Math.min(idx + 1, session.length)}/${session.length}`;
  $("hud-score").textContent = `SCORE ${results.reduce((s, r) => s + r.points, 0)}`;
}
function nextRound() {
  if (idx >= session.length) return finish();
  const s = session[idx];
  hud();
  $("situation").innerHTML = `
    <div class="sit-head">${s.headline}</div>
    <div class="state-grid">
      <div class="stat"><div class="k">YOUR TEAM ALIVE</div><div class="v">${pips(s.aliveUs, "us")} ${s.aliveUs}</div></div>
      <div class="stat"><div class="k">OPPONENTS ALIVE</div><div class="v">${pips(s.aliveThem, "them")} ${s.aliveThem}</div></div>
      <div class="stat"><div class="k">SPIKE</div><div class="v">${s.spike}</div></div>
      <div class="stat"><div class="k">ROUND CLOCK</div><div class="v">${s.clock}</div></div>
      <div class="stat"><div class="k">MAP STATE</div><div class="v">${s.scoreLabel}</div></div>
      <div class="stat"><div class="k">YOUR ECONOMY</div><div class="v">${s.economy}</div></div>
    </div>`;
  $("calls").innerHTML = CALLS.map((c, i) =>
    `<button class="call" data-call="${c}">${c}<small>${["commit together", "play the clock", "keep the guns", "take it back"][i]} · key ${i + 1}</small></button>`).join("");
  document.querySelectorAll(".call").forEach((b) => b.onclick = () => answer(b.dataset.call));
  show("play");
  deadline = performance.now() + SECONDS_PER_CALL * 1000;
  stopTimer();
  timer = setInterval(() => {
    const left = Math.max(0, deadline - performance.now());
    $("timerbar").style.width = (left / (SECONDS_PER_CALL * 1000) * 100) + "%";
    const danger = left <= 3000;
    $("timerbar").classList.toggle("danger", danger);
    document.querySelector(".timerwrap").classList.toggle("danger", danger);
    if (left <= 0) answer(null);
  }, 50);
}
function stopTimer() { if (timer) clearInterval(timer); timer = null; }
function answer(choice) {
  stopTimer();
  const s = session[idx];
  const secondsLeft = Math.max(0, (deadline - performance.now()) / 1000);
  const points = scoreCall(s, choice, secondsLeft);
  results.push({ points, choice });
  const right = points > 0;
  $("reveal").innerHTML = `<div class="reveal">
    <div class="verdict ${right ? "good" : "bad"}">${choice === null ? "⏱ Time! No call made." : right ? `✅ That's the coach call! +${points}` : `❌ The coach call was ${s.correctCall}.`}</div>
    <p>${s.outcome}</p>
    <div class="base">📊 <b>Base rate:</b> teams in this anonymised state bucket won the round <b>${s.baseRate}%</b> of the time
    across <b>${s.sample.toLocaleString()}</b> professional rounds in the GRID aggregate.
    <div class="basebar" role="img" aria-label="Base rate ${s.baseRate} percent"><i style="width:${s.baseRate}%"></i></div></div></div>`;
  idx++; hud();
  $("btn-next").textContent = idx >= session.length ? "SEE MY COACH RATING →" : "NEXT ROUND →";
  show("reveal");
}
function finish() {
  const g = gradeSession(results);
  $("coach-rating-status").textContent = `Your coach rating: ${g.title}`;
  $("final").innerHTML = `<div style="text-align:center">
    <div class="k" style="letter-spacing:3px;color:#8fd0ff;font-weight:800">YOUR COACH RATING</div>
    <div class="title-big">${g.title}</div>
    <p style="font-size:20px">${g.correct}/${g.rounds} coach calls matched · Best streak: ${bestStreak(results)} · <b>${g.total} points</b></p></div>`;
  $("save-form").hidden = false;
  renderBoards(); show("final");
}
$("btn-start").onclick = start;
$("btn-again").onclick = () => { show("attract"); renderBoards(); };
$("btn-next").onclick = nextRound;
$("save-form").onsubmit = (e) => {
  e.preventDefault();
  const name = ($("player-name").value.trim() || "Coach").slice(0, 14);
  const rows = parseBoard(localStorage.getItem("clutchcall-board"));
  localStorage.setItem("clutchcall-board", JSON.stringify(addScore(rows, { name, score: gradeSession(results).total })));
  $("save-form").hidden = true; renderBoards();
};
document.addEventListener("keydown", (e) => {
  if (!$("screen-play").hidden && ["1", "2", "3", "4"].includes(e.key)) answer(CALLS[Number(e.key) - 1]);
  else if (!$("screen-reveal").hidden && (e.key === "Enter" || e.key === " ")) nextRound();
  else if (!$("screen-attract").hidden && e.key === "Enter") start();
});
$("deck-note").textContent = DECK_META.note;
renderBoards(); show("attract");
