#!/usr/bin/env python3
"""Regenerate src/deck.js from anonymised AGGREGATE statistics of the official
GRID starter data (cloud9esports/stl-hackathon-2026-grid-starter).

License discipline: the raw data is proprietary and must never be committed
to this repository. This script reads a local clone OUTSIDE the repo
($STL_DATA_DIR), aggregates round-state -> outcome counts, and writes only
anonymised aggregate situations + base rates. No team/player/map names, no
raw events, no extracts.

Status: written 26 Dec 2026; first run pending (see README "Data").
Usage: STL_DATA_DIR=../stl-hackathon-2026-grid-starter python3 tools/build_deck.py
"""
import os, pathlib, sys

DATA = pathlib.Path(os.environ.get("STL_DATA_DIR", "../stl-hackathon-2026-grid-starter"))

def main() -> int:
    if not (DATA / "val").is_dir():
        print(f"GRID starter data not found at {DATA} — clone it next to this repo first.")
        return 1
    # Aggregation design (state key -> wins/total):
    #   key = (alive_us, alive_them, spike_state, clock_bucket, economy_tier)
    #   correctCall = modal next team action in that state across the corpus
    #   baseRate    = round-win % for the team in that state, sample = count
    # Streaming parse via `zstd -dc` per series file; merge partial
    # seriesState by id; skip sessions flagged valid:false.
    print("Pipeline scaffold ready; aggregation run is the next step.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
