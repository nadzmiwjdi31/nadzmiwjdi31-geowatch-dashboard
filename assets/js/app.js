/* GeoWatch Malaysia — dashboard logic (no build step, vanilla JS) */
(() => {
  "use strict";
  const C = window.GW_CONFIG;
  const LIB = window.GW_LIB;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stateByIso = Object.fromEntries(C.states.map((s) => [s.iso, s]));
  const coal = (k) => C.coalitions[k] || C.coalitions.OTH;

  const S = {
    articles: [],
    sources: {}, // name -> {status, count, kind, note}
    tone: null, // [{date, value}]
    volume: null,
    econ: { ur: null, cpi: null },
    pop: null, // iso -> thousands
    popYear: null,
    live: null, // saved copy from data/live.json
    newsDone: false, // true once every news source has answered or failed
    filter: { cat: "", q: "", state: "" },
    shown: 12,
    metric: "ruling",
    selected: null,
  };

  /* ------------------------------------------------------------------ utils */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "#");
  const stripHtml = (h) => { const d = document.createElement("div"); d.innerHTML = h || ""; return (d.textContent || "").replace(/\s+/g, " ").trim(); };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmtNum = (n) => (n == null ? "—" : Number(n).toLocaleString("en-MY"));
  const fmtDate = (d) => d.toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
  function ago(d) {
    const s = (Date.now() - d.getTime()) / 1000;
    if (s < 60) return "just now";
    if (s < 3600) return Math.floor(s / 60) + "m ago";
    if (s < 86400) return Math.floor(s / 3600) + "h ago";
    if (s < 86400 * 7) return Math.floor(s / 86400) + "d ago";
    return fmtDate(d);
  }
  async function fetchWithTimeout(url, ms = 12000) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r;
    } finally { clearTimeout(t); }
  }
  const gdeltDate = (s) => new Date(s.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z?/, "$1-$2-$3T$4:$5:$6Z"));

  /* ------------------------------------------------------------- classify */
  const classify = LIB.makeClassifier(C.categories, C.states);
  const normTitle = LIB.normTitle;

  /* ------------------------------------------------------- analyst quotes */
  const ROLE = "(?:political\\s+)?(?:analysts?|scientists?|observers?|academics?|commentators?|experts?|lecturers?|professors?|pundits?|researchers?)";
  const NAME = "((?:(?:Prof(?:essor)?|Dr|Assoc\\.? Prof|Datuk|Datin|Tan Sri|Dato'?|Mr|Ms)\\.?\\s+)*[A-Z][A-Za-z'’.-]+(?:\\s+(?:bin|binti|a\\/l|a\\/p|[A-Z][A-Za-z'’.-]+)){1,4})";
  const reQuote = /[“"]([^”"]{35,320})[”"]/;
  const reRole = new RegExp("\\b" + ROLE + "\\b", "i");
  const reNameRole = new RegExp(NAME + ",?\\s+(?:a|an|the)?\\s*(?:[\\w-]+\\s+){0,4}?" + ROLE.replace("(?:", "(?:"), "");
  const reRoleName = new RegExp(ROLE + "\\s+" + NAME);
  const reHeadline = new RegExp("^(.{30,240}?)[,:]?\\s*(?:[-–—]\\s*)?(?:says?|said|according to|warn(?:s|ed)?|believe[sd]?|note[sd]?)\\s+(?:an?\\s+|the\\s+)?(?:[\\w-]+\\s+){0,3}" + ROLE + "\\.?$", "i");
  const reHeadlinePre = new RegExp("^(?:" + ROLE + ")\\s*:\\s*(.{30,240})$", "i");
  const reMalay = /\b(?:penganalisis|pakar|ahli akademik|pemerhati)\b/i;

  const cleanName = (n) => n.trim().replace(/[.,;:'’\s]+$/, "");
  function whoFrom(text) {
    const w = whoFromRaw(text);
    return w.split(", ").map(cleanName).join(", ");
  }
  function whoFromRaw(text) {
    const b = reRoleName.exec(text); // "political analyst Lee Kuok Tiung"
    const a = reNameRole.exec(text); // "Universiti Malaysia Sabah political analyst" / "Wong Chin Huat, a political scientist"
    if (b) return b[1].trim() + (a && !a[1].includes(b[1]) && !b[1].includes(a[1]) ? ", " + a[1].trim() : "");
    if (a) return a[1].trim();
    const r = /(?:political\s+)?(?:analyst|scientist|observer|academic|expert|commentator)s?/i.exec(text);
    return r ? r[0].replace(/^\w/, (c) => c.toUpperCase()) : "Analyst";
  }
  function extractQuotes(articles) {
    const out = [];
    for (const a of articles) {
      const blob = a.title + " — " + (a.desc || "");
      if (!reRole.test(blob) && !reMalay.test(blob)) continue;
      let text = null;
      const q = reQuote.exec(a.desc || "") || reQuote.exec(a.title);
      if (q) text = q[1].trim().replace(/[,;:\s]+$/, "");
      else {
        const h = reHeadline.exec(a.title) || reHeadlinePre.exec(a.title);
        if (h) text = h[1].replace(/[,:\s]+$/, "").trim();
      }
      if (!text || text.split(" ").length < 5) continue;
      // prefer stories that are about politics
      const political = a.cats.some((c) => c === "parties" || c === "elections" || c === "parliament" || c === "governance");
      out.push({ text, who: whoFrom(blob), source: a.source, url: a.link, date: a.date, direct: !!q, score: (political ? 2 : 0) + (q ? 3 : 0) + (a.date.getTime() / 864e5) * 0.15 });
    }
    const seen = new Set();
    return out.sort((x, y) => y.score - x.score).filter((q) => { const k = q.text.slice(0, 50).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  }
  function renderQuotes() {
    const el = $("#quoteCard"); if (!el) return;
    const curated = (C.curatedQuotes || []).map((q) => ({ ...q, date: new Date(q.date || Date.now()), curated: true }));
    const quotes = [...curated, ...extractQuotes(S.articles).map((q) => ({ ...q, curated: false }))].slice(0, 5);
    curated.forEach((q) => (q.direct = true));
    if (!quotes.length) {
      el.innerHTML = `<div class="quote-main"><span class="quote-mark">“</span><p class="quote-text quote-empty">${S.articles.length ? "No analyst quotes found in this week's coverage yet. This section fills automatically when outlets publish commentary attributed to analysts, academics or observers." : S.newsDone ? "News sources could not be reached, so there are no quotes to show right now." : "Scanning this week's coverage for analyst commentary…"}</p></div>`;
      $("#quoteMore").innerHTML = ""; return;
    }
    const [top, ...rest] = quotes;
    el.innerHTML = `<div class="quote-main">
        <span class="quote-mark">“</span>
        <blockquote class="quote-text">${esc(top.text)}</blockquote>
        ${top.direct || top.curated ? "" : `<span class="quote-note">Headline summary of the analyst's view, not a direct quote</span>`}
        <div class="quote-by"><span class="quote-avatar">${esc((top.who || "A").replace(/^(Prof(essor)?|Dr|Datuk|Tan Sri)\.?\s+/i, "").charAt(0))}</span>
          <div><b>${esc(top.who)}</b><small>${esc(top.source)} · ${ago(top.date)}${top.curated ? " · pinned" : ""}</small></div>
          <a class="btn quote-link" href="${esc(safeUrl(top.url))}" target="_blank" rel="noopener">Read story →</a></div>
      </div>`;
    $("#quoteMore").innerHTML = rest.length ? `<h4>More analyst views this week</h4>` + rest.map((q) => `<a class="quote-mini" href="${esc(safeUrl(q.url))}" target="_blank" rel="noopener"><span>${(() => { const t = esc(q.text.length > 150 ? q.text.slice(0, 147) + "…" : q.text); return q.direct || q.curated ? "“" + t + "”" : t; })()}</span><small>${esc(q.who)} · ${esc(q.source)} · ${ago(q.date)}</small></a>`).join("") : "";
  }

  /* -------------------------------------------------------------- sources */
  function parseXmlFeed(xml, source) {
    const doc = new DOMParser().parseFromString(xml, "text/xml");
    const items = [...doc.querySelectorAll("item, entry")];
    if (!items.length) throw new Error("no items");
    return items.map((it) => {
      const g = (sel) => it.querySelector(sel)?.textContent?.trim() || "";
      const link = g("link") || it.querySelector("link")?.getAttribute("href") || "";
      const media = it.querySelector("enclosure[url], content[url], thumbnail[url]");
      const descRaw = g("description") || g("summary") || g("content");
      const imgInDesc = /<img[^>]+src=["']([^"']+)/i.exec(descRaw)?.[1];
      let src = source;
      if (/news\.google/.test(link)) src = g("source") || source; // Google News carries publisher
      return {
        title: stripHtml(g("title")), link, date: new Date(g("pubDate") || g("published") || g("updated") || Date.now()),
        desc: stripHtml(descRaw).slice(0, 260), img: media?.getAttribute("url") || imgInDesc || "", source: src,
      };
    });
  }
  // Google News titles end in " - Publisher": strip it and credit the publisher.
  function tidyFeed(items, feed) {
    if (!/news\.google/.test(feed.url)) return items;
    return items.map((a) => {
      const m = /\s+[-–|]\s+([^-–|]{2,60})$/.exec(a.title);
      const pub = m ? m[1].trim() : "";
      if (m) a.title = a.title.slice(0, m.index).trim();
      a.source = feed.publisher ? feed.name : pub || a.source || feed.name;
      if (a.desc && pub && a.desc.includes(a.title)) a.desc = ""; // GN descriptions just repeat the title
      return a;
    });
  }
  async function loadFeed(feed) {
    return tidyFeed(await loadFeedRaw(feed), feed);
  }
  async function loadFeedRaw(feed) {
    let lastErr;
    for (const p of C.rssProxies) {
      const { url, type } = p(feed.url);
      try {
        const r = await fetchWithTimeout(url, 12000);
        if (type === "rss2json") {
          const j = await r.json();
          if (j.status !== "ok" || !j.items?.length) throw new Error(j.message || "empty");
          return j.items.map((i) => ({
            title: stripHtml(i.title), link: i.link, date: new Date((i.pubDate || "").replace(" ", "T") + (i.pubDate && !/Z|\+/.test(i.pubDate) ? "Z" : "")),
            desc: stripHtml(i.description).slice(0, 260), img: i.thumbnail || i.enclosure?.link || "",
            source: /news\.google/.test(feed.url) ? (i.author || feed.name) : feed.name,
          }));
        }
        return parseXmlFeed(await r.text(), feed.name);
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("unreachable");
  }
  async function loadGdeltArticles() {
    const u = `${C.gdelt.base}?query=${encodeURIComponent(C.gdelt.query)}&mode=artlist&maxrecords=120&format=json&sort=datedesc&timespan=7d`;
    const j = await (await fetchWithTimeout(u, 15000)).json();
    return (j.articles || []).map((a) => ({ title: a.title, link: a.url, date: gdeltDate(a.seendate), desc: "", img: a.socialimage || "", source: a.domain }));
  }
  async function loadGdeltTimeline(mode) {
    const u = `${C.gdelt.base}?query=${encodeURIComponent(C.gdelt.query)}&mode=${mode}&format=json&timespan=30d&timelinesmooth=3`;
    const j = await (await fetchWithTimeout(u, 15000)).json();
    const data = j.timeline?.[0]?.data || [];
    if (!data.length) throw new Error("empty timeline");
    return data.map((d) => ({ date: gdeltDate(d.date), value: d.value }));
  }
  async function dosm(id, params = "") {
    const j = await (await fetchWithTimeout(`${C.dosm}?id=${id}${params}`, 15000)).json();
    if (!Array.isArray(j)) throw new Error(j?.meta?.message || "bad response");
    return j;
  }
  async function loadEconomy() {
    const lfs = await dosm("lfs_month", "&sort=-date&limit=24");
    S.econ.ur = lfs.filter((r) => r.u_rate != null).map((r) => ({ date: new Date(r.date), value: +r.u_rate })).sort((a, b) => a.date - b.date);
    try {
      const cpi = await dosm("cpi_headline", "&filter=overall@division&sort=-date&limit=40");
      const rows = cpi.map((r) => ({ date: new Date(r.date), idx: +r.index })).sort((a, b) => a.date - b.date);
      const byKey = Object.fromEntries(rows.map((r) => [r.date.toISOString().slice(0, 7), r.idx]));
      S.econ.cpi = rows.map((r) => {
        const prev = new Date(r.date); prev.setFullYear(prev.getFullYear() - 1);
        const p = byKey[prev.toISOString().slice(0, 7)];
        return p ? { date: r.date, value: +((r.idx / p - 1) * 100).toFixed(2) } : null;
      }).filter(Boolean).slice(-24);
    } catch (e) { S.econ.cpi = null; }
  }
  function setPopulation(rows, date) {
    const pop = {};
    Object.entries(rows).forEach(([name, v]) => {
      const st = C.states.find((x) => x.name.toLowerCase() === name.toLowerCase().replace("w.p. ", "").replace("pulau pinang", "penang"));
      if (st) pop[st.iso] = +v;
    });
    if (Object.keys(pop).length < C.states.length) throw new Error("incomplete");
    S.pop = pop; S.popYear = date.slice(0, 4);
  }
  async function loadPopulation() {
    const rows = await dosm("population_state", "&filter=overall_age@age,overall_sex@sex,overall_ethnicity@ethnicity&sort=-date&limit=40");
    const date = rows.reduce((m, r) => (r.date > m ? r.date : m), "");
    setPopulation(Object.fromEntries(rows.filter((r) => r.date === date).map((r) => [r.state, r.population])), date);
  }

  /* Saved copy, collected on a schedule by scripts/fetch_live.py */
  const section = (name) => {
    const x = S.live?.sections?.[name];
    return x && LIB.isFresh(x.fetched, C.live.maxAgeHours) ? x : null;
  };
  const timeNote = (x) => `collected ${ago(new Date(x.fetched))}`;
  async function loadSaved() {
    try {
      const r = await fetch(C.live.url, { cache: "no-cache" });
      if (r.ok) S.live = await r.json();
    } catch (e) { S.live = S.live || null; } // the browser then calls the sources itself
  }
  const revive = (list) => list.map((a) => ({ ...a, date: new Date(a.date) }));

  function setSource(name, status, extra = {}) { S.sources[name] = { ...(S.sources[name] || {}), status, ...extra }; renderSources(); }

  /* ------------------------------------------------------------ load all */
  let loading = false;
  async function loadLive() {
    if (loading) return;
    loading = true;
    $("#refreshBtn").classList.add("spin");
    await loadSaved();

    const newsJob = async (name, key, kind, link, load) => {
      const meta = { kind, link, news: true };
      const x = key && section(key);
      try {
        const items = x ? revive(x.data) : await load();
        ingest(items);
        setSource(name, "ok", { ...meta, count: items.length, note: x ? timeNote(x) : "" });
      } catch (e) {
        const old = key && S.live?.sections?.[key]; // older than we like, but dated and better than nothing
        if (old) { ingest(revive(old.data)); setSource(name, "stale", { ...meta, note: timeNote(old) }); }
        else setSource(name, "fail", { ...meta, note: e.message });
      }
    };
    const feedJobs = C.rssFeeds.map((f) => newsJob(f.name, f.snapshot && "feed:" + f.name, "RSS news", f.url, () => loadFeed(f)));
    const gdeltLink = "https://www.gdeltproject.org/";
    const gdeltJob = (async () => {
      const saved = section("gdelt");
      await newsJob("GDELT DOC 2.0", "gdelt", "Global news index", gdeltLink, loadGdeltArticles);
      const x = section("tone"), old = S.live?.sections?.tone;
      const points = (d) => d.map((p) => ({ date: new Date(p.date), value: p.value }));
      try {
        if (x) S.tone = points(x.data);
        else { if (!saved) await sleep(5500); S.tone = await loadGdeltTimeline("timelinetone"); } // GDELT allows ~1 request / 5 s
        setSource("GDELT Tone", "ok", { kind: "Media sentiment", count: S.tone.length, link: gdeltLink, note: x ? timeNote(x) : "" });
      } catch (e) {
        if (old) S.tone = points(old.data);
        setSource("GDELT Tone", old ? "stale" : "fail", { kind: "Media sentiment", link: gdeltLink, note: old ? timeNote(old) : e.message });
      }
      updateToneSlide(); updateKpis();
    })();

    const dosmJob = (async () => {
      const econ = { kind: "Official statistics", link: "https://open.dosm.gov.my/" }, pop = { kind: "Official statistics", link: "https://data.gov.my/" };
      const useEcon = (d) => { const f = (l) => l.map((r) => ({ date: new Date(r.date), value: r.value })); S.econ = { ur: f(d.ur), cpi: f(d.cpi) }; };
      // Monthly and yearly figures: a saved copy of any age beats a call from every visitor.
      const e0 = S.live?.sections?.economy, p0 = S.live?.sections?.population;
      try {
        if (e0) useEcon(e0.data); else await loadEconomy();
        setSource("OpenDOSM — Labour & CPI", "ok", { ...econ, count: S.econ.ur?.length || 0, note: e0 ? timeNote(e0) : "" });
      } catch (e) { setSource("OpenDOSM — Labour & CPI", "fail", { ...econ, note: e.message }); }
      try {
        if (p0) setPopulation(p0.data.states, p0.data.date); else await loadPopulation();
        setSource("data.gov.my — Population", "ok", { ...pop, count: Object.keys(S.pop).length, note: `${S.popYear} estimates` });
      } catch (e) { setSource("data.gov.my — Population", "static", { ...pop, note: "using built-in estimates" }); }
      updateEconSlide(); updateKpis(); styleMap(); renderStateList();
      if (S.selected) showState(S.selected);
    })();

    await Promise.allSettled([...feedJobs, gdeltJob, dosmJob]);
    loading = false;
    S.newsDone = true;
    renderNews(); renderTicker(); renderQuotes(); updateNewsSlides(); updateKpis();
    if (S.selected) showState(S.selected);

    $("#refreshBtn").classList.remove("spin");
    const h = LIB.newsHealth(S.sources);
    const at = new Date().toLocaleTimeString("en-MY", { hour: "2-digit", minute: "2-digit" });
    $("#liveDot").className = "live-dot " + (h.level === "on" ? "on" : "warn");
    $("#lastUpdated").textContent = h.level === "off" ? `News offline · tried ${at}` : `Updated ${at}${h.level === "partial" ? ` · ${h.ok} of ${h.total} news sources` : ""}`;
  }

  function ingest(items) {
    const seen = new Map(S.articles.map((a) => [normTitle(a.title), a]));
    const weekAgo = Date.now() - 7 * 864e5;
    items.forEach((a) => {
      if (!a.title || !a.link || isNaN(a.date)) return;
      if (a.date.getTime() < weekAgo) return;
      const k = normTitle(a.title);
      if (!k || seen.has(k)) { const ex = seen.get(k); if (ex && !ex.img && a.img) ex.img = a.img; return; }
      seen.set(k, classify(a));
    });
    S.articles = [...seen.values()].filter((a) => a.date.getTime() >= weekAgo).sort((a, b) => b.date - a.date);
    renderChips(); renderNews(); renderTicker(); renderQuotes(); updateNewsSlides(); updateKpis(); styleMap(); renderStateList();
    if (S.selected) showState(S.selected);
  }

  /* --------------------------------------------------------------- KPIs */
  function updateKpis() {
    const R = C.reference;
    $("#kpiPm").textContent = R.pm;
    if (S.ed?.states) {
      const [iso, r] = Object.entries(S.ed.states).sort((a, b) => b[1].date.localeCompare(a[1].date))[0];
      const top = Object.entries(r.seats)[0];
      $("#kpiLatest").textContent = r.name;
      $("#kpiLatestSub").textContent = `${fmtDate(new Date(r.date))} · ${top[0]} ${top[1]}/${r.seats_total}`;
    }
    $("#kpiPmSub").textContent = "since " + fmtDate(new Date(R.pmSince));
    const dis = new Date(R.parliamentFirstSitting); dis.setFullYear(dis.getFullYear() + 5);
    const days = Math.ceil((dis - Date.now()) / 864e5);
    $("#kpiDissolve").textContent = fmtDate(dis);
    $("#kpiDissolveSub").textContent = days > 0 ? `in ${days} days, then GE16 within 60` : "deadline passed — check status";
    $("#kpiStories").textContent = S.articles.length ? fmtNum(S.articles.length) : "—";
    const nsrc = new Set(S.articles.map((a) => a.source)).size;
    $("#kpiStoriesSub").textContent = S.articles.length ? `from ${nsrc} publishers` : S.newsDone ? "news sources offline" : "awaiting feeds";
    if (S.tone?.length) {
      const last = S.tone.slice(-7); const avg = last.reduce((s, d) => s + d.value, 0) / last.length;
      const el = $("#kpiTone"); el.textContent = (avg > 0 ? "+" : "") + avg.toFixed(2);
      el.className = "kpi-value " + (avg >= 0 ? "pos" : "neg");
      $("#kpiToneSub").textContent = avg < -2 ? "notably negative coverage" : avg < 0 ? "slightly negative coverage" : "neutral-to-positive coverage";
    }
    if (S.econ.ur?.length) {
      const l = S.econ.ur.at(-1);
      $("#kpiUr").textContent = l.value.toFixed(1) + "%";
      $("#kpiUrSub").textContent = l.date.toLocaleDateString("en-MY", { month: "short", year: "numeric" }) + " · OpenDOSM";
    }
  }

  /* -------------------------------------------------------------- ticker */
  function renderTicker() {
    const top = S.articles.slice(0, 20);
    if (!top.length) { if (S.newsDone) $("#ticker").innerHTML = "<span>Headlines are unavailable right now. Election and state data below still work.</span>"; return; }
    const html = top.map((a) => `<a href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener">${esc(a.title)} <span style="opacity:.6">· ${esc(a.source)}</span></a>`).join("");
    $("#ticker").innerHTML = html + html; // duplicated for seamless loop
  }

  /* -------------------------------------------------------------- slides */
  Chart.defaults.font.family = "Inter, system-ui, sans-serif";
  Chart.defaults.color = "#475569";
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.legend.labels.boxWidth = 8;
  Chart.defaults.plugins.tooltip.backgroundColor = "#0f172a";
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.plugins.tooltip.cornerRadius = 8;
  const grid = { color: "#eef2f7" };
  const charts = {};
  const slideDefs = [];

  function addSlide(def) { slideDefs.push(def); }

  // Group minor parties so charts stay readable
  const MAIN = ["PH", "PN", "BN", "GPS", "GRS", "WARISAN"];
  function groupSeats(seats, keep = MAIN) {
    const out = {}; let oth = 0;
    Object.entries(seats || {}).forEach(([k, v]) => (keep.includes(k) ? (out[k] = v) : (oth += v)));
    if (oth) out.OTH = oth;
    return out;
  }
  const monthYear = (d) => new Date(d).toLocaleDateString("en-MY", { month: "short", year: "numeric" });
  const longDate = (d) => fmtDate(new Date(d));

  function buildSlides() {
    const R = C.reference;
    const ED = S.ed;
    const fed = ED?.federal || { election: "GE-15", date: "2022-11-19", seats: R.ge15.seats, vote_share: R.ge15.voteShare, turnout: R.ge15.turnout, seats_total: 222 };
    const edSrc = ED ? `ElectionData.MY (CC0), snapshot ${longDate(ED.generated)}` : R.ge15.label;
    const seats = groupSeats(fed.seats);
    const seatKeys = Object.keys(seats);
    const govSeats = ["PH", "BN", "GPS", "GRS"].reduce((t, k) => t + (fed.seats[k] || 0), 0);

    addSlide({
      id: "parl", tag: ED ? "Data" : "Reference", title: "Dewan Rakyat composition",
      text: `Seats won by each bloc at ${fed.election} (${monthYear(fed.date)}). No bloc reached 112 alone. ${R.federalNote} This shows the election result: MPs who changed sides afterwards are not reflected.`,
      stat: `${govSeats}<small>seats won by PH, BN, GPS and GRS combined (of ${fed.seats_total})</small>`, src: edSrc,
      chart: () => ({
        type: "doughnut",
        data: { labels: seatKeys.map((k) => `${k === "OTH" ? "Others" : k} (${seats[k]})`), datasets: [{ data: seatKeys.map((k) => seats[k]), backgroundColor: seatKeys.map((k) => coal(k).color), borderWidth: 2, borderColor: "#fff" }] },
        options: { rotation: -90, circumference: 180, cutout: "58%", maintainAspectRatio: false, plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { label: (c) => ` ${coal(seatKeys[c.dataIndex]).name}: ${c.raw} seats` } } } },
      }),
    });

    const vsRaw = fed.vote_share || {};
    const vs = groupSeats(vsRaw, ["PH", "PN", "BN", "GPS"]);
    const sv = groupSeats(fed.seats, ["PH", "PN", "BN", "GPS"]);
    const vk = Object.keys(vs);
    addSlide({
      id: "vote", tag: ED ? "Data" : "Reference", title: "Popular vote vs seats",
      text: `Each bloc's share of the national vote at ${fed.election}, next to its share of seats. The gap shows how first-past-the-post turns votes into seats.`,
      stat: `${fed.turnout}%<small>turnout at ${fed.election} (ballots issued ÷ registered voters)</small>`, src: edSrc,
      chart: () => ({
        type: "bar",
        data: { labels: vk.map((k) => (k === "OTH" ? "Others" : k)), datasets: [
          { label: "Vote share %", data: vk.map((k) => +(+vs[k]).toFixed(1)), backgroundColor: vk.map((k) => coal(k).color), borderRadius: 6 },
          { label: "Seat share %", data: vk.map((k) => +(((sv[k] || 0) / fed.seats_total) * 100).toFixed(1)), backgroundColor: "#cbd5e1", borderRadius: 6 },
        ] },
        options: { maintainAspectRatio: false, scales: { y: { grid, ticks: { callback: (v) => v + "%" } }, x: { grid: { display: false } } }, plugins: { legend: { position: "bottom" } } },
      }),
    });

    const states = [...C.states].sort((a, b) => b.par - a.par);
    const blocCount = {}; C.states.forEach((s) => (blocCount[s.ruling] = (blocCount[s.ruling] || 0) + 1));
    addSlide({
      id: "states", tag: "Reference", title: "Who governs the states",
      text: `Parliamentary seats per state, coloured by the bloc leading the state government. ${Object.entries(blocCount).filter(([k]) => k !== "FT").map(([k, v]) => `${k === "UNITY" ? "PH–BN pact" : k}: ${v}`).join(" · ")}, plus 3 federal territories.`,
      stat: `${C.states.filter((s) => s.ruling === "PN").length}<small>states led by PN</small>`, src: `State governments as of ${R.asOf}`,
      chart: () => ({
        type: "bar",
        data: { labels: states.map((s) => s.name), datasets: [{ label: "Parliament seats", data: states.map((s) => s.par), backgroundColor: states.map((s) => coal(s.ruling).color), borderRadius: 5 }] },
        options: { maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { afterLabel: (c) => "State govt: " + coal(states[c.dataIndex].ruling).name } } }, scales: { y: { grid, title: { display: true, text: "Dewan Rakyat seats" } }, x: { grid: { display: false }, ticks: { autoSkip: false, maxRotation: 50 } } } },
      }),
    });

    if (ED?.states) {
      const se = Object.entries(ED.states).map(([iso, r]) => ({ iso, ...r, g: groupSeats(r.seats) })).sort((a, b) => b.date.localeCompare(a.date));
      const keys = [...MAIN, "OTH"].filter((k) => se.some((r) => r.g[k]));
      const recent = se.filter((r) => r.date >= "2026-01-01");
      addSlide({
        id: "stateel", tag: "Data", title: "Latest state election results",
        text: `Seats won in each state assembly at its most recent election, newest first. ${recent.length ? recent.map((r) => `${r.name} (${monthYear(r.date)})`).join(", ") + " voted in 2026." : ""}`,
        stat: `${se[0].name}<small>latest poll: ${longDate(se[0].date)} · ${Object.entries(se[0].seats).slice(0, 2).map(([k, v]) => `${k} ${v}`).join(", ")} of ${se[0].seats_total}</small>`, src: edSrc,
        chart: () => ({
          type: "bar",
          data: { labels: se.map((r) => `${r.name} · ${monthYear(r.date)}`), datasets: keys.map((k) => ({ label: k === "OTH" ? "Others" : k, data: se.map((r) => r.g[k] || 0), backgroundColor: coal(k).color })) },
          options: { indexAxis: "y", maintainAspectRatio: false, scales: { x: { stacked: true, grid, title: { display: true, text: "State assembly seats" } }, y: { stacked: true, grid: { display: false }, ticks: { font: { size: 11 } } } }, plugins: { legend: { position: "bottom" }, tooltip: { mode: "index", filter: (i) => i.raw > 0 } } },
        }),
      });
    }

    if (ED?.federal?.turnout_history?.length) {
      const h = ED.federal.turnout_history;
      const first = h[0], last = h.at(-1);
      addSlide({
        id: "turnout", tag: "Data", title: "Turnout & voters since 1955",
        text: `Turnout at every general election (line) and registered voters (bars). Automatic voter registration and the voting age being lowered to 18 took the roll past 21 million at ${last.election}, while turnout fell.`,
        stat: `${(last.voters / 1e6).toFixed(1)}M<small>registered voters at ${last.election}, up from ${(first.voters / 1e6).toFixed(1)}M in ${first.year}</small>`, src: edSrc,
        chart: () => ({
          data: { labels: h.map((x) => x.year), datasets: [
            { type: "line", label: "Turnout %", data: h.map((x) => x.turnout), borderColor: "#1d4ed8", backgroundColor: "#1d4ed8", tension: .3, pointRadius: 3, yAxisID: "y" },
            { type: "bar", label: "Registered voters (M)", data: h.map((x) => +(x.voters / 1e6).toFixed(2)), backgroundColor: "#bfdbfe", borderRadius: 4, yAxisID: "y1" },
          ] },
          options: { maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, plugins: { legend: { position: "bottom" } },
            scales: { y: { position: "left", grid, min: 40, max: 100, ticks: { callback: (v) => v + "%" } }, y1: { position: "right", grid: { display: false }, ticks: { callback: (v) => v + "M" } }, x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: true } } } },
        }),
      });
    }

    addSlide({
      id: "byel", tag: "Live", title: "Recent by-elections",
      text: "The latest by-election results, refreshed from ElectionData.MY each time the page loads. By-elections are the clearest test of voter mood between general elections.",
      stat: `<span id="byelStat">—</span><small id="byelStatSub">most recent by-election</small>`, src: "ElectionData.MY by-election tables (live)",
      html: `<div class="byel-table" id="byelTable"><div class="chart-empty">Loading by-elections…</div></div>`,
    });

    addSlide({
      id: "tone", tag: "Live", title: "Media tone on Malaysian politics",
      text: "Average tone of Malaysian online news coverage of politics over the last 30 days, scored by GDELT (negative = critical or conflict-heavy coverage).",
      stat: `<span id="toneStat">—</span><small>latest 7-day average tone</small>`, src: "GDELT DOC 2.0 · timelinetone · 3-day smoothing",
      chart: () => ({ type: "line", data: { labels: [], datasets: [{ label: "Tone", data: [], borderColor: "#2563eb", backgroundColor: "rgba(37,99,235,.12)", fill: true, tension: .35, pointRadius: 0, borderWidth: 2.5 }] },
        options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 8 } }, y: { grid } } } }),
      empty: "Waiting for GDELT…",
    });

    addSlide({
      id: "topics", tag: "Live", title: "What the news is about",
      text: "Stories from the last 7 days, tagged by topic using keyword rules. A story can carry several topics.",
      stat: `<span id="topicStat">—</span><small>most-covered topic this week</small>`, src: "Open RSS feeds + GDELT, classified in-browser",
      chart: () => ({ type: "bar", data: { labels: C.categories.map((c) => c.label), datasets: [{ label: "Stories", data: [], backgroundColor: C.categories.map((c) => c.color), borderRadius: 6 }] },
        options: { indexAxis: "y", maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid }, y: { grid: { display: false } } } } }),
      empty: "Waiting for news feeds…",
    });

    addSlide({
      id: "mentions", tag: "Live", title: "Which states are in the news",
      text: "Number of stories this week mentioning each state or its main towns. The same counts colour the map in “News activity” mode.",
      stat: `<span id="mentionStat">—</span><small>most-mentioned state this week</small>`, src: "Open RSS feeds + GDELT, matched in-browser",
      chart: () => ({ type: "bar", data: { labels: [], datasets: [{ label: "Stories", data: [], backgroundColor: [], borderRadius: 6 }] },
        options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { grid, ticks: { precision: 0 } }, x: { grid: { display: false }, ticks: { autoSkip: false, maxRotation: 50 } } } } }),
      empty: "Waiting for news feeds…",
    });

    addSlide({
      id: "econ", tag: "Live", title: "Economy: jobs & prices",
      text: "Monthly unemployment rate and headline CPI inflation (year-on-year) — the bread-and-butter numbers that shape voter sentiment.",
      stat: `<span id="econStat">—</span><small>latest headline inflation (YoY)</small>`, src: "OpenDOSM via api.data.gov.my (lfs_month, cpi_headline)",
      chart: () => ({ type: "line", data: { labels: [], datasets: [
          { label: "Unemployment %", data: [], borderColor: "#1d4ed8", backgroundColor: "#1d4ed8", tension: .3, pointRadius: 2, yAxisID: "y" },
          { label: "Inflation % YoY", data: [], borderColor: "#f59e0b", backgroundColor: "#f59e0b", tension: .3, pointRadius: 2, yAxisID: "y" },
        ] },
        options: { maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, plugins: { legend: { position: "bottom" } }, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 12 } }, y: { grid, ticks: { callback: (v) => v + "%" } } } } }),
      empty: "Waiting for OpenDOSM…",
    });

    const wrap = $("#slides");
    wrap.innerHTML = slideDefs.map((d) => `
      <article class="slide" data-id="${d.id}">
        <div class="slide-side">
          <span class="slide-tag ${d.tag === "Live" ? "live" : d.tag === "Data" ? "data" : ""}">${d.tag === "Live" ? "● Live data" : d.tag === "Data" ? "ElectionData.MY" : "Reference data"}</span>
          <h3>${d.title}</h3><p>${d.text}</p>
          <div class="slide-stat">${d.stat}</div>
          <div class="slide-src">Source: ${d.src}</div>
        </div>
        <div class="slide-chart${d.html ? " slide-html" : ""}">${d.html || `<canvas id="ch-${d.id}"></canvas>`}${d.empty ? `<div class="chart-empty" id="empty-${d.id}">${d.empty}</div>` : ""}</div>
      </article>`).join("");
    $("#dots").innerHTML = slideDefs.map((_, i) => `<button aria-label="Slide ${i + 1}"></button>`).join("");
    slideDefs.forEach((d) => { if (d.chart) charts[d.id] = new Chart($("#ch-" + d.id), d.chart()); });
    initSlider();
  }

  function setLive(id, labels, datasets) {
    const ch = charts[id]; if (!ch) return;
    ch.data.labels = labels;
    datasets.forEach((ds, i) => Object.assign(ch.data.datasets[i], ds));
    ch.update();
    const e = $("#empty-" + id); if (e) e.hidden = !!labels.length;
  }
  function markFailed(id, msg) { const e = $("#empty-" + id); if (e && !charts[id].data.labels.length) e.textContent = msg; }

  function updateToneSlide() {
    if (!charts.tone) return;
    if (!S.tone?.length) return markFailed("tone", "GDELT is unreachable right now — will retry on next refresh.");
    setLive("tone", S.tone.map((d) => d.date.toLocaleDateString("en-MY", { day: "numeric", month: "short" })), [{ data: S.tone.map((d) => +d.value.toFixed(2)) }]);
    const last = S.tone.slice(-7); const avg = last.reduce((s, d) => s + d.value, 0) / last.length;
    $("#toneStat").textContent = (avg > 0 ? "+" : "") + avg.toFixed(2);
  }
  function updateNewsSlides() {
    if (!charts.topics) return;
    if (!S.articles.length) {
      if (S.newsDone) ["topics", "mentions"].forEach((id) => markFailed(id, "News sources are unreachable right now. Will retry on the next refresh."));
      return;
    }
    const counts = C.categories.map((c) => S.articles.filter((a) => a.cats.includes(c.id)).length);
    setLive("topics", C.categories.map((c) => c.label), [{ data: counts }]);
    const mx = counts.indexOf(Math.max(...counts));
    $("#topicStat").textContent = C.categories[mx].label;
    const m = stateMentions();
    const top = C.states.map((s) => ({ s, n: m[s.iso] || 0 })).sort((a, b) => b.n - a.n);
    setLive("mentions", top.map((t) => t.s.name), [{ data: top.map((t) => t.n), backgroundColor: top.map((t) => coal(t.s.ruling).color) }]);
    $("#mentionStat").textContent = top[0].n ? top[0].s.name : "—";
  }
  function updateEconSlide() {
    if (!charts.econ) return;
    const ur = S.econ.ur, cpi = S.econ.cpi;
    if (!ur?.length && !cpi?.length) return markFailed("econ", "OpenDOSM is unreachable right now — will retry on next refresh.");
    const key = (d) => d.toISOString().slice(0, 7);
    const months = [...new Set([...(ur || []), ...(cpi || [])].map((d) => key(d.date)))].sort().slice(-24);
    const map = (arr) => { const m = Object.fromEntries((arr || []).map((d) => [key(d.date), d.value])); return months.map((k) => m[k] ?? null); };
    setLive("econ", months.map((k) => new Date(k + "-01").toLocaleDateString("en-MY", { month: "short", year: "2-digit" })), [{ data: map(ur), spanGaps: true }, { data: map(cpi), spanGaps: true }]);
    if (cpi?.length) $("#econStat").textContent = cpi.at(-1).value.toFixed(1) + "%";
    else if (ur?.length) { $("#econStat").textContent = ur.at(-1).value.toFixed(1) + "%"; $("#econStat").nextElementSibling.textContent = "latest unemployment rate"; }
  }

  function initSlider() {
    const track = $("#slides"); const n = slideDefs.length; let i = 0; let timer;
    const go = (k) => {
      i = (k + n) % n;
      track.style.transform = `translateX(-${i * 100}%)`;
      $$("#dots button").forEach((b, j) => { b.classList.toggle("active", j === i); b.setAttribute("aria-current", j === i ? "true" : "false"); });
      [...track.children].forEach((el, j) => (el.inert = j !== i));
      $("#slideCounter").textContent = `${i + 1} / ${n}`;
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const play = () => { clearInterval(timer); if (!still) timer = setInterval(() => go(i + 1), 8000); };
    $("#prevSlide").onclick = () => { go(i - 1); play(); };
    $("#nextSlide").onclick = () => { go(i + 1); play(); };
    $$("#dots button").forEach((b, j) => (b.onclick = () => { go(j); play(); }));
    const slider = $("#slider");
    slider.addEventListener("mouseenter", () => clearInterval(timer));
    slider.addEventListener("mouseleave", play);
    slider.addEventListener("focusin", () => clearInterval(timer));
    slider.addEventListener("focusout", play);
    let x0 = null;
    slider.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    slider.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); play(); } x0 = null; });
    slider.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); });
    go(0); play();
  }

  /* ----------------------------------------------------------------- map */
  let map, geoLayer;
  const stateMentions = () => { const m = {}; S.articles.forEach((a) => a.states.forEach((s) => (m[s] = (m[s] || 0) + 1))); return m; };
  const popOf = (s) => (S.pop?.[s.iso] ?? s.pop);
  const ramp = ["#eff6ff", "#bfdbfe", "#93c5fd", "#60a5fa", "#3b82f6", "#1d4ed8", "#1e3a8a"];
  const rampColor = (v, max) => (max <= 0 || !v ? "#f1f5f9" : ramp[Math.min(ramp.length - 1, Math.floor((v / max) * (ramp.length - 1) + 0.0001))]);

  function metricValue(s) {
    if (S.metric === "news") return stateMentions()[s.iso] || 0;
    if (S.metric === "pop") return popOf(s);
    if (S.metric === "par") return s.par;
    if (S.metric === "turnout") return turnoutOf(s) || 0;
    return null;
  }
  // Turnout at the state's latest state election (federal territories: GE turnout is not split out, so none)
  const turnoutOf = (s) => S.ed?.states?.[s.iso]?.turnout ?? null;
  function fillFor(s) {
    if (S.metric === "ruling") return coal(s.ruling).color;
    if (S.metric === "turnout") {
      const t = turnoutOf(s); if (t == null) return "#f1f5f9";
      return rampColor(t - 45, 85 - 45); // spread 45–85% across the ramp
    }
    const max = Math.max(...C.states.map(metricValue));
    return rampColor(metricValue(s), max);
  }

  async function initMap() {
    map = L.map("leafletMap", { zoomSnap: 0.25, scrollWheelZoom: false, attributionControl: true }).setView([4.2, 109.5], 5.5);
    // No tile background: CARTO now needs a key, and the state shapes carry all the information.
    map.attributionControl.addAttribution('Boundaries: <a href="https://www.naturalearthdata.com/">Natural Earth</a>');
    try {
      const gj = await (await fetch("data/malaysia-states.geojson")).json();
      geoLayer = L.geoJSON(gj, {
        style: (f) => ({ color: "#fff", weight: 1.4, fillOpacity: 0.85, fillColor: fillFor(stateByIso[f.properties.iso]) }),
        onEachFeature: (f, layer) => {
          const s = stateByIso[f.properties.iso]; if (!s) return;
          layer.bindTooltip(() => tipHtml(s), { sticky: true, className: "map-tip", direction: "top" });
          layer.on({
            mouseover: (e) => e.target.setStyle({ weight: 3, color: "#0b1f4d" }),
            mouseout: (e) => geoLayer.resetStyle(e.target),
            click: () => showState(s.iso),
          });
        },
      }).addTo(map);
      map.fitBounds(geoLayer.getBounds(), { padding: [16, 16] });
      setSource("Natural Earth boundaries", "static", { kind: "Map geometry", note: "bundled, public domain", link: "https://www.naturalearthdata.com/" });
    } catch (e) { setSource("Natural Earth boundaries", "fail", { kind: "Map geometry", note: e.message }); }
    renderLegend();
    $$("#mapMetric button").forEach((b) => (b.onclick = () => {
      $$("#mapMetric button").forEach((x) => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", x === b); });
      S.metric = b.dataset.metric; styleMap(); renderStateList();
    }));
  }
  function tipHtml(s) {
    const n = stateMentions()[s.iso] || 0;
    const head = s.mb ? `<br><span style="opacity:.75">${esc(s.headTitle || "MB")}: ${esc(s.mb)}</span>` : "";
    const line = S.metric === "pop" ? `Population: ${fmtNum(Math.round(popOf(s) * 1000))}`
      : S.metric === "par" ? `${s.par} parliamentary seats`
      : S.metric === "news" ? `${n} stories this week`
      : S.metric === "turnout" ? (turnoutOf(s) != null ? `Turnout ${turnoutOf(s).toFixed(1)}% · ${S.ed.states[s.iso].election}, ${monthYear(S.ed.states[s.iso].date)}` : "No state assembly (federal territory)")
      : coal(s.ruling).name;
    return `<b>${esc(s.name)}</b>${esc(line)}${head}`;
  }
  function styleMap() {
    if (!geoLayer) return;
    geoLayer.setStyle((f) => ({ color: "#fff", weight: 1.4, fillOpacity: 0.85, fillColor: fillFor(stateByIso[f.properties.iso]) }));
    renderLegend();
  }
  function renderLegend() {
    const el = $("#mapLegend");
    if (S.metric === "ruling") {
      const used = [...new Set(C.states.map((s) => s.ruling))];
      el.innerHTML = `<h4>State government</h4>` + used.map((k) => `<div class="legend-row"><span class="legend-sw" style="background:${coal(k).color}"></span>${esc(coal(k).name)}</div>`).join("") + `<div class="legend-row muted" style="font-size:.72rem">As of ${esc(C.reference.asOf)}</div>`;
      return;
    }
    if (S.metric === "turnout") {
      el.innerHTML = `<h4>Turnout, latest state election</h4><div class="legend-ramp" style="background:linear-gradient(90deg,${ramp.join(",")})"></div><div class="legend-ends"><span>≤45%</span><span>85%</span></div><div class="legend-row muted" style="font-size:.72rem">Source: ElectionData.MY</div>`;
      return;
    }
    const max = Math.max(...C.states.map(metricValue));
    const title = { news: "Stories this week", pop: `Population ('000)${S.popYear ? ", " + S.popYear : ""}`, par: "Dewan Rakyat seats" }[S.metric];
    el.innerHTML = `<h4>${title}</h4><div class="legend-ramp" style="background:linear-gradient(90deg,${ramp.join(",")})"></div><div class="legend-ends"><span>0</span><span>${fmtNum(max)}</span></div>`;
  }
  function renderStateList() {
    const list = $("#stateList"); if (!list || S.selected) return;
    const m = stateMentions();
    const rows = [...C.states].sort((a, b) => (S.metric === "ruling" ? a.name.localeCompare(b.name) : metricValue(b) - metricValue(a)));
    list.innerHTML = rows.map((s) => {
      const v = S.metric === "ruling" ? (s.ruling === "UNITY" ? "PH–BN" : s.ruling) : S.metric === "turnout" ? (turnoutOf(s) != null ? turnoutOf(s).toFixed(1) + "%" : "—") : S.metric === "pop" ? fmtNum(popOf(s)) + "k" : S.metric === "par" ? s.par + " seats" : (m[s.iso] || 0) + " stories";
      return `<button class="state-row" data-iso="${s.iso}"><span class="sw" style="background:${fillFor(s)};border:1px solid #e2e8f0"></span><span class="nm">${esc(s.name)}</span><span class="ct">${esc(v)}</span></button>`;
    }).join("");
    $$(".state-row", list).forEach((b) => (b.onclick = () => showState(b.dataset.iso)));
  }
  const lastSEOf = (s) => { const r = S.ed?.states?.[s.iso]; return r ? monthYear(r.date) : s.lastSE; };
  function seatBar(seats, total) {
    const g = groupSeats(seats, [...MAIN, "UPKO", "STAR", "KDM", "BEBAS"]);
    return `<div class="seatbar">${Object.entries(g).map(([k, v]) => `<span style="flex:${v};background:${coal(k).color}" title="${esc(coal(k).name)}: ${v}"></span>`).join("")}</div>
      <div class="seatkey">${Object.entries(g).map(([k, v]) => `<span><i style="background:${coal(k).color}"></i>${esc(k === "OTH" ? "Others" : k)} <b>${v}</b></span>`).join("")}<span class="muted">of ${total}</span></div>`;
  }
  function stateElectionHtml(s) {
    if (!S.ed) return "";
    const r = S.ed.states?.[s.iso];
    const ge = S.ed.federal?.seats_by_state?.[s.iso];
    let h = "";
    if (r) {
      const prev = r.previous;
      h += `<div class="sd-block"><h4>State election · ${esc(r.election)} · ${longDate(r.date)}</h4>${seatBar(r.seats, r.seats_total)}
        <div class="sd-meta">Turnout <b>${r.turnout != null ? r.turnout.toFixed(1) + "%" : "—"}</b> · ${fmtNum(r.voters)} registered voters</div>
        ${prev ? `<div class="sd-meta">Previous (${monthYear(prev.date)}): ${Object.entries(prev.seats).slice(0, 4).map(([k, v]) => `${esc(k)} ${v}`).join(" · ")}${prev.turnout != null ? ` · turnout ${prev.turnout.toFixed(1)}%` : ""}</div>` : ""}</div>`;
    }
    if (ge) {
      const n = Object.values(ge).reduce((a, b) => a + b, 0);
      h += `<div class="sd-block"><h4>Parliament seats won here · ${esc(S.ed.federal.election)}</h4>${seatBar(ge, n)}</div>`;
    }
    return h ? h + `<div class="sd-src">Election data: <a href="${esc(C.electionData.site)}" target="_blank" rel="noopener">ElectionData.MY</a> (CC0)</div>` : "";
  }
  function showState(iso) {
    const s = stateByIso[iso]; if (!s) return;
    S.selected = iso;
    const news = S.articles.filter((a) => a.states.includes(iso));
    const c = coal(s.ruling);
    $("#statePanel").innerHTML = `
      <div class="state-detail">
        <div class="sd-head">
          <button class="sd-back" id="sdBack">← All states</button>
          <h3>${esc(s.name)}</h3>
          <div class="muted" style="font-size:.88rem">Capital: ${esc(s.capital)} · ${esc(s.region)}</div>${s.mb ? `<div class="sd-head-of">${esc(s.headTitle || "Menteri Besar")}: <b>${esc(s.mb)}</b> <a class="cite" href="${esc(safeUrl(s.mbUrl))}" target="_blank" rel="noopener">source, ${esc(s.mbAsOf)}</a></div>` : ""}
          <span class="sd-badge" style="background:${c.color}">${esc(c.name)}</span>
        </div>
        <div class="sd-stats">
          <div class="sd-stat"><span>Population${S.popYear ? ", " + S.popYear : ""}</span><b>${fmtNum(Math.round(popOf(s) * 1000))}</b></div>
          <div class="sd-stat"><span>Parliament seats</span><b>${s.par}</b></div>
          <div class="sd-stat"><span>State assembly</span><b>${s.dun ? s.dun + " seats" : "None (FT)"}</b></div>
          <div class="sd-stat"><span>Last state election</span><b>${esc(lastSEOf(s))}</b></div>
        </div>
        ${s.rulingNote ? `<p class="sd-note">${esc(s.rulingNote)}${s.noteUrl ? ` <a href="${esc(safeUrl(s.noteUrl))}" target="_blank" rel="noopener">Source</a>` : ""}</p>` : ""}
        ${stateElectionHtml(s)}
        <div class="sd-news">
          <h4>Latest stories (${news.length})</h4>
          ${news.slice(0, 12).map((a) => `<a class="sd-item" href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener">${esc(a.title)}<small>${esc(a.source)} · ${ago(a.date)}</small></a>`).join("") || `<p class="muted" style="font-size:.88rem">No stories mentioning ${esc(s.name)} in the past 7 days${S.articles.length ? "" : S.newsDone ? " (news sources offline)" : " (feeds still loading)"}.</p>`}
        </div>
      </div>`;
    $("#sdBack").onclick = () => { S.selected = null; resetPanel(); };
    if (geoLayer) geoLayer.eachLayer((l) => { if (l.feature.properties.iso === iso && map.getBounds && window.innerWidth > 760) map.flyToBounds(l.getBounds(), { maxZoom: 7.5, duration: 0.6, padding: [40, 40] }); });
  }
  function resetPanel() {
    $("#statePanel").innerHTML = `<div class="state-empty"><svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="10" r="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><h3>Select a state</h3><p class="muted">Choose a state on the map or from the list below.</p></div><div class="state-list" id="stateList"></div>`;
    renderStateList();
    if (geoLayer) map.flyToBounds(geoLayer.getBounds(), { duration: 0.6, padding: [16, 16] });
  }

  /* ---------------------------------------------------------------- news */
  function renderChips() {
    const all = S.articles.length;
    const chips = [{ id: "", label: "All", color: "#0b1f4d", n: all }, ...C.categories.map((c) => ({ ...c, n: S.articles.filter((a) => a.cats.includes(c.id)).length }))];
    $("#chips").innerHTML = chips.map((c) => `<button class="chip ${S.filter.cat === c.id ? "active" : ""}" data-cat="${c.id}"><i style="background:${c.color}"></i>${esc(c.label)} <em>${c.n}</em></button>`).join("");
    $$("#chips .chip").forEach((b) => (b.onclick = () => { S.filter.cat = b.dataset.cat; S.shown = 12; renderChips(); renderNews(); }));
  }
  function filtered() {
    const q = S.filter.q.toLowerCase();
    return S.articles.filter((a) => (!S.filter.cat || a.cats.includes(S.filter.cat)) && (!S.filter.state || a.states.includes(S.filter.state)) && (!q || (a.title + " " + a.desc + " " + a.source).toLowerCase().includes(q)));
  }
  function renderNews() {
    const list = filtered();
    const grid = $("#newsGrid");
    $("#feedMeta").textContent = S.articles.length ? `${list.length} of ${S.articles.length} stories · last 7 days · ${new Set(S.articles.map((a) => a.source)).size} publishers` : "Aggregated from Malaysian outlets & GDELT";
    if (!list.length) {
      grid.innerHTML = `<div class="empty">${S.articles.length ? "No stories match these filters." : !S.newsDone ? "Loading stories…" : "Live news sources could not be reached from this browser. Check the Sources panel below, or try refreshing in a minute."}</div>`;
      $("#moreBtn").hidden = true; return;
    }
    grid.innerHTML = list.slice(0, S.shown).map((a) => {
      const cat = C.categories.find((c) => c.id === a.cats[0]);
      const badge = cat ? `<span class="cat" style="background:${cat.color}">${esc(cat.label)}</span>` : "";
      const img = a.img && /^https?:/.test(a.img)
        ? `<div class="news-img" style="background-image:url('${esc(a.img).replace(/'/g, "%27")}')">${badge}</div>`
        : `<div class="news-img noimg">${esc((a.source || "").replace(/^www\./, "").slice(0, 18))}${badge}</div>`;
      const tags = a.states.slice(0, 3).map((iso) => `<span class="tag">${esc(stateByIso[iso].name)}</span>`).join("");
      return `<a class="card news-card" href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener">${img}
        <div class="news-body"><h3>${esc(a.title)}</h3>${a.desc ? `<p>${esc(a.desc)}</p>` : ""}
        <div class="news-meta"><b>${esc(a.source)}</b><span>· ${ago(a.date)}</span>${tags}</div></div></a>`;
    }).join("");
    // Hide broken thumbnails gracefully
    $$(".news-img[style]", grid).forEach((el) => {
      const url = /url\('(.+)'\)/.exec(el.getAttribute("style"))?.[1]; if (!url) return;
      const im = new Image(); im.onerror = () => { el.removeAttribute("style"); el.classList.add("noimg"); }; im.src = url;
    });
    $("#moreBtn").hidden = list.length <= S.shown;
  }

  /* ------------------------------------------------------------- sources */
  function renderSources() {
    const el = $("#sourcesGrid"); if (!el) return;
    const ol = $("#officialGrid");
    if (ol && !ol.children.length) ol.innerHTML = (C.officialLinks || []).map((l) => `<a class="card official" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener"><b>${esc(l.name)} ↗</b><small>${esc(l.note)}</small></a>`).join("");
    const all = { ...S.sources, "Reference dataset": { status: "static", kind: "State governments & seat counts", note: "as of " + C.reference.asOf } };
    el.innerHTML = Object.entries(all).map(([name, s]) => `
      <div class="card src"><div class="src-top"><span class="src-state ${s.status}"></span>${s.link ? `<a href="${esc(safeUrl(s.link))}" target="_blank" rel="noopener">${esc(name)}</a>` : esc(name)}</div>
      <small>${esc(s.kind || "")}</small>
      <small>${s.status === "ok" ? `${fmtNum(s.count)} records${s.note ? " · " + esc(s.note) : ""}` : s.status === "stale" ? "Older copy: " + esc(s.note) : s.status === "fail" ? "Unavailable: " + esc(s.note || "error") : esc(s.note || "")}</small></div>`).join("");
  }

  /* ------------------------------------------------------ ElectionData.MY */
  function parseCsv(text) {
    const rows = []; let row = [], cur = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === ",") { row.push(cur); cur = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
      else cur += ch;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    const [head, ...body] = rows;
    return body.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
  }
  async function loadElectionSnapshot() {
    try {
      S.ed = await (await fetchWithTimeout(C.electionData.snapshot, 10000)).json();
      setSource("ElectionData.MY", "static", { kind: "Election results (CC0)", note: `snapshot ${longDate(S.ed.generated)} · ${Object.keys(S.ed.states).length} states + GE`, link: C.electionData.site });
    } catch (e) {
      S.ed = null;
      setSource("ElectionData.MY", "fail", { kind: "Election results (CC0)", note: "snapshot missing: " + e.message, link: C.electionData.site });
    }
  }
  async function loadLiveByElections() {
    try {
      const [b, st] = await Promise.all([C.electionData.liveByElections, C.electionData.liveByElectionStats].map(async (u) => parseCsv(await (await fetchWithTimeout(u, 20000)).text())));
      const stats = Object.fromEntries(st.map((r) => [r.date + "|" + r.seat, r]));
      const blocOf = (r) => (["ALONE", ""].includes(r.coalition) ? r.party_on_ballot : r.coalition);
      const list = b.filter((r) => r.result?.startsWith("won")).sort((x, y) => y.date.localeCompare(x.date)).slice(0, 12).map((r) => {
        const x = stats[r.date + "|" + r.seat] || {};
        return { date: r.date, seat: r.seat, state: r.state, winner: r.name, party: r.party_on_ballot, bloc: blocOf(r), votes_perc: +r.votes_perc || null, majority: +x.majority || null, turnout: +x.voter_turnout || null };
      });
      if (!list.length) throw new Error("no rows");
      S.byel = list; S.byelLive = true;
      setSource("ElectionData.MY — by-elections", "ok", { kind: "Live election results", count: b.length, link: C.electionData.site });
    } catch (e) {
      S.byel = S.ed?.byelections || []; S.byelLive = false;
      setSource("ElectionData.MY — by-elections", "fail", { kind: "Live election results", note: e.message + (S.byel.length ? " (showing snapshot)" : ""), link: C.electionData.site });
    }
    renderByElections();
  }
  function renderByElections() {
    const el = $("#byelTable"); if (!el) return;
    const list = S.byel || [];
    if (!list.length) { el.innerHTML = `<div class="chart-empty">By-election data unavailable right now.</div>`; return; }
    el.innerHTML = `<table><thead><tr><th>Date</th><th>Seat</th><th>Winner</th><th>Vote %</th><th>Majority</th><th>Turnout</th></tr></thead><tbody>${list.slice(0, 8).map((r) => `
      <tr><td>${esc(fmtDate(new Date(r.date)))}</td><td><b>${esc(r.seat)}</b><small>${esc(r.state)}</small></td>
      <td><span class="pill" style="background:${coal(r.bloc).color}">${esc(r.party)}</span> ${esc(r.winner.replace(/\s*\(.*\)$/, ""))}</td>
      <td>${r.votes_perc ? r.votes_perc.toFixed(1) + "%" : "—"}</td><td>${r.majority ? fmtNum(r.majority) : "—"}</td><td>${r.turnout ? r.turnout.toFixed(1) + "%" : "—"}</td></tr>`).join("")}</tbody></table>`;
    const top = list[0];
    $("#byelStat").textContent = top.seat.replace(/^[PN]\.\d+\s*/, "");
    $("#byelStatSub").textContent = `${fmtDate(new Date(top.date))} · won by ${top.party}${S.byelLive ? "" : " (snapshot)"}`;
  }

  /* ---------------------------------------------------------------- init */
  function init() {
    $("#heroBg").style.backgroundImage = `url('${C.images.hero}')`;
    $("#mapBanner").style.backgroundImage = `url('${C.images.map}')`;
    $("#photoCredit").href = C.images.credit;
    $("#refreshEvery").textContent = C.refreshMinutes;
    $("#refNote").innerHTML = `Election results come from <a href="${esc(C.electionData.site)}" target="_blank" rel="noopener">ElectionData.MY</a> (CC0): a snapshot in <code>data/electiondata.json</code> (rebuild with <code>python3 scripts/build_electiondata.py</code>) plus by-elections fetched live. Which bloc governs each state, its head of government and seat counts were last checked <b>${esc(C.reference.asOf)}</b> and are kept in <code>assets/js/config.js</code>. News, media tone and official statistics come from a copy collected on a schedule, and your browser fetches the remaining sources directly. Topic and state tags are assigned automatically by keyword rules and may occasionally mis-tag a story.`;
    const sel = $("#stateFilter");
    [...C.states].sort((a, b) => a.name.localeCompare(b.name)).forEach((s) => sel.add(new Option(s.name, s.iso)));
    sel.onchange = () => { S.filter.state = sel.value; S.shown = 12; renderNews(); };
    let t; $("#search").oninput = (e) => { clearTimeout(t); t = setTimeout(() => { S.filter.q = e.target.value.trim(); S.shown = 12; renderNews(); }, 200); };
    $("#moreBtn").onclick = () => { S.shown += 12; renderNews(); };
    $("#refreshBtn").onclick = () => loadLive();
    C.rssFeeds.forEach((f) => (S.sources[f.name] = { status: "pending", news: true, kind: "RSS news", note: "loading…", link: f.url }));
    renderSources(); updateKpis(); renderChips(); renderQuotes();
    loadElectionSnapshot().then(() => {
      buildSlides(); updateNewsSlides(); if (S.tone) updateToneSlide(); if (S.econ.ur || S.econ.cpi) updateEconSlide();
      updateKpis(); styleMap(); renderStateList();
      if (S.selected) showState(S.selected);
      loadLiveByElections();
    });
    initMap().then(renderStateList);
    loadLive();
    setInterval(loadLive, C.refreshMinutes * 60 * 1000);
  }
  document.addEventListener("DOMContentLoaded", init);
})();
