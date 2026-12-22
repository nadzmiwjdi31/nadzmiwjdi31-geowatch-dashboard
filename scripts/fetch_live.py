#!/usr/bin/env python3
"""Build data/live.json: a saved copy of the live sources, refreshed on a schedule.

    python3 scripts/fetch_live.py [--previous URL_OR_PATH] [--out data/live.json]

Each source is fetched on its own. If one fails, its last good copy (from
--previous) is kept with its original time, so the page can say how old it is.
Google News is deliberately not saved: its feed terms limit it to feed readers.
Standard library only.
"""
import argparse, html, json, os, re, sys, threading, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = "Mozilla/5.0 (compatible; GeoWatchBot/1.0)"
FEEDS = {
    "Free Malaysia Today": "https://www.freemalaysiatoday.com/category/nation/feed/",
    "Malay Mail": "https://www.malaymail.com/feed/rss/malaysia",
    "Malaysiakini": "https://www.malaysiakini.com/rss/en/news.rss",
}
GDELT = "https://api.gdeltproject.org/api/v2/doc/doc"
GDELT_QUERY = ('(politics OR parliament OR minister OR election OR "Dewan Rakyat" OR MACC OR UMNO OR PAS OR PKR OR DAP OR Bersatu) '
               "sourcecountry:malaysia")
DOSM = "https://api.data.gov.my/data-catalogue/"
KEEP_DAYS = 7


def now():
    return datetime.now(timezone.utc)


def iso(d):
    return d.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def get(url, timeout=25, tries=2, wait=4):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except Exception:
            if i + 1 == tries:
                raise
            time.sleep(wait * (i + 1))


def clean(text, limit=None):
    t = re.sub(r"<[^>]+>", " ", html.unescape(text or ""))
    t = re.sub(r"\s+", " ", html.unescape(t)).strip()
    return t[:limit] if limit else t


def parse_date(text):
    try:
        d = parsedate_to_datetime(text)
    except (TypeError, ValueError):
        try:
            d = datetime.fromisoformat((text or "").replace("Z", "+00:00"))
        except ValueError:
            return None
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)


def parse_rss(raw, source, at=None):
    at = at or now()
    out = []
    for it in ET.fromstring(raw).iter("item"):
        title, link, date = clean(it.findtext("title")), (it.findtext("link") or "").strip(), parse_date(it.findtext("pubDate"))
        # An undated or future-dated story cannot be placed on a timeline: skip it.
        if not title or not re.match(r"https?://", link) or not date or date > at + timedelta(hours=1):
            continue
        if date < at - timedelta(days=KEEP_DAYS):
            continue
        desc, img = it.findtext("description") or "", ""
        for el in it.iter():
            if el.tag.split("}")[-1] in ("enclosure", "content", "thumbnail") and re.match(r"https?://", el.get("url") or ""):
                img = el.get("url")
                break
        if not img:
            m = re.search(r"<img[^>]+src=[\"']([^\"']+)", html.unescape(desc))
            img = m.group(1) if m else ""
        out.append({"title": title, "link": link, "date": iso(date), "desc": clean(desc, 260), "img": img, "source": source})
    if not out:
        raise ValueError("no recent items")
    return out


_gdelt_turn = threading.Lock()


def gdelt(params):
    url = GDELT + "?" + urllib.parse.urlencode({"format": "json", **params})
    with _gdelt_turn:  # GDELT allows one request every 5 seconds
        try:
            raw = get(url, timeout=25, tries=2, wait=8).decode("utf-8", "replace")
        finally:
            time.sleep(6)
    if not raw.lstrip().startswith("{"):
        raise ValueError("GDELT: " + raw[:80].strip())
    return json.loads(raw, strict=False)


def gdelt_date(s):
    return datetime.strptime(s, "%Y%m%dT%H%M%SZ").replace(tzinfo=timezone.utc)


def parse_gdelt_articles(doc):
    # Topic and state tagging reads English and Malay only.
    out = [{"title": clean(a["title"]), "link": a["url"], "date": iso(gdelt_date(a["seendate"])), "desc": "",
            "img": a.get("socialimage") or "", "source": a["domain"]}
           for a in doc.get("articles", []) if a.get("language") in ("English", "Malay")]
    if not out:
        raise ValueError("no articles")
    return out


def parse_tone(doc):
    data = (doc.get("timeline") or [{}])[0].get("data") or []
    if not data:
        raise ValueError("empty timeline")
    return [{"date": iso(gdelt_date(d["date"])), "value": round(d["value"], 3)} for d in data]


def dosm(cid, **params):
    doc = json.loads(get(DOSM + "?" + urllib.parse.urlencode({"id": cid, "meta": "true", **params}, safe="@,"), timeout=40))
    if not doc.get("data"):
        raise ValueError(f"{cid}: no rows")
    return doc["data"]


def yoy(rows):
    """Year-on-year % change from index levels; months with no year-earlier level are dropped."""
    idx = {r["date"][:7]: r["index"] for r in rows if r.get("index")}
    out = []
    for m in sorted(idx):
        base = idx.get(f"{int(m[:4]) - 1}{m[4:]}")
        if base:
            out.append({"date": m + "-01", "value": round((idx[m] / base - 1) * 100, 2)})
    return out


def economy():
    ur = sorted(({"date": r["date"], "value": r["u_rate"]} for r in dosm("lfs_month", sort="-date", limit=24) if r.get("u_rate") is not None), key=lambda r: r["date"])
    cpi = yoy(dosm("cpi_headline", filter="overall@division", sort="-date", limit=40))[-24:]
    if not ur or not cpi:
        raise ValueError("incomplete")
    return {"ur": ur, "cpi": cpi}


def population():
    rows = dosm("population_state", filter="overall_age@age,overall_sex@sex,overall_ethnicity@ethnicity", sort="-date", limit=40)
    date = max(r["date"] for r in rows)
    states = {r["state"]: r["population"] for r in rows if r["date"] == date}
    if len(states) != 16:
        raise ValueError(f"expected 16 states, got {len(states)}")
    return {"date": date, "states": states}


def load_previous(where):
    if not where:
        return {}
    try:
        raw = get(where) if re.match(r"https?://", where) else open(where, "rb").read()
        doc = json.loads(raw)
        return doc.get("sections", {}) if isinstance(doc, dict) else {}
    except Exception as e:  # first run, or the site is not up yet
        print(f"no previous copy: {e}")
        return {}


def collect(jobs, previous, at=None):
    """Run every job at once; on failure keep the previous section with its original time."""
    def run(name):
        try:
            return {"fetched": iso(at or now()), "ok": True, "data": jobs[name]()}, "ok    " + name
        except Exception as e:
            old = previous.get(name)
            return ({**old, "ok": False} if old and old.get("data") else None), f"FAIL  {name}: {e}"

    sections = {}
    with ThreadPoolExecutor(max_workers=8) as pool:
        for name, (section, line) in zip(jobs, pool.map(run, jobs)):
            print(line)
            if section:
                sections[name] = section
    return sections


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--previous")
    ap.add_argument("--out", default=os.path.join(ROOT, "data", "live.json"))
    ap.add_argument("--skip", nargs="*", default=[], help="section names to leave out, e.g. gdelt tone")
    a = ap.parse_args()

    jobs = {f"feed:{n}": (lambda n=n, u=u: parse_rss(get(u), n)) for n, u in FEEDS.items()}
    jobs["gdelt"] = lambda: parse_gdelt_articles(gdelt({"query": GDELT_QUERY, "mode": "artlist", "maxrecords": 200, "sort": "datedesc", "timespan": "7d"}))
    jobs["tone"] = lambda: parse_tone(gdelt({"query": GDELT_QUERY, "mode": "timelinetone", "timespan": "30d", "timelinesmooth": 3}))
    jobs["economy"] = economy
    jobs["population"] = population
    for name in a.skip:
        jobs.pop(name, None)
    sections = collect(jobs, load_previous(a.previous))
    if not sections:
        sys.exit("every source failed and there is no earlier copy; nothing written")
    with open(a.out, "w") as f:
        json.dump({"generated": iso(now()), "sections": sections}, f, ensure_ascii=False, separators=(",", ":"))
    print(f"wrote {a.out}: {len(sections)} of {len(jobs)} sections")


if __name__ == "__main__":
    main()
