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
  // snapshot:true  → also collected on a schedule by scripts/fetch_live.py into data/live.json
  // publisher:true → always credit the feed name (site-scoped Google News queries)
  rssFeeds: [
    { name: "Bernama", url: "https://news.google.com/rss/search?q=site:bernama.com+(politics+OR+minister+OR+parliament+OR+election)+when:7d&hl=en-MY&gl=MY&ceid=MY:en", publisher: true },
    { name: "Astro Awani", url: "https://news.google.com/rss/search?q=site:astroawani.com+(politics+OR+minister+OR+parliament+OR+election)+when:7d&hl=en-MY&gl=MY&ceid=MY:en", publisher: true },
    { name: "BFM 89.9", url: "https://news.google.com/rss/search?q=site:bfm.my+(politics+OR+minister+OR+parliament+OR+election+OR+analyst)+when:7d&hl=en-MY&gl=MY&ceid=MY:en", publisher: true },
    { name: "SPR / Election Commission", url: "https://news.google.com/rss/search?q=(%22Election+Commission%22+OR+SPR+OR+%22Suruhanjaya+Pilihan+Raya%22)+Malaysia+when:7d&hl=en-MY&gl=MY&ceid=MY:en" },
    { name: "Free Malaysia Today", url: "https://www.freemalaysiatoday.com/category/nation/feed/", snapshot: true },
    { name: "Malay Mail", url: "https://www.malaymail.com/feed/rss/malaysia", snapshot: true },
    // The Star's own RSS address returns 404 (checked 22 Dec 2026).
    { name: "The Star", url: "https://news.google.com/rss/search?q=site:thestar.com.my+(politics+OR+minister+OR+parliament+OR+election)+when:7d&hl=en-MY&gl=MY&ceid=MY:en", publisher: true },
    { name: "Malaysiakini", url: "https://www.malaysiakini.com/rss/en/news.rss", snapshot: true },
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

  // Saved copy of direct feeds, GDELT and official statistics. Used first; visitors'
  // browsers only call those sources themselves when it is missing or too old.
  live: { url: "data/live.json", maxAgeHours: 3 },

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
  dosm: "https://api.data.gov.my/data-catalogue/",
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
      re: /\b(?:parliament\w*|parlimen|dewan (?:rakyat|negara|undangan)|mps?|lawmakers?|(?:deputy )?speaker|bills?|tabled|tabling|constitutional amendments?|state assembly)\b/i },
    { id: "elections", label: "Elections", color: "#7c3aed",
      re: /\b(?:pilihan ?raya|prk|prn|pru|ge-?1[4-9]|(?:by-?)?elections?|electoral|polls|polling|spr|voters?|votes?|candidates?|ballots?|campaign(?:s|ing)?|constituenc(?:y|ies))\b/i },
    { id: "economy", label: "Economy & Budget", color: "#0891b2",
      re: /\b(?:budget|belanjawan|ringgit|gdp|inflation|subsid(?:y|ies|ised|ise)|tax(?:es|ation)?|sst|ron ?95|diesel|econom(?:y|ic|ies)|ekonomi|investments?|investors?|bank negara|opr|tariffs?|trade|exports?|wages?|cost of living)\b/i },
    { id: "governance", label: "Governance & Courts", color: "#dc2626",
      re: /\b(?:macc|sprm|corrupt(?:ion)?|rasuah|graft|bribe(?:s|ry)?|courts?|mahkamah|judges?|judiciary|trial|charged|acquit(?:s|ted|tal)?|attorney[- ]general|prosecut(?:or|ors|ion|ed)|audit(?:or)?|1mdb|police|polis|pdrm)\b/i },
    { id: "parties", label: "Parties & Coalitions", color: "#ea580c",
      re: /\b(?:umno|pas|pkr|dap|bersatu|amanah|pakatan|perikatan|barisan|mca|mic|gps|grs|warisan|muda|coalitions?|unity government|(?:political|ruling|opposition|component) part(?:y|ies)|party (?:president|leaders?|members?|elections?|polls)|anwar|muhyiddin|zahid|hadi)\b/i },
    { id: "society", label: "Policy & Society", color: "#059669",
      re: /\b(?:education|schools?|universit(?:y|ies)|health(?:care)?|hospitals?|religi(?:on|ous)|islam(?:ic)?|rac(?:e|ial|ism) (?:relations|issues?|and religion)|racial|racism|3r|bumiputera|royals?|sultans?|agong|king|rulers?|languages?|floods?|flooding|banjir|housing|welfare|civil serv(?:ice|ants?))\b/i },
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
    asOf: "Dec 2026",
    headsAsOf: "Dec 2026", // each state carries its own source (mbUrl) and date (mbAsOf)
    pm: "Anwar Ibrahim",
    pmSince: "2022-11-24",
    // Shown on the GE15 slide. Fast-moving: re-check before relying on it.
    federalNote: "PH, BN, GPS and GRS formed the unity government in 2022. BN withdrew in December 2026; GPS and GRS said they would stay.",
    federalUrl: "https://www.malaymail.com/news/malaysia/2026/12/21/zahid-umno-rejects-all-cabinet-posts-including-dpm-despite-anwars-reshuffle/248044",
    parliamentFirstSitting: "2022-12-19", // 15th Parliament; dissolves automatically after 5 years
    ge15: {
      label: "GE15 result (Nov 2022, incl. postponed Padang Serai)",
      seats: { PH: 82, PN: 74, BN: 30, GPS: 23, GRS: 6, WARISAN: 3, OTH: 4 },
      voteShare: { PH: 37.5, PN: 30.1, BN: 22.4, GPS: 3.9, Others: 6.1 }, // approx. %
      turnout: 73.9,
    },
  },

  /* ---------- States & federal territories ----------
     iso: ISO-3166-2 code (matches the GeoJSON)
     ruling: leading bloc of the state government (FT = federal territory)
     pop: population, thousands (approx. fallback — replaced live by OpenDOSM)
     keys: words used to tag news to the state                          */
  states: [
    { iso: "MY-09", name: "Perlis", capital: "Kangar", region: "North", par: 3, dun: 15, ruling: "PN", headTitle: "Menteri Besar", mb: "Abu Bakar Hamzah (Bersatu)", mbAsOf: "Dec 2026", mbUrl: "https://en.wikipedia.org/wiki/Abu_Bakar_Hamzah", lastSE: "2022", pop: 290, keys: ["Perlis", "Kangar"] },
    { iso: "MY-02", name: "Kedah", capital: "Alor Setar", region: "North", par: 15, dun: 36, ruling: "PN", headTitle: "Menteri Besar", mb: "Muhammad Sanusi Md Nor (PAS)", mbAsOf: "Nov 2026", mbUrl: "https://www.istiadat.gov.my/wp-content/uploads/2026/11/SENARAI-KEUTAMAAN-PERSEKUTUAN-WEBSITE-17.11.2026.pdf", lastSE: "2023", pop: 2190, keys: ["Kedah", "Alor Setar", "Langkawi", "Sungai Petani"] },
    { iso: "MY-07", name: "Penang", capital: "George Town", region: "North", par: 13, dun: 40, ruling: "PH", headTitle: "Ketua Menteri", mb: "Chow Kon Yeow (DAP)", mbAsOf: "Jun 2026", mbUrl: "https://www.istiadat.gov.my/wp-content/uploads/2026/06/SENARAI-KEUTAMAAN-PERSEKUTUAN-WEBSITE-11.06.2026.pdf", lastSE: "2023", pop: 1780, keys: ["Penang", "Pulau Pinang", "George Town", "Butterworth"] },
    { iso: "MY-08", name: "Perak", capital: "Ipoh", region: "North", par: 24, dun: 59, ruling: "BN", headTitle: "Menteri Besar", mb: "Saarani Mohamad (UMNO)", mbAsOf: "Jun 2026", mbUrl: "https://www.istiadat.gov.my/wp-content/uploads/2026/06/SENARAI-KEUTAMAAN-PERSEKUTUAN-WEBSITE-11.06.2026.pdf", rulingNote: "BN leads the state with PH support. After BN left the federal government in December 2026, the state government was reported as remaining in place.", noteUrl: "https://www.nst.com.my/news/regional/2026/12/1603316/penang-umno-pull-out-ph-led-state-administration-perak-government", lastSE: "2022", pop: 2550, keys: ["Perak", "Ipoh", "Taiping", "Teluk Intan"] },
    { iso: "MY-03", name: "Kelantan", capital: "Kota Bharu", region: "East Coast", par: 14, dun: 45, ruling: "PN", headTitle: "Menteri Besar", mb: "Mohd Nassuruddin Daud (PAS)", mbAsOf: "Sep 2026", mbUrl: "https://www.istiadat.gov.my/wp-content/uploads/2026/09/MENTERI-BESAR-02.09.2026.pdf", lastSE: "2023", pop: 1900, keys: ["Kelantan", "Kota Bharu"] },
    { iso: "MY-11", name: "Terengganu", capital: "Kuala Terengganu", region: "East Coast", par: 8, dun: 32, ruling: "PN", headTitle: "Menteri Besar", mb: "Ahmad Samsuri Mokhtar (PAS)", mbAsOf: "Nov 2026", mbUrl: "https://www.istiadat.gov.my/wp-content/uploads/2026/11/SENARAI-KEUTAMAAN-PERSEKUTUAN-WEBSITE-17.11.2026.pdf", lastSE: "2023", pop: 1220, keys: ["Terengganu"] },
    { iso: "MY-06", name: "Pahang", capital: "Kuantan", region: "East Coast", par: 14, dun: 42, ruling: "BN", headTitle: "Menteri Besar", mb: "Wan Rosdy Wan Ismail (UMNO)", mbAsOf: "Jun 2026", mbUrl: "https://www.istiadat.gov.my/wp-content/uploads/2026/06/SENARAI-KEUTAMAAN-PERSEKUTUAN-WEBSITE-11.06.2026.pdf", rulingNote: "BN leads the state with PH support. After BN left the federal government in December 2026, Pahang PKR said it remains in the state government.", noteUrl: "https://www.nst.com.my/news/regional/2026/12/1604081/pahang-pkr-remain-state-unity-government", lastSE: "2022", pop: 1630, keys: ["Pahang", "Kuantan", "Cameron Highlands"], match: /\b(?:in|at|near|di|from) Pekan\b(?! Baru)|\bPekan (?:MP|Umno)\b/ },
    { iso: "MY-10", name: "Selangor", capital: "Shah Alam", region: "Central", par: 22, dun: 56, ruling: "PH", headTitle: "Menteri Besar", mb: "Amirudin Shari (PKR)", mbAsOf: "Dec 2026", mbUrl: "https://www.freemalaysiatoday.com/category/nation/2026/12/22/i-ll-do-my-best-to-finish-duties-as-s-gor-mb-says-amirudin", rulingNote: "Amirudin Shari was named a federal minister on 21 Dec 2026 and stays as Menteri Besar until a successor is appointed.", noteUrl: "https://www.freemalaysiatoday.com/category/nation/2026/12/22/i-ll-do-my-best-to-finish-duties-as-s-gor-mb-says-amirudin", lastSE: "2023", pop: 7400, keys: ["Selangor", "Shah Alam", "Petaling Jaya", "Klang", "Subang Jaya"] },
    { iso: "MY-14", name: "Kuala Lumpur", capital: "Kuala Lumpur", region: "Central", par: 11, dun: 0, ruling: "FT", lastSE: "—", pop: 2010, keys: ["Kuala Lumpur", "DBKL"] },
    { iso: "MY-16", name: "Putrajaya", capital: "Putrajaya", region: "Central", par: 1, dun: 0, ruling: "FT", lastSE: "—", pop: 120, keys: ["Putrajaya"] },
    { iso: "MY-05", name: "Negeri Sembilan", capital: "Seremban", region: "Central", par: 8, dun: 36, ruling: "BN", headTitle: "Menteri Besar", mb: "Ismail Lasim (UMNO)", mbAsOf: "Dec 2026", mbUrl: "https://www.nst.com.my/news/nation/2026/12/1601038/ismail-lasim-overcome-emotion-while-tabling-negri-sembilan-budget", rulingNote: "BN won 18 of 36 seats on 1 Aug 2026 (PH 11, PN 7) and Ismail Lasim was sworn in the next day. A dispute involving the palace followed and assembly sittings were delayed. In December the assembly met and he tabled the 2027 state budget.", noteUrl: "https://www.nst.com.my/news/nation/2026/12/1601038/ismail-lasim-overcome-emotion-while-tabling-negri-sembilan-budget", lastSE: "2026", pop: 1240, keys: ["Negeri Sembilan", "Seremban", "Port Dickson"], match: /\b(?:in|at|near|di|from) Nilai\b|\bNilai, N/ },
    { iso: "MY-04", name: "Melaka", capital: "Melaka City", region: "South", par: 6, dun: 28, ruling: "BN", headTitle: "Ketua Menteri", mb: "Ab Rauf Yusoh (UMNO)", mbAsOf: "Nov 2026", mbUrl: "https://www.bernama.com/en/general/news.php?id=2634604", lastSE: "2026", pop: 1040, keys: ["Melaka", "Malacca"] },
    { iso: "MY-01", name: "Johor", capital: "Johor Bahru", region: "South", par: 26, dun: 56, ruling: "BN", headTitle: "Menteri Besar", mb: "Onn Hafiz Ghazi (UMNO)", mbAsOf: "Jul 2026", mbUrl: "https://bernama.com/en/general/news.php?id=2580010", lastSE: "2026", pop: 4130, keys: ["Johor", "Johor Bahru", "Iskandar Puteri", "Iskandar Malaysia", "Muar", "Batu Pahat"] },
    { iso: "MY-12", name: "Sabah", capital: "Kota Kinabalu", region: "Borneo", par: 25, dun: 73, ruling: "GRS", headTitle: "Ketua Menteri", mb: "Hajiji Noor (GRS)", mbAsOf: "Jun 2026", mbUrl: "https://www.istiadat.gov.my/wp-content/uploads/2026/06/SENARAI-KEUTAMAAN-PERSEKUTUAN-WEBSITE-11.06.2026.pdf", lastSE: "2025", pop: 3760, keys: ["Sabah", "Kota Kinabalu", "Sandakan", "Tawau"] },
    { iso: "MY-13", name: "Sarawak", capital: "Kuching", region: "Borneo", par: 31, dun: 82, ruling: "GPS", headTitle: "Premier", mb: "Abang Johari Openg (GPS)", mbAsOf: "Dec 2026", mbUrl: "https://www.bernama.com/en/general/news.php?id=2647484", lastSE: "2026", pop: 2520, keys: ["Sarawak", "Kuching", "Miri", "Sibu", "Bintulu"] },
    { iso: "MY-15", name: "Labuan", capital: "Victoria", region: "Borneo", par: 1, dun: 0, ruling: "FT", lastSE: "—", pop: 100, keys: ["Labuan"] },
  ],
};
