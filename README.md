# GeoWatch Malaysia — Political Monitoring Dashboard

A modern, static (no build step) dashboard that tracks domestic political developments across Malaysia's 13 states and 3 federal territories using **open sources only**.

![sections](https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=60)

## Features
- **Live headline ticker and news feed** from Free Malaysia Today, Malay Mail, The Star, Malaysiakini and Google News (RSS), plus the GDELT global news index. Stories are de-duplicated, tagged by topic (Parliament, Elections, Economy, Governance & Courts, Parties, Policy & Society) and by state, and can be searched and filtered.
- **Data insight slides** (auto-advancing carousel, Chart.js):
  1. Dewan Rakyat composition (GE15)
  2. Popular vote vs seat share
  3. Which bloc governs each state
  4. 2023 six-state election results
  5. Media tone on Malaysian politics, last 30 days (live, GDELT)
  6. News volume by topic (live)
  7. State mentions in the news (live)
  8. Unemployment and CPI inflation (live, OpenDOSM)
- **Interactive state map** (Leaflet + Natural Earth boundaries) with four views: ruling bloc, news activity, population and parliament seats. Click a state for its profile and latest stories.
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
Settings → Pages → Deploy from branch → select the branch and `/ (root)`.

## Open data sources
| Source | Used for |
|---|---|
| RSS: FMT, Malay Mail, The Star, Malaysiakini, Google News | Headlines, via the CORS readers rss2json / allorigins / codetabs |
| [GDELT DOC 2.0 API](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/) | Article list and media tone timeline |
| [OpenDOSM / data.gov.my API](https://developer.data.gov.my/) | Unemployment (`lfs_month`), CPI (`cpi_headline`), population (`population_state`) |
| [Natural Earth](https://www.naturalearthdata.com/) | State boundaries (public domain, bundled in `data/`) |
| OpenStreetMap / CARTO | Basemap tiles |
| Unsplash | Photography |

## Updating reference data
Election results, state governments and seat counts live in **`assets/js/config.js`** (`reference` and `states`). They were last verified **June 2026**. Review them after any state or general election, for example the Melaka and Sarawak polls due around late 2026 or early 2027, and confirm the Sabah 2025 entry. Image URLs, RSS feeds and topic keywords are in the same file.

## Structure
```
index.html
assets/css/style.css
assets/js/config.js   ← sources, images, reference data
assets/js/app.js      ← fetching, classification, slides, map, feed
data/malaysia-states.geojson
vendor/               ← Leaflet 1.9.4, Chart.js 4 (MIT/BSD licences included)
```
