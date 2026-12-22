/* Pure helpers shared by the page and the tests (no DOM, no network). */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.GW_LIB = api;
})(typeof self !== "undefined" ? self : this, () => {
  "use strict";
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  /* Tag a story with topics and states. A state may add `match` (a RegExp) for
     place names that are also ordinary words or personal names. */
  function makeClassifier(categories, states) {
    const stateRes = states.map((s) => ({
      iso: s.iso, re: new RegExp("\\b(?:" + s.keys.map(escapeRe).join("|") + ")\\b", "i"), extra: s.match,
    }));
    return (a) => {
      const text = a.title + " " + (a.desc || "");
      a.cats = categories.filter((c) => c.re.test(text)).map((c) => c.id);
      a.states = stateRes.filter((s) => s.re.test(text) || (s.extra && s.extra.test(text))).map((s) => s.iso);
      return a;
    };
  }

  // Keeps letters of every script, so Chinese or Tamil headlines are not reduced to nothing.
  const normTitle = (t) => String(t || "").toLowerCase().replace(/\s+-\s+[^-]+$/, "").replace(/[^\p{L}\p{N} ]/gu, "").replace(/\s+/g, " ").trim().slice(0, 90);

  /* What the status light says. Only news sources count: a working election
     file must not make a dead news feed look healthy. */
  function newsHealth(sources) {
    const news = Object.values(sources).filter((s) => s.news);
    const ok = news.filter((s) => s.status === "ok").length;
    return { ok, total: news.length, level: !ok ? "off" : ok * 2 < news.length ? "partial" : "on" };
  }

  // A saved copy older than `maxHours` is still shown, but live sources are tried as well.
  const isFresh = (iso, maxHours, now = Date.now()) => { const t = Date.parse(iso || ""); return Number.isFinite(t) && now - t < maxHours * 36e5; };

  return { makeClassifier, normTitle, newsHealth, isFresh };
});
