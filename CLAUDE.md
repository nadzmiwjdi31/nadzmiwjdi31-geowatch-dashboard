# GeoWatch Malaysia

Static dashboard: plain HTML, CSS and JavaScript, no build step. See `README.md` for features and data sources, `handover/` for project history.

- Run: `python3 -m http.server 8000`. Test: `node --test tests/*.test.cjs` and `python3 -m unittest discover -s tests`.
- `assets/js/config.js` holds sources and hand-checked facts; `lib.js` holds pure, tested rules; `app.js` does everything on the page.
- `scripts/fetch_live.py` makes `data/live.json`, which is never committed.
- Never invent a figure or name. Every hand-set fact needs a source link and a check date. If data is missing or old, the page must say so.
- Politics moves fast: search the news before changing or trusting a head of government, ruling bloc or the federal note.
- Scripts use the Python standard library only. Do not save or republish Google News feeds (their terms).
- After a page change, look at it at 1440px and 390px wide, including with the news sources blocked.
- The repository is public: no personal details or keys.
