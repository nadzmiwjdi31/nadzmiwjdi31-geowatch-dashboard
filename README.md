# GeoWatch Malaysia — Political Monitoring Dashboard

A modern, static (no build step) dashboard that tracks domestic political developments across Malaysia's 13 states and 3 federal territories using **open sources only**.

![sections](https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=60)

## Features
- **Election results from [ElectionData.MY](https://electiondata.my/data-catalogue)** (CC0): GE15 seats and votes, every state's latest state election (including the 2026 Johor, Negeri Sembilan, Melaka and Sarawak polls), turnout and registered voters since 1955, and live by-election results.
- **Live headline ticker and news feed** from Bernama, Astro Awani, BFM 89.9, SPR/Election Commission coverage, Free Malaysia Today, Malay Mail, The Star, Malaysiakini and Google News (RSS), plus the GDELT global news index. Stories are de-duplicated, tagged by topic (Parliament, Elections, Economy, Governance & Courts, Parties, Policy & Society) and by state, and can be searched and filtered.
- **Data insight slides** (auto-advancing carousel, Chart.js):
  1. Dewan Rakyat composition (GE15)
  2. Popular vote vs seat share
  3. Which bloc governs each state
  4. Latest state election results, all 13 states (ElectionData.MY)
  5. Turnout and registered voters since 1955 (ElectionData.MY)
  6. Recent by-elections (live, ElectionData.MY)
  7. Media tone on Malaysian politics, last 30 days (live, GDELT)
  8. News volume by topic (live)
  9. State mentions in the news (live)
  10. Unemployment and CPI inflation (live, OpenDOSM)
- **Quote of the Week**: analyst, academic and observer commentary pulled automatically from the week's coverage. A featured quote links to its story, and more views are listed alongside. Headline paraphrases are labelled so they aren't mistaken for direct quotes. Pin your own quote with `curatedQuotes` in `config.js`.
- **Interactive state map** (Leaflet + Natural Earth boundaries) with five views: ruling bloc, news activity, population, parliament seats and turnout. Click a state for its profile, latest state election result, the GE15 seats won there and its latest stories.
- **KPI strip**: PM, seats, statutory parliament-dissolution countdown, stories tracked, media tone, unemployment.
- **Source status panel** that shows which live sources responded.
- Auto-refreshes every 15 minutes. Responsive down to mobile.

## Run locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```
(Opening `index.html` directly via `file://` will block the GeoJSON fetch, so use a local server.)

## Deploy (GitHub Pages)
Settings → Pages → Source: **GitHub Actions**. `.github/workflows/site.yml` then runs the tests, collects fresh data and publishes, on every push to `main` and every 30 minutes. GitHub pauses scheduled runs after 60 days without repository activity; re-enable them in the Actions tab.

"Deploy from a branch" also works, but there is no saved copy of the news, so each visitor's browser has to reach the feeds through public relays, which often fail.

## Saved copy of live data
`scripts/fetch_live.py` writes `data/live.json` (not committed): direct publisher feeds, GDELT, unemployment, CPI and population. If a source fails, its last good copy is kept with its original time. The page uses the copy when it is under 3 hours old and otherwise calls the source itself. Google News is not saved, because its feed terms limit it to personal feed readers.

## Tests
```bash
node --test tests/*.test.cjs
python3 -m unittest discover -s tests
```

## Open data sources
| Source | Used for |
|---|---|
| RSS: FMT, Malay Mail, Malaysiakini | Headlines, from the saved copy, or via the CORS readers rss2json / allorigins / codetabs |
| Google News RSS, scoped to bernama.com, astroawani.com, bfm.my, thestar.com.my, plus SPR and analyst queries | Bernama, Astro Awani, BFM, The Star, Election Commission news, analyst quotes |
| [MySPR](https://mysprsemak.spr.gov.my/), [SPR](https://www.spr.gov.my/), [Parlimen](https://www.parlimen.gov.my/) | Quick links to official portals (these have no public feed) |
| [GDELT DOC 2.0 API](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/) | Article list and media tone timeline |
| [OpenDOSM / data.gov.my API](https://developer.data.gov.my/) | Unemployment (`lfs_month`), CPI (`cpi_headline`), population (`population_state`) |
| [ElectionData.MY](https://electiondata.my/data-catalogue) (CC0) | Federal, state and by-election results (`lake.electiondata.my` CSVs) |
| [Natural Earth](https://www.naturalearthdata.com/) | State boundaries (public domain, bundled in `data/`) |
| Unsplash | Photography |

## Refreshing election data
`data/electiondata.json` is a small snapshot built from ElectionData.MY's CSV tables. Rebuild it after any election (standard-library Python, no installs):
```bash
python3 scripts/build_electiondata.py
```
By-elections are fetched live in the browser on every page load, so new by-election results show up without a rebuild.

## Updating reference data
Election *results* come from ElectionData.MY. The federal note, the bloc leading each state and each head of government are set by hand in **`assets/js/config.js`**. Every state carries its own source link (`mbUrl`) and check date (`mbAsOf`), shown in the state panel. When you change a name, change both. The tests fail if a source is missing or an election year disagrees with ElectionData.MY.

## Structure
```
index.html
assets/css/style.css
assets/js/config.js   ← sources, images, reference data
assets/js/lib.js      ← tagging and status rules (tested)
assets/js/app.js      ← fetching, slides, map, feed
scripts/              ← data builders (standard-library Python)
tests/
data/malaysia-states.geojson
vendor/               ← Leaflet 1.9.4, Chart.js 4 (MIT/BSD licences included)
```
