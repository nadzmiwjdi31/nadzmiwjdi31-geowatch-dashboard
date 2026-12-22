# Handover: GeoWatch Malaysia and MESID

Written 22 Dec 2026 for a new Claude Code chat. Facts below were checked that day unless marked **unverified**.
This repository is public: keep personal details, private links and keys out of it.

## Your job

The owner wants you to **improve everything in the workflow and system, raise output quality, and fix every problem you can find**, across two dashboards. Start with the known problems below, then do your own full audit; this list is a starting point, not the limit.

| | GeoWatch Malaysia (politics) | MESID (economy) |
|---|---|---|
| Repository | `nadzmiwjdi31/nadzmiwjdi31-geowatch-dashboard` | `nadzmiwjdi31/Malaysian-Sosio-Economic-Data-Monitoring` |
| Start from branch | `claude/practical-goodall-g16705` (live code + this file) | `main`, plus commit `c244c6b` from `claude/bold-clarke-kisao4` |
| Public address | https://nadzmiwjdi31.github.io/nadzmiwjdi31-geowatch-dashboard/ (works) | https://nadzmiwjdi31.github.io/Malaysian-Sosio-Economic-Data-Monitoring/ (**blank page**) |
| Stack | Plain HTML/CSS/JS, Leaflet, Chart.js, no build | React 19, TypeScript, Tailwind 4, Recharts, Vite; Python ingest |
| Run | `python3 -m http.server 8000` | `npm ci && npm run dev` |

## Where finished work goes

| Output | Destination |
|---|---|
| GeoWatch site code | `index.html`, `assets/` in the GeoWatch repo |
| GeoWatch data | `data/`; hand-kept facts in `assets/js/config.js` |
| MESID site code | `src/` in the MESID repo |
| MESID data | `public/data/` (written by `pipeline/`); manual inputs in `data/imports/` and `data/manual/` |
| Finished product | The two public addresses above |
| Handover and briefs | `handover/` in the GeoWatch repo |

Keep the two products in their own repositories. Work on a branch, and get the owner's OK before merging to `main` or changing what is live.

## What the owner asked for

**GeoWatch**, original request: "build me a Malaysian Politics Monitoring Dashboard, which update all domestic development in Malaysia. use image from unsplashed, the web UI shoudl be modern and clean, (white,blue,etc), visualise relevant datas using slides, also map that show each states, utilise open sources web". Later additions: MySPR, Awani, BFM and Bernama as sources; a Quote of the Week from analysts; ElectionData.MY results; the head of government for each state.

**MESID**: the full brief is in [`MESID_BRIEF.md`](MESID_BRIEF.md). Read it before touching MESID. Its firmest rule: never show invented figures; label missing data "awaiting integration".

The owner writes short messages and expects results applied to the published site, not just to a branch.

## Fix first

1. **GeoWatch: `main` is out of date.** The live site matches `claude/inspiring-bell-h2of40`, which has 4 commits `main` lacks (new sources, election data, Negeri Sembilan, heads of government). A chat that starts from `main` works on old code. This handover branch already contains those commits. Merge it to `main`, then have the owner set Pages to `main` in Settings → Pages (the Pages API is blocked from cloud sessions).
2. **MESID: the public site is blank.** Pages serves the raw source, so the browser requests `/src/main.tsx` and gets a 404. The code itself builds cleanly. Needed:
   - bring in `c244c6b` (sets `base: './'`), which was never merged;
   - add a workflow that runs `npm ci && npm run build` and deploys `dist/` to Pages;
   - have the owner set Pages' source to "GitHub Actions";
   - deploy after each nightly ingest too. A push made with the workflow's default token does not trigger other workflows, so deploy in the same workflow or use `workflow_run`.

## GeoWatch: known problems

**Reproduced in a browser or by running the code**
- **Feed sticks on "Loading stories…"** when all news sources fail. `renderNews()` last runs while `loading` is still true (`loadLive` in `assets/js/app.js`). Quote of the Week likewise sticks on "Scanning this week's coverage…".
- **Green "Updated" light when all news is down.** Any one working source, such as by-elections, counts as success.
- **Topic tags are wrong for common words.** Many keywords in `config.js` match inside other words: "Banking… working… lending" and "embraces" → Policy & Society, "Industrial" → Governance & Courts, "Third party app" → Parties.
- **State tags are wrong for ambiguous names.** "Pekan Baru" → Pahang, "Datuk Iskandar" → Johor, Malay "nilai" (value) → Negeri Sembilan.
- **Map legend covers part of Sabah** on desktop and much of the map on phones.
- **Phone layout:** slide charts are cramped, and the page is very long because each source is a full-width card.
- **Clipped text:** the parliament card cuts off at "GE16 within 6…" on desktop.
- **Conflicting dates:** state governments are labelled "As of June 2026", although Negeri Sembilan and the heads of government were updated in Dec 2026.
- **Stale fallbacks:** `lastSE` in `config.js` still says 2022 for Johor and 2021 for Melaka and Sarawak. The election snapshot normally overrides these.

**Weak by design (from reading the code)**
- News depends on three free public relay services (rss2json, allorigins, codetabs), called from every visitor's browser for 10 feeds. **Biggest quality win:** a scheduled GitHub Action that fetches news, GDELT and OpenDOSM into JSON files, with the last good copy kept and its time shown.
- Feeds overlap (five or more Google News queries), and duplicates are matched only by near-identical titles.
- No automated tests, and election data is rebuilt by hand with `scripts/build_electiondata.py`.

**Facts to verify against an official source**
- Heads of government for 12 states came from an AI model's memory; the owner then replied "confirm". Negeri Sembilan came from the owner. Perlis was marked "not sure", and Johor, Melaka and Sarawak have voted since that knowledge ended. The official list is https://www.kabinet.gov.my/mbkm/, which could not be read from the cloud (certificate failure).
- The Negeri Sembilan note about the royal institution is the owner's account. It is politically sensitive and needs a published source.
- The ruling bloc of each state, last checked June 2026.

## MESID: known problems

**Checked**
- 179 OpenDOSM and 150 World Bank series load; the nightly ingest last ran 21 Dec 2026. All 11 pages opened without page errors in a local build.
- **"Awaiting integration" labels remain:** Investment & Industry 11, Data Sources 9, Social 3, Overview 2, Monetary & Fiscal 2, Trade 1, Outlook 1, Geopolitical 1.
- **README is out of date:** it says DOSM is not connected, but it is.
- **One 868 kB JavaScript file** (252 kB compressed); split it by page.
- **"Source updated not recorded"** shows on DOSM series, although the brief requires a last-updated date.
- **No automated tests** for ingest or validation.
- **Check a striking figure:** exports of RM236.9bn in Nov 2026, up 75.4% on the year. The sum is right for the stored data and the rise builds over months, but confirm it against DOSM's release.

**Blocked on data or the owner (as reported by the earlier chat)**
- BNM (policy rate, bond yields, reserves, household debt): its API blocks cloud servers. Needs CSV exports, or ingest from another machine.
- Trade by partner country: no dataset found on data.gov.my. Needs a DOSM or MATRADE file; a template is in `data/imports/`.
- MOF budget detail, MIDA approved investment, UNDP HDI and IMF/ADB/OECD forecasts: PDF-only or not yet transcribed.
- News: Reuters, Bloomberg, FT and Nikkei need licences. BNM, DOSM, MITI and MOF feeds are the suggested free route.
- Trade-agreement dates and status, researcher affiliations and strategy targets still need checking. Scenario growth and inflation assumptions were written by the AI.
- AI assistant: needs `server/` hosted with an API key. GitHub Pages cannot run it. Never put a key in frontend code.

## Workflow improvements to make

1. One source of truth per project: `main` is what is live, and changes arrive by reviewed branch.
2. Add a short `CLAUDE.md` to each repo with the run, test, deploy and data-integrity rules, so new chats need no handover.
3. Add automatic checks on every change: MESID typecheck and build, tests for tagging and ingest, and a browser smoke test on desktop and phone.
4. Confirm the **published** page works after each deploy, not just the local copy.
5. Record a source link and check date beside every hand-kept fact.

## Working in the cloud

- The network allows only some hosts. On 22 Dec these were refused: `api.gdeltproject.org`, `api.rss2json.com`, `api.allorigins.win`, `api.codetabs.com`, `api.data.gov.my` and CARTO map tiles. Live news, GDELT, OpenDOSM and the basemap were therefore **not tested** here. Ask the owner to allow these hosts, or test with recorded responses.
- `electiondata.my` hosts, Unsplash and the owner's GitHub Pages site do work.

## Suggested order

1. Both "Fix first" items.
2. GeoWatch bugs, then the scheduled news and data fetch.
3. Verify the facts listed above.
4. Tests, checks and `CLAUDE.md` in both repos.
5. MESID gaps, starting with whatever data the owner can supply.
6. Your own audit of design, accessibility, speed and accuracy, checked against both briefs.

Done means both public addresses work on desktop and phone, every figure has a source and date, and failures are shown honestly.
