/* ==========================================================================
   GeoWatch Malaysia — configuration & reference data
   --------------------------------------------------------------------------
   Live data (news, media tone, economy, population) is fetched at runtime
   from open sources. The REFERENCE data below changes rarely (election
   results, state governments) — review it after any election and update the
   `asOf` stamps. Everything is plain JS so no build step is needed.
   ========================================================================== */

window.GW_CONFIG = {
  refreshMinutes: 15,

  /* ---------- Unsplash imagery (swap IDs freely) ---------- */
  images: {
    hero: "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=2000&q=75",
    map: "https://images.unsplash.com/photo-1508062878650-88b52897f298?auto=format&fit=crop&w=1600&q=70",
    credit: "https://unsplash.com/s/photos/kuala-lumpur",
  },

  /* ---------- Open news sources ---------- */
  // publisher:true → always credit the feed name (site-scoped Google News queries)
  rssFeeds: [
    { name: "Bernama", url: "https://news.google.com/rss/search?q=site:bernama.com+(politics+OR+minister+OR+parliament+OR+election)+when:7d&hl=en-MY&gl=MY&ceid=MY:en", publisher: true },
    { name: "Astro Awani", url: "https://news.google.com/rss/search?q=site:astroawani.com+(politics+OR+minister+OR+parliament+OR+election)+when:7d&hl=en-MY&gl=MY&ceid=MY:en", publisher: true },
    { name: "BFM 89.9", url: "https://news.google.com/rss/search?q=site:bfm.my+(politics+OR+minister+OR+parliament+OR+election+OR+analyst)+when:7d&hl=en-MY&gl=MY&ceid=MY:en", publisher: true },
    { name: "SPR / Election Commission", url: "https://news.google.com/rss/search?q=(%22Election+Commission%22+OR+SPR+OR+%22Suruhanjaya+Pilihan+Raya%22)+Malaysia+when:7d&hl=en-MY&gl=MY&ceid=MY:en" },
    { name: "Free Malaysia Today", url: "https://www.freemalaysiatoday.com/category/nation/feed/" },
    { name: "Malay Mail", url: "https://www.malaymail.com/feed/rss/malaysia" },
    { name: "The Star", url: "https://www.thestar.com.my/rss/News/Nation" },
    { name: "Malaysiakini", url: "https://www.malaysiakini.com/rss/en/news.rss" },
    { name: "Analyst commentary", url: "https://news.google.com/rss/search?q=Malaysia+politics+(analyst+OR+analysts+OR+%22political+scientist%22+OR+academic+OR+observer)+when:7d&hl=en-MY&gl=MY&ceid=MY:en", role: "analysis" },
    { name: "Google News", url: "https://news.google.com/rss/search?q=Malaysia+(politics+OR+parliament+OR+minister+OR+election)+when:7d&hl=en-MY&gl=MY&ceid=MY:en" },
  ],
  /* ---------- Official & reference portals (shown as quick links) ---------- */
  officialLinks: [
    { name: "MySPR — Semak Daftar Pemilih", url: "https://mysprsemak.spr.gov.my/", note: "Check your voter registration & polling station" },
    { name: "Suruhanjaya Pilihan Raya (SPR)", url: "https://www.spr.gov.my/", note: "Official election results, schedules & notices" },
    { name: "Parlimen Malaysia", url: "https://www.parlimen.gov.my/", note: "Hansard, bills & sitting calendar" },
    { name: "Bernama", url: "https://www.bernama.com/en/politics/", note: "National news agency — politics desk" },
    { name: "Astro Awani", url: "https://www.astroawani.com/berita-politik", note: "Political news & live coverage" },
    { name: "BFM 89.9", url: "https://www.bfm.my/", note: "Analysis, interviews & podcasts" },
    { name: "OpenDOSM", url: "https://open.dosm.gov.my/", note: "Official statistics" },
  ],

  /* ---------- Quote of the Week ----------
     Quotes are extracted automatically from this week's coverage where a story
     attributes a statement to an analyst / academic / observer. To pin a quote
     manually, add an entry here (it is shown first), e.g.
     { text: "…", who: "Name, Institution", source: "BFM 89.9", url: "https://…", date: "2026-12-18" } */
  curatedQuotes: [],

  // CORS-friendly readers tried in order for each RSS feed.
  rssProxies: [
    (u) => ({ url: "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(u), type: "rss2json" }),
    (u) => ({ url: "https://api.allorigins.win/raw?url=" + encodeURIComponent(u), type: "xml" }),
    (u) => ({ url: "https://api.codetabs.com/v1/proxy?quest=" + encodeURIComponent(u), type: "xml" }),
  ],
  gdelt: {
    base: "https://api.gdeltproject.org/api/v2/doc/doc",
    query: '(politics OR parliament OR minister OR election OR "Dewan Rakyat" OR MACC OR UMNO OR PAS OR PKR OR DAP OR Bersatu) sourcecountry:malaysia',
  },
  // OpenDOSM / data.gov.my open API (CORS enabled, no key)
  dosm: "https://api.data.gov.my/data-catalogue",
  // ElectionData.MY (CC0). data/electiondata.json is a snapshot built by
  // scripts/build_electiondata.py; by-elections are also refreshed live.
  electionData: {
    snapshot: "data/electiondata.json",
    liveByElections: "https://lake.electiondata.my/results_headline/headline_ballots_byelections.csv",
    liveByElectionStats: "https://lake.electiondata.my/results_headline/headline_stats_byelections.csv",
    site: "https://electiondata.my/data-catalogue",
  },

  /* ---------- News classification ---------- */
  categories: [
    { id: "parliament", label: "Parliament", color: "#2563eb",
      re: /parliament|dewan rakyat|dewan negara|\bmps?\b|lawmaker|speaker|\bbill\b|tabled|amendment|parlimen/i },
    { id: "elections", label: "Elections", color: "#7c3aed",
      re: /pilihan raya|\bprk\b|election|by-election|polls?\b|\bprn\b|\bpru\b|\bge1[6-9]\b|election commission|\bspr\b|voter|candidate|seat|campaign/i },
    { id: "economy", label: "Economy & Budget", color: "#0891b2",
      re: /budget|ringgit|gdp|inflation|subsid|\btax|\bsst\b|ron95|diesel|economy|investment|bank negara|\bopr\b|tariff|trade|wage/i },
    { id: "governance", label: "Governance & Courts", color: "#dc2626",
      re: /macc|\bsprm\b|corrupt|graft|bribe|court|judge|trial|charged|acquit|attorney.general|prosecut|audit|1mdb|police|\bpdrm\b/i },
    { id: "parties", label: "Parties & Coalitions", color: "#ea580c",
      re: /\bumno\b|\bpas\b|\bpkr\b|\bdap\b|bersatu|amanah|pakatan|perikatan|barisan|\bmca\b|\bmic\b|\bgps\b|\bgrs\b|warisan|\bmuda\b|coalition|unity government|party|anwar|muhyiddin|zahid|hadi/i },
    { id: "society", label: "Policy & Society", color: "#059669",
      re: /education|school|health|hospital|religio|islam|race|racial|bumiputera|royal|sultan|agong|king|language|flood|housing|welfare|civil serv/i },
  ],

  /* ---------- Coalition palette ---------- */
  coalitions: {
    PH: { name: "Pakatan Harapan", color: "#dc2626" },
    PN: { name: "Perikatan Nasional", color: "#0f766e" },
    BN: { name: "Barisan Nasional", color: "#1d4ed8" },
    GPS: { name: "Gabungan Parti Sarawak", color: "#f59e0b" },
    GRS: { name: "Gabungan Rakyat Sabah", color: "#8b5cf6" },
    WARISAN: { name: "Warisan", color: "#38bdf8" },
    UNITY: { name: "PH–BN unity pact", color: "#be185d" },
    UPKO: { name: "UPKO", color: "#14b8a6" },
    STAR: { name: "STAR", color: "#a3e635" },
    KDM: { name: "KDM", color: "#fb923c" },
    PBM: { name: "Parti Bangsa Malaysia", color: "#c084fc" },
    GTA: { name: "Gerakan Tanah Air", color: "#78716c" },
    BEBAS: { name: "Independents", color: "#cbd5e1" },
    OTH: { name: "Others", color: "#94a3b8" },
    FT: { name: "Federal Territory (federal admin.)", color: "#64748b" },
  },

  /* ---------- Reference data (review after elections) ---------- */
  reference: {
    asOf: "June 2026",
    headsAsOf: "Dec 2026", // state heads of government, confirmed by the site owner
    pm: "Anwar Ibrahim",
    pmSince: "2022-11-24",
    parliamentFirstSitting: "2022-12-19", // 15th Parliament; dissolves automatically after 5 years
    ge15: {
      label: "GE15 result (Nov 2022, incl. postponed Padang Serai)",
      seats: { PH: 82, PN: 74, BN: 30, GPS: 23, GRS: 6, WARISAN: 3, OTH: 4 },
      voteShare: { PH: 37.5, PN: 30.1, BN: 22.4, GPS: 3.9, Others: 6.1 }, // approx. %
      turnout: 73.9,
    },
    // 2023 six-state elections — PH–BN pact vs PN
    se2023: [
      { state: "Selangor", unity: 34, pn: 22 },
      { state: "Penang", unity: 29, pn: 11 },
      { state: "N. Sembilan", unity: 31, pn: 5 },
      { state: "Kedah", unity: 3, pn: 33 },
      { state: "Kelantan", unity: 2, pn: 43 },
      { state: "Terengganu", unity: 0, pn: 32 },
    ],
  },

  /* ---------- States & federal territories ----------
     iso: ISO-3166-2 code (matches the GeoJSON)
     ruling: leading bloc of the state government (FT = federal territory)
     pop: population, thousands (approx. fallback — replaced live by OpenDOSM)
     keys: words used to tag news to the state                          */
  states: [
    { iso: "MY-09", name: "Perlis", capital: "Kangar", region: "North", par: 3, dun: 15, ruling: "PN", headTitle: "Menteri Besar", mb: "Abu Bakar Hamzah (Bersatu)", lastSE: "2022", pop: 290, keys: ["Perlis", "Kangar"] },
    { iso: "MY-02", name: "Kedah", capital: "Alor Setar", region: "North", par: 15, dun: 36, ruling: "PN", headTitle: "Menteri Besar", mb: "Muhammad Sanusi Md Nor (PAS)", lastSE: "2023", pop: 2190, keys: ["Kedah", "Alor Setar", "Langkawi", "Sungai Petani"] },
    { iso: "MY-07", name: "Penang", capital: "George Town", region: "North", par: 13, dun: 40, ruling: "PH", headTitle: "Ketua Menteri", mb: "Chow Kon Yeow (DAP)", lastSE: "2023", pop: 1780, keys: ["Penang", "Pulau Pinang", "George Town", "Butterworth"] },
    { iso: "MY-08", name: "Perak", capital: "Ipoh", region: "North", par: 24, dun: 59, ruling: "BN", headTitle: "Menteri Besar", mb: "Saarani Mohamad (UMNO)", lastSE: "2022", pop: 2550, keys: ["Perak", "Ipoh", "Taiping", "Teluk Intan"] },
    { iso: "MY-03", name: "Kelantan", capital: "Kota Bharu", region: "East Coast", par: 14, dun: 45, ruling: "PN", headTitle: "Menteri Besar", mb: "Mohd Nassuruddin Daud (PAS)", lastSE: "2023", pop: 1900, keys: ["Kelantan", "Kota Bharu"] },
    { iso: "MY-11", name: "Terengganu", capital: "Kuala Terengganu", region: "East Coast", par: 8, dun: 32, ruling: "PN", headTitle: "Menteri Besar", mb: "Ahmad Samsuri Mokhtar (PAS)", lastSE: "2023", pop: 1220, keys: ["Terengganu"] },
    { iso: "MY-06", name: "Pahang", capital: "Kuantan", region: "East Coast", par: 14, dun: 42, ruling: "BN", headTitle: "Menteri Besar", mb: "Wan Rosdy Wan Ismail (UMNO)", lastSE: "2022", pop: 1630, keys: ["Pahang", "Kuantan", "Pekan", "Cameron Highlands"] },
    { iso: "MY-10", name: "Selangor", capital: "Shah Alam", region: "Central", par: 22, dun: 56, ruling: "PH", headTitle: "Menteri Besar", mb: "Amirudin Shari (PKR)", lastSE: "2023", pop: 7400, keys: ["Selangor", "Shah Alam", "Petaling Jaya", "Klang", "Subang"] },
    { iso: "MY-14", name: "Kuala Lumpur", capital: "Kuala Lumpur", region: "Central", par: 11, dun: 0, ruling: "FT", lastSE: "—", pop: 2010, keys: ["Kuala Lumpur", "DBKL"] },
    { iso: "MY-16", name: "Putrajaya", capital: "Putrajaya", region: "Central", par: 1, dun: 0, ruling: "FT", lastSE: "—", pop: 120, keys: ["Putrajaya"] },
    { iso: "MY-05", name: "Negeri Sembilan", capital: "Seremban", region: "Central", par: 8, dun: 36, ruling: "BN", headTitle: "Menteri Besar", mb: "Ismail Lassim (BN)", rulingNote: "After the Aug 2026 election (BN 18, PH 11, PN 7), forming the government stalled amid political instability involving the state's royal institution. The state is now led by BN, with Ismail Lassim as Menteri Besar.", lastSE: "2026", pop: 1240, keys: ["Negeri Sembilan", "Seremban", "Port Dickson", "Nilai"] },
    { iso: "MY-04", name: "Melaka", capital: "Melaka City", region: "South", par: 6, dun: 28, ruling: "BN", headTitle: "Ketua Menteri", mb: "Ab Rauf Yusoh (UMNO)", lastSE: "2021", pop: 1040, keys: ["Melaka", "Malacca"] },
    { iso: "MY-01", name: "Johor", capital: "Johor Bahru", region: "South", par: 26, dun: 56, ruling: "BN", headTitle: "Menteri Besar", mb: "Onn Hafiz Ghazi (UMNO)", lastSE: "2022", pop: 4130, keys: ["Johor", "Johor Bahru", "Iskandar", "Muar", "Batu Pahat"] },
    { iso: "MY-12", name: "Sabah", capital: "Kota Kinabalu", region: "Borneo", par: 25, dun: 73, ruling: "GRS", headTitle: "Ketua Menteri", mb: "Hajiji Noor (GRS)", lastSE: "2025", pop: 3760, keys: ["Sabah", "Kota Kinabalu", "Sandakan", "Tawau"] },
    { iso: "MY-13", name: "Sarawak", capital: "Kuching", region: "Borneo", par: 31, dun: 82, ruling: "GPS", headTitle: "Premier", mb: "Abang Johari Openg (GPS)", lastSE: "2021", pop: 2520, keys: ["Sarawak", "Kuching", "Miri", "Sibu", "Bintulu"] },
    { iso: "MY-15", name: "Labuan", capital: "Victoria", region: "Borneo", par: 1, dun: 0, ruling: "FT", lastSE: "—", pop: 100, keys: ["Labuan"] },
  ],
};
