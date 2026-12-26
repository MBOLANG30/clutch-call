#!/usr/bin/env python3
"""Regenerate the aggregate situation deck from the official GRID starter data.

License discipline: raw GRID data is proprietary and must never be committed
to this repository. Run this against a local clone OUTSIDE the repo:
  STL_DATA_DIR=../stl-hackathon-2026-grid-starter python3 tools/build_deck.py
It reads $STL_DATA_DIR/val/*.zst (or $STL_DATA_DIR/*.zst), aggregates
freeze-end, first-kill and post-plant state buckets -> round-win base rates,
and writes only anonymised aggregate situations to src/deck.js. No team,
player or map names, no raw events, no extracts.

First-kill note: kill events carry delta state only (no team alive counts in
seriesState), so that bucket merges the freeze-end state with the victim side
from target.state; first kill means 5v4 for the killer's team, and only
pre-plant first kills count so the in-game spike state stays true.

Runs: 26 Dec 2026 morning 79 series / 3,636 rounds; evening corpus enlarged
to 320 series with first-kill buckets added (numbers in src/deck.js header).
"""
import subprocess, json, collections, glob, os, multiprocessing

raw_dir = os.environ.get("STL_DATA_DIR", "../stl-hackathon-2026-grid-starter")
if os.path.isdir(os.path.join(raw_dir, "val")):
    raw_dir = os.path.join(raw_dir, "val")
out_path = os.path.join(os.path.dirname(__file__), "..", "src", "deck.js")
_agg_path = "/tmp/clutch-call-aggregate.json"
files = sorted(glob.glob(os.path.join(raw_dir, "*.zst")))

def active_game(ss):
    games = ss.get("games") or []
    act = [g for g in games if g.get("started") and not g.get("finished")]
    if act:
        return act[-1]
    started = [g for g in games if g.get("started")]
    return started[-1] if started else (games[-1] if games else None)

def teams_by_side(g):
    out = {}
    for t in (g or {}).get("teams", []):
        if t.get("side") in ("attacker", "defender"):
            out[t["side"]] = t
    return out

def alive(team):
    return sum(1 for p in team.get("players", []) if p.get("alive"))

def econ_tier(team):
    lv = team.get("loadoutValue") or 0
    if lv >= 20000: return "Full buy"
    if lv >= 12000: return "Half buy"
    if lv >= 6000: return "Force buy"
    return "Eco"

def process_file(path):
    buckets, wins, stats = collections.Counter(), collections.Counter(), collections.Counter()
    # grep in C first: each series decompresses to ~150MB of JSONL and only
    # ~500 lines carry the five event types the buckets need.
    proc = subprocess.Popen(
        "zstd -dc %s | grep -E 'game-started-round|team-won-round|"
        "round-ended-freezetime|player-killed-player|player-completed-plantBomb'"
        % subprocess.list2cmdline([path]),
        shell=True, stdout=subprocess.PIPE, text=True)
    pending, round_open, first_kill_done = [], False, False
    freeze_state, planted, series_valid = None, False, True
    for line in proc.stdout:
        try:
            obj = json.loads(line)
        except Exception:
            stats["parse_errors"] += 1
            continue
        for ev in obj.get("events", []):
            t = ev.get("type")
            if t == "game-started-round":
                pending, round_open = [], True
                first_kill_done, freeze_state, planted = False, None, False
                stats["rounds"] += 1
                continue
            if t == "team-won-round":
                winner_id = (ev.get("actor") or {}).get("id")
                for key, pid in pending:
                    buckets[key] += 1
                    if pid == winner_id:
                        wins[key] += 1
                pending, round_open = [], False
                continue
            if not round_open:
                continue
            if t == "player-killed-player":
                if first_kill_done:
                    continue
                first_kill_done = True
                if freeze_state and not planted:
                    atk_id, dfn_id, ea, ed, sa, sd = freeze_state
                    victim = ((ev.get("target") or {}).get("state") or {}).get("side")
                    killer = ((ev.get("actor") or {}).get("state") or {}).get("side")
                    if victim == "defender" and killer == "attacker":
                        pending.append((("firstkill", 5, 4, ea, ed, sa, sd), atk_id))
                        stats["firstkill_snaps"] += 1
                    elif victim == "attacker" and killer == "defender":
                        pending.append((("firstkill-def", 5, 4, ed, ea, sd, sa), dfn_id))
                        stats["firstkill_snaps"] += 1
                continue
            ss = ev.get("seriesState") or {}
            if ss.get("valid") is False:
                series_valid = False
            sides = teams_by_side(active_game(ss))
            if len(sides) < 2:
                continue
            atk, dfn = sides["attacker"], sides["defender"]
            if t == "round-ended-freezetime":
                freeze_state = (atk.get("id"), dfn.get("id"), econ_tier(atk),
                                econ_tier(dfn), atk.get("score", 0), dfn.get("score", 0))
                pending.append((("freeze", alive(atk), alive(dfn), econ_tier(atk),
                                 econ_tier(dfn), atk.get("score", 0),
                                 dfn.get("score", 0)), atk.get("id")))
                stats["freeze_snaps"] += 1
            elif t == "player-completed-plantBomb":
                planted = True
                pending.append((("plant", alive(dfn), alive(atk), econ_tier(dfn),
                                 econ_tier(atk), dfn.get("score", 0),
                                 atk.get("score", 0)), dfn.get("id")))
                stats["plant_snaps"] += 1
    proc.wait()
    stats["series_files"] += 1
    if not series_valid:
        stats["series_flagged_invalid_somewhere"] += 1
    return buckets, wins, stats

if __name__ == "__main__":
    buckets, wins, stats = collections.Counter(), collections.Counter(), collections.Counter()
    with multiprocessing.Pool(processes=min(6, len(files) or 1)) as pool:
        for b, w, st in pool.imap_unordered(process_file, files, chunksize=4):
            buckets.update(b); wins.update(w); stats.update(st)

    # Coarsen: drop exact score, keep score-diff bucket; aggregate again
    coarse_b, coarse_w = collections.Counter(), collections.Counter()
    for key, total in buckets.items():
        moment, au, at, eu, et, su, st = key
        diff = su - st
        db = "ahead" if diff >= 3 else ("behind" if diff <= -3 else "close")
        ck = (moment, au, at, eu, et, db)
        coarse_b[ck] += total
        coarse_w[ck] += wins[key]

    rows = []
    for ck, total in coarse_b.most_common():
        if total < 15:
            continue
        moment, au, at, eu, et, db = ck
        rows.append({"moment": moment, "aliveUs": au, "aliveThem": at,
                     "econUs": eu, "econThem": et, "scoreState": db,
                     "sample": total, "winRate": round(100 * coarse_w[ck] / total)})
    out = {"stats": dict(stats), "buckets_total": len(coarse_b), "rows": rows}
    with open(_agg_path, "w") as f:
        json.dump(out, f, indent=1)
    print(json.dumps({"stats": dict(stats), "buckets_total": len(coarse_b),
                      "rows_ge15": len(rows), "top": rows[:15]}, indent=1))

    # --- deck generation from aggregate buckets ---
    #!/usr/bin/env python3
    import json
    agg = out
    rows = agg['rows']; stats = agg['stats']
    rank = {"Eco":0,"Force buy":1,"Half buy":2,"Full buy":3}
    def correct(r):
        if r['moment']=='freeze':
            d = rank[r['econUs']] - rank[r['econThem']]
            if d >= 1: return "Push"
            if d <= -2: return "Push"
            if d == -1: return "Hold"
            return "Push" if r['scoreState']=='behind' else "Hold"
        if r['moment']=='firstkill':  # attacker view, 5v4, spike not planted
            d = rank[r['econUs']] - rank[r['econThem']]
            return "Hold" if d <= -2 else "Push"
        if r['moment']=='firstkill-def':  # defender view, 5v4
            return "Hold"
        # plant, defender view
        if r['aliveUs'] >= r['aliveThem']: return "Retake"
        if r['aliveUs'] >= 3 and r['aliveThem'] - r['aliveUs'] == 1 and r['winRate'] >= 15: return "Retake"
        return "Save"
    def headline(r):
        if r['moment']=='freeze':
            return f"Freeze time over — {r['econUs'].lower()} vs {r['econThem'].lower()}"
        if r['moment'].startswith('firstkill'):
            side = "attacking" if r['moment']=='firstkill' else "defending"
            return f"First blood yours ({side}) — {r['aliveUs']}v{r['aliveThem']}, spike not planted"
        return f"Spike planted — retake {r['aliveUs']}v{r['aliveThem']}?"
    def outcome(r, call):
        side = "attacking" if r['moment'] in ('freeze','firstkill') else "defending"
        return (f"Across {r['sample']} pro rounds in this anonymised state bucket, the {side} team "
                f"won {r['winRate']}%. The coach call here is {call}: "
                + {"Push":"commit together while the economy/state favours pace.",
                   "Hold":"play the default and the clock; do not donate rifles into a stronger buy.",
                   "Retake":"group up and take the site back together before the spike timer runs out.",
                   "Save":"keep the remaining rifles — the next round is worth more than this retake."}[call])
    # select diverse 24: sort by sample desc within moment, greedy on (correct, econUs, aliveUs)
    selected=[]
    for moment, quota in (("freeze",8),("plant",8),("firstkill",4),("firstkill-def",4)):
        pool=[r for r in rows if r['moment']==moment and r['sample']>=17]
        pool.sort(key=lambda r:-r['sample'])
        chosen=[]; seen=set()
        for r in pool:
            k=(correct(r), r['econUs'], r['aliveUs'], r['aliveThem'], r['scoreState'])
            if k in seen: continue
            seen.add(k); chosen.append(r)
            if len(chosen)>=quota: break
        if len(chosen)<quota:
            for r in pool:
                if r not in chosen: chosen.append(r)
                if len(chosen)>=quota: break
        selected+=chosen
    print("selected", len(selected), [(r['moment'],correct(r),r['sample'],r['winRate']) for r in selected])
    def esc(s): return json.dumps(s)
    lines=[]
    lines.append("// Situation deck generated from anonymised AGGREGATE statistics of the official")
    lines.append("// GRID starter data (cloud9esports/stl-hackathon-2026-grid-starter), processed")
    lines.append(f"// 26 Dec 2026: {stats['series_files']} series, {stats['rounds']} rounds, "
                 f"{stats['freeze_snaps']} freeze-end + {stats.get('firstkill_snaps',0)} first-kill + {stats['plant_snaps']} post-plant state snapshots.")
    lines.append("// Only aggregate buckets (alive counts, economy tier, score state -> win rate +")
    lines.append("// sample) ship here. No raw GRID data, team, player or map names are committed.")
    lines.append("// Regenerate with tools/build_deck.py against a local GRID clone outside the repo.")
    lines.append("export const DECK_META = {")
    lines.append('  source: "grid-aggregate",')
    lines.append(f'  note: "Deck: anonymised aggregate pro states from {stats["series_files"]} GRID series / {stats["rounds"]:,} rounds. No raw match data ships with this game.",')
    lines.append("};")
    lines.append("const S = (headline, aliveUs, aliveThem, spike, clock, scoreLabel, economy, correctCall, outcome, baseRate, sample) =>")
    lines.append("  ({ headline, aliveUs, aliveThem, spike, clock, scoreLabel, economy, correctCall, outcome, baseRate, sample });")
    lines.append("export const DECK = [")
    score_label={"ahead":"Ahead on map","close":"Map close","behind":"Behind on map"}
    for r in selected:
        call=correct(r)
        spike = "Planted" if r['moment']=='plant' else "Not planted"
        clock = "1:40" if r['moment']=='freeze' else ("Early round" if r['moment'].startswith('firstkill') else "0:45 spike")
        econ = f"{r['econUs']} vs {r['econThem']}"
        lines.append("  S(%s,%d,%d,%s,%s,%s,%s,%s,%s,%d,%d)," % (
            esc(headline(r)), r['aliveUs'], r['aliveThem'], esc(spike), esc(clock),
            esc(score_label[r['scoreState']]), esc(econ), esc(call), esc(outcome(r,call)),
            r['winRate'], r['sample']))
    lines.append("];")
    out=out_path
    open(out,'w').write("\n".join(lines)+"\n")
    print("wrote", out)
