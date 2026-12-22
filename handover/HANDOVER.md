# Handover: GeoWatch Malaysia and MESID

Updated 22 Dec 2026. This repository is public: keep personal details, private links and keys out of it.

| | GeoWatch Malaysia (politics) | MESID (economy) |
|---|---|---|
| Repository | `nadzmiwjdi31/nadzmiwjdi31-geowatch-dashboard` | `nadzmiwjdi31/Malaysian-Sosio-Economic-Data-Monitoring` |
| Work branch | `claude/practical-goodall-g16705` | `claude/practical-goodall-g16705` |
| Public address | https://nadzmiwjdi31.github.io/nadzmiwjdi31-geowatch-dashboard/ | https://nadzmiwjdi31.github.io/Malaysian-Sosio-Economic-Data-Monitoring/ |
| Brief | "What the owner asked for" below | [`MESID_BRIEF.md`](MESID_BRIEF.md) |

Run, test and data rules are in each repository's `CLAUDE.md` and `README.md`.

## To go live (needs the owner's OK)

For each repository: merge the work branch to `main`, set Settings → Pages → Source to **GitHub Actions**, then run the workflow from the Actions tab. Until then GeoWatch still serves `claude/inspiring-bell-h2of40` and MESID is blank. Check the published pages afterwards, not only a local copy.

## What the owner asked for

**GeoWatch**: a modern, clean, white and blue dashboard of domestic Malaysian politics using Unsplash images, slides for data, a map of the states and open web sources. Later additions: MySPR, Awani, BFM and Bernama; a Quote of the Week from analysts; ElectionData.MY results; each state's head of government.

**MESID**: see the brief. Firmest rule: never show invented figures; label missing data "awaiting integration".

The owner writes short messages and expects results on the published site.

## Done on 22 Dec 2026

**GeoWatch**: stuck loading messages; honest status light; topic and state tagging; map legend, phone layout and clipped text; watermarked CARTO background removed; The Star's dead feed replaced; population query; GE15 date; keyboard and reduced-motion support; sources beside each head of government; federal and state notes after BN left the federal government; scheduled copy of news and statistics; tests and workflow.

**MESID**: relative base path, build-and-publish workflow (also after the nightly ingest), pages loaded on demand, phone overflow, DOSM update dates, wording that follows the sign of a figure, Kuala Lumpur date, README, tests.

## Still open

**GeoWatch**
- The federal picture is changing daily (BN's exit, a new Selangor Menteri Besar pending). Re-check `federalNote` and the Selangor, Perak, Pahang and Penang entries in `config.js`.
- Kedah, Penang, Perak, Pahang, Kelantan, Terengganu and Sabah heads of government rest on search summaries of the government protocol list (June to November 2026); the PDF itself could not be opened from the cloud. Perlis rests on Wikipedia.
- Not proven end to end: the GDELT and Free Malaysia Today parts of `scripts/fetch_live.py`. GDELT kept dropping connections from the cloud, and FMT redirects to `cms.freemalaysiatoday.com`, which was blocked. Check the first real workflow run.
- Google News feeds still load in the visitor's browser through public relays, because the feed terms limit them to personal feed readers.

**MESID**, blocked on data or the owner
- BNM (policy rate, yields, reserves, household debt): its API blocks cloud servers. Needs CSV exports.
- Trade by partner country: needs a DOSM or MATRADE file; a template is in `data/imports/`.
- MOF budget detail, MIDA approved investment, UNDP HDI, IMF/ADB/OECD forecasts: PDF-only or not transcribed.
- News panel: licensed sources, or BNM, DOSM, MITI and MOF feeds.
- Trade-agreement status, researcher affiliations and strategy targets need checking.
- The assistant's AI answers need `server/` hosted with a key; GitHub Pages cannot run it.
