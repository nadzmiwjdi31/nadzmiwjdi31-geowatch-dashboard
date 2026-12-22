const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
global.window = {};
require("../assets/js/config.js");
const C = global.window.GW_CONFIG;
const L = require("../assets/js/lib.js");
const classify = L.makeClassifier(C.categories, C.states);
const tags = (title) => { const a = classify({ title }); return { cats: a.cats, states: a.states.map((i) => C.states.find((s) => s.iso === i).name) }; };

test("ordinary words do not trigger topics", () => {
  for (const t of ["Banking sector working on new lending rules", "Industrial output rises in November", "Terrace houses in demand", "Ministry embraces AI", "Prince of Islamabad visits", "Third party app fined"])
    assert.deepEqual(tags(t).cats, [], t);
});
test("real political stories get their topic", () => {
  const cases = { "Dewan Rakyat passes Bill on political funding": "parliament", "EC sets by-election polling day": "elections", "Umno and DAP leaders meet": "parties", "MACC charges former minister with graft": "governance", "Bank Negara keeps OPR unchanged": "economy", "Floods close 40 schools": "society" };
  for (const [t, c] of Object.entries(cases)) assert.ok(tags(t).cats.includes(c), `${t} → ${tags(t).cats}`);
});
test("ambiguous place names", () => {
  assert.deepEqual(tags("Fuel station near Pekan Baru closes").states, []);
  assert.deepEqual(tags("Datuk Iskandar joins firm").states, []);
  assert.deepEqual(tags("Nilai ringgit meningkat").states, []);
  assert.deepEqual(tags("Factory fire in Nilai").states, ["Negeri Sembilan"]);
  assert.deepEqual(tags("Flood relief centre opens in Pekan").states, ["Pahang"]);
  assert.deepEqual(tags("Iskandar Puteri council budget").states, ["Johor"]);
});
test("news health ignores non-news sources", () => {
  const by = { status: "ok" };
  assert.equal(L.newsHealth({ by, a: { news: true, status: "fail" } }).level, "off");
  assert.equal(L.newsHealth({ a: { news: true, status: "ok" }, b: { news: true, status: "fail" }, c: { news: true, status: "fail" } }).level, "partial");
  assert.equal(L.newsHealth({ a: { news: true, status: "ok" } }).level, "on");
});
test("titles normalise across scripts", () => {
  assert.equal(L.normTitle("PM: Budget passed! - The Star"), "pm budget passed");
  assert.notEqual(L.normTitle("森州议会"), "");
});
test("freshness", () => {
  assert.ok(L.isFresh("2026-01-01T00:00:00Z", 3, Date.parse("2026-01-01T02:00:00Z")));
  assert.ok(!L.isFresh("2026-01-01T00:00:00Z", 3, Date.parse("2026-01-01T04:00:00Z")));
  assert.ok(!L.isFresh(undefined, 3));
});
test("reference data is complete and consistent", () => {
  assert.equal(C.states.length, 16);
  assert.equal(C.states.reduce((t, s) => t + s.par, 0), 222);
  for (const s of C.states.filter((x) => x.dun)) {
    assert.ok(s.mb && s.headTitle && s.mbAsOf && /^https:/.test(s.mbUrl), s.name + " needs a sourced head of government");
    assert.ok(C.coalitions[s.ruling], s.name);
  }
  const ed = JSON.parse(fs.readFileSync(path.join(__dirname, "../data/electiondata.json")));
  assert.equal(Object.keys(ed.states).length, 13);
  for (const s of C.states.filter((x) => x.dun)) {
    assert.equal(ed.states[s.iso].seats_total, s.dun, s.name + " seats");
    assert.equal(ed.states[s.iso].date.slice(0, 4), s.lastSE, s.name + " election year");
    assert.equal(Object.values(ed.states[s.iso].seats).reduce((a, b) => a + b, 0), s.dun, s.name + " seat sum");
  }
  const geo = JSON.parse(fs.readFileSync(path.join(__dirname, "../data/malaysia-states.geojson")));
  assert.deepEqual([...new Set(geo.features.map((f) => f.properties.iso))].sort(), C.states.map((s) => s.iso).sort());
});
