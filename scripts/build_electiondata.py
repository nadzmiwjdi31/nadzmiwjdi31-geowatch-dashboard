#!/usr/bin/env python3
"""Build data/electiondata.json from ElectionData.MY (CC0, https://electiondata.my).

Downloads the "headline" ballots + stats tables for federal, every state and
by-elections, and condenses them into the small snapshot the dashboard reads.
Standard library only. Re-run after any election:

    python3 scripts/build_electiondata.py
"""
import csv, io, json, os, sys, urllib.request
from collections import Counter, defaultdict
from datetime import datetime, timezone

LAKE = "https://lake.electiondata.my/results_headline/headline_{kind}_{key}.csv"
OUT = os.path.join(os.path.dirname(__file__), "..", "data", "electiondata.json")

# ElectionData.MY state code -> (ISO 3166-2 code used by the dashboard, display name)
STATES = {
    "pls": ("MY-09", "Perlis"), "kdh": ("MY-02", "Kedah"), "png": ("MY-07", "Penang"),
    "prk": ("MY-08", "Perak"), "ktn": ("MY-03", "Kelantan"), "trg": ("MY-11", "Terengganu"),
    "phg": ("MY-06", "Pahang"), "sgr": ("MY-10", "Selangor"), "nsn": ("MY-05", "Negeri Sembilan"),
    "mlk": ("MY-04", "Melaka"), "jhr": ("MY-01", "Johor"), "sbh": ("MY-12", "Sabah"), "swk": ("MY-13", "Sarawak"),
}
# ElectionData.MY "state" column -> ISO (for federal seats, incl. federal territories)
STATE_NAME_ISO = {
    "Perlis": "MY-09", "Kedah": "MY-02", "Pulau Pinang": "MY-07", "Perak": "MY-08", "Kelantan": "MY-03",
    "Terengganu": "MY-11", "Pahang": "MY-06", "Selangor": "MY-10", "Negeri Sembilan": "MY-05",
    "Melaka": "MY-04", "Johor": "MY-01", "Sabah": "MY-12", "Sarawak": "MY-13",
    "W.P. Kuala Lumpur": "MY-14", "W.P. Putrajaya": "MY-16", "W.P. Labuan": "MY-15",
}


def fetch(kind, key):
    url = LAKE.format(kind=kind, key=key)
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "geowatch-build"}), timeout=60) as r:
        return list(csv.DictReader(io.StringIO(r.read().decode("utf-8"))))


def bloc(row):
    """Coalition if the candidate ran in one, otherwise the party (independents -> BEBAS)."""
    c = row["coalition"]
    return row["party_on_ballot"] if c in ("ALONE", "", None) else c


def num(v, cast=int):
    try:
        return cast(v)
    except (TypeError, ValueError):
        return None


def summarise(ballots, stats, election, date_from=None):
    """Seats, votes and turnout for one election (e.g. 'GE-15' or 'SE-16')."""
    rows = [r for r in ballots if r["election"] == election and (not date_from or r["date"] >= date_from)]
    st = [r for r in stats if r["election"] == election and (not date_from or r["date"] >= date_from)]
    seats = Counter(bloc(r) for r in rows if r["result"].startswith("won"))
    votes = Counter()
    for r in rows:
        votes[bloc(r)] += num(r["votes"]) or 0
    total_votes = sum(votes.values()) or 1
    contested = [r for r in st if num(r["voters_total"]) and num(r["ballots_issued"])]
    voters = sum(num(r["voters_total"]) for r in contested)
    issued = sum(num(r["ballots_issued"]) for r in contested)
    # Main polling day: a seat postponed to a later date must not re-date the whole election.
    dates = Counter(r["date"] for r in rows).most_common(1)
    return {
        "election": election,
        "date": dates[0][0] if dates else None,
        "seats_total": sum(seats.values()),
        "seats": dict(seats.most_common()),
        "vote_share": {k: round(v / total_votes * 100, 2) for k, v in votes.most_common() if v / total_votes >= 0.005},
        "turnout": round(issued / voters * 100, 2) if voters else None,
        "voters": sum(num(r["voters_total"]) or 0 for r in st),
    }


def main():
    out = {
        "source": "ElectionData.MY (https://electiondata.my), CC0 public domain",
        "generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }

    # ---- Federal
    fb, fs = fetch("ballots", "federal"), fetch("stats", "federal")
    ges = sorted({r["election"] for r in fb}, key=lambda e: int(e.split("-")[1]))
    latest_ge = ges[-1]
    out["federal"] = summarise(fb, fs, latest_ge)
    # seats per state in the latest GE
    per_state = defaultdict(Counter)
    for r in fb:
        if r["election"] == latest_ge and r["result"].startswith("won"):
            per_state[STATE_NAME_ISO.get(r["state"], r["state"])][bloc(r)] += 1
    out["federal"]["seats_by_state"] = {k: dict(v.most_common()) for k, v in per_state.items()}
    # turnout history (all general elections)
    hist = []
    for ge in ges:
        st = [r for r in fs if r["election"] == ge and num(r["voters_total"]) and num(r["ballots_issued"])]
        if st:
            v = sum(num(r["voters_total"]) for r in st)
            i = sum(num(r["ballots_issued"]) for r in st)
            hist.append({"election": ge, "year": st[0]["date"][:4], "turnout": round(i / v * 100, 2), "voters": sum(num(r["voters_total"]) or 0 for r in fs if r["election"] == ge)})
    out["federal"]["turnout_history"] = hist

    # ---- States: latest and previous state election
    out["states"] = {}
    for key, (iso, name) in STATES.items():
        b, s = fetch("ballots", "state_" + key), fetch("stats", "state_" + key)
        # an election id can be reused across decades in the archive; order by date
        by_el = defaultdict(set)
        for r in b:
            by_el[r["election"]].add(r["date"])
        order = sorted(by_el, key=lambda e: max(by_el[e]))
        latest, prev = order[-1], (order[-2] if len(order) > 1 else None)
        start = lambda e: str(int(max(by_el[e])[:4]) - 1)  # keep the main polling-day window
        rec = summarise(b, s, latest, start(latest))
        rec["name"] = name
        rec["previous"] = summarise(b, s, prev, start(prev)) if prev else None
        if rec["previous"]:
            rec["previous"].pop("vote_share", None)
        out["states"][iso] = rec
        print(f"{name:16} {latest} {rec['date']} {rec['seats']}", file=sys.stderr)

    # ---- Recent by-elections (winners + runner-up margin)
    bb, bs = fetch("ballots", "byelections"), fetch("stats", "byelections")
    stats_by = {(r["date"], r["seat"]): r for r in bs}
    wins = sorted((r for r in bb if r["result"].startswith("won")), key=lambda r: r["date"], reverse=True)[:12]
    out["byelections"] = [{
        "date": r["date"], "seat": r["seat"], "state": r["state"], "winner": r["name"],
        "party": r["party_on_ballot"], "bloc": bloc(r), "votes_perc": num(r["votes_perc"], float),
        "majority": num(stats_by.get((r["date"], r["seat"]), {}).get("majority")),
        "turnout": num(stats_by.get((r["date"], r["seat"]), {}).get("voter_turnout"), float),
    } for r in wins]

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(out, f, separators=(",", ":"), ensure_ascii=False)
    print(f"wrote {os.path.relpath(OUT)} ({os.path.getsize(OUT)} bytes)", file=sys.stderr)


if __name__ == "__main__":
    main()
