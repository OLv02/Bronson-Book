// Chord change trainer (app/src/changes.js): the chord library, search, the beat timeline and tempo steps,
// saved songs (both stores, backup files), and the bandmate's view of a trainer run.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const C = require("../src/changes.js");
const BM = require("../src/bandmate.js");
const data = JSON.parse(fs.readFileSync(path.join(here, "../../vendor/chords-guitar.min.json"), "utf8"));
const L = C.load(data);

test("library: chords-db guitar, 12 keys, every shape six strings", () => {
  assert.equal(L.keys.length, 12);
  assert.ok(L.chords.length >= 800, "chords: " + L.chords.length);
  assert.ok(L.count >= 3000, "shapes: " + L.count);
  for (const c of L.chords) for (const v of c.voicings) { assert.equal(v.frets.length, 6); assert.equal(v.fingers.length, 6); }
  assert.equal(C.shapeString(C.find(L, "C").voicings[0]), "x32010");
  assert.equal(C.shapeString(C.find(L, "G").voicings[0]), "320003");
  assert.equal(C.shapeString(C.find(L, "D").voicings[0]), "xx0232");
  assert.equal(C.shapeString(C.find(L, "Em").voicings[0]), "022000");
});

test("find: names, flats and sharps, slash chords, aliases", () => {
  const n = s => (C.find(L, s) || {}).name || null;
  assert.equal(n("Am7"), "Am7");
  assert.equal(n("C#m"), "C#m");
  assert.equal(n("Dbm"), "C#m");
  assert.equal(n("G/B"), "G/B");
  assert.equal(n("D/F#"), "D/F#");
  assert.equal(n("A#"), "Bb");
  assert.equal(n("Cmaj7"), "Cmaj7");
  assert.equal(n("CM7"), "Cmaj7");
  assert.equal(n("Cmin"), "Cm");
  assert.equal(n("A5"), "A5");
  assert.equal(n("H7"), null);
  assert.equal(n(""), null);
});

test("search: by name prefix within the key, by type words, with filters", () => {
  const names = (q, o) => C.search(L, q, o).map(c => c.name);
  assert.equal(names("Am")[0], "Am");
  assert.ok(names("E").every(x => x.startsWith("E") && !x.startsWith("Eb")));
  assert.ok(names("sus4").includes("Gsus4"));
  assert.ok(names("minor 7th").includes("Am7"));
  assert.deepEqual(names("", {}), []);
  assert.equal(names("", { key: "G" }).length, L.chords.filter(c => c.key === "G").length);
  assert.ok(names("", { type: "m7" }).every(x => x.endsWith("m7")));
});

test("describe: open, barre, up the neck", () => {
  const C1 = C.find(L, "C");
  assert.equal(C.describe(C1.voicings[0]), "open");
  assert.match(C.describe(C1.voicings[1]), /^barre at fret 3$/);
  const em = C.find(L, "Em").voicings.find(v => C.shapeString(v) === "x79987");
  assert.ok(em, "Em barre at 7 exists");
  assert.equal(C.describe(em), "barre at fret 7");
});

test("chord box SVG has six strings, finger numbers and the start fret", () => {
  const v = C.find(L, "Em").voicings.find(x => C.shapeString(x) === "x79987");
  const s = C.diagramSVG(v, "Em");
  assert.equal((s.match(/class="st"/g) || []).length, 6);
  assert.match(s, /class="bf">7</);
  assert.match(s, /<rect /, "barre drawn");
  assert.match(s, /class="mx">×</, "muted string");
  const open = C.diagramSVG(C.find(L, "C").voicings[0], "C");
  assert.match(open, /fr nut/);
  assert.equal((open.match(/class="op"/g) || []).length, 2);
});

test("timeline: count-in, then strum and move beats; next chord shown during the moves", () => {
  const t = C.timeline(3, { bpm: 30, move: 3, step: 0 });
  const ev = Array.from({ length: 12 }, () => t.next());
  assert.deepEqual(ev.slice(0, 4).map(e => [e.phase, e.n, e.next]), [["count", 4, 0], ["count", 3, 0], ["count", 2, 0], ["count", 1, 0]]);
  assert.deepEqual(ev.slice(4, 8).map(e => [e.phase, e.n, e.cur, e.next]), [["strum", 0, 0, 1], ["move", 3, 0, 1], ["move", 2, 0, 1], ["move", 1, 0, 1]]);
  assert.deepEqual([ev[8].phase, ev[8].cur, ev[8].next], ["strum", 1, 2]);
  assert.ok(ev.every(e => e.bpm === 30));
});

test("tempo: up by the step after each full round, hold at the target, or start again", () => {
  const strums = (t, n) => { const out = []; while (out.length < n) { const e = t.next(); if (e.phase === "strum") out.push(e); } return out; };
  const hold = strums(C.timeline(2, { bpm: 30, move: 1, step: 10, target: 50 }), 10).map(e => e.bpm);
  assert.deepEqual(hold, [30, 30, 40, 40, 50, 50, 50, 50, 50, 50]);
  const again = strums(C.timeline(2, { bpm: 30, move: 1, step: 10, target: 50, at: "restart" }), 10).map(e => e.bpm);
  assert.deepEqual(again, [30, 30, 40, 40, 50, 50, 30, 30, 40, 40]);
  assert.equal(C.afterRound(C.settings({ step: 4, target: 100 }), 98, 30), 100);
  assert.equal(C.afterRound(C.settings({ step: 4, target: 100 }), 120, 30), 120, "above the target: hold");
  assert.equal(C.afterRound(C.settings({ step: -5, target: 40 }), 60, 60), 55, "slowing down works too");
});

test("tempo: Too fast drops 4 and skips the next increase; stats count full rounds at their slowest tempo", () => {
  const t = C.timeline(2, { bpm: 40, move: 1, step: 10, target: 100 });
  const strum = () => { for (;;) { const e = t.next(); if (e.phase === "strum") return e; } };
  strum(); strum();                    // round 1 at 40
  assert.equal(t.stats().rounds, 1); assert.equal(t.stats().lastBpm, 40);
  assert.equal(strum().bpm, 50);       // round 2 starts at 50
  assert.equal(t.tooFast(), 46);
  strum();                             // round 2 ends
  assert.equal(t.stats().lastBpm, 46);
  assert.equal(strum().bpm, 46, "no increase after Too fast");
  strum();
  assert.equal(strum().bpm, 56);
  assert.deepEqual(t.stats(), { rounds: 3, startBpm: 40, endBpm: 56, bestBpm: 46, lastBpm: 46 });
  assert.equal(C.timeline(2, { bpm: 20 }, 20).tooFast(), C.MIN_BPM);
});

test("timeline: pause takes back unshown beats and counts in to the chord on screen", () => {
  const t = C.timeline(3, { bpm: 60, move: 2, step: 0 });
  for (let i = 0; i < 3 + 3; i++) t.next();          // count-in (3), strum 0, move 2, move 1
  const before = t.snapshot(); const unshown = t.next(); // strum of chord 1, scheduled but not shown
  assert.equal(unshown.phase, "strum");
  t.restore(before); t.recount();
  const ev = [t.next(), t.next(), t.next(), t.next()];
  assert.deepEqual(ev.map(e => e.phase), ["count", "count", "count", "strum"]);
  assert.equal(ev[0].next, 1); assert.equal(ev[3].cur, 1);
});

test("shuffle never repeats a chord across the round boundary", () => {
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 200; k++) { const o = C.roundOrder(4, true, 2, rand); assert.notEqual(o[0], 2); assert.deepEqual([...o].sort(), [0, 1, 2, 3]); }
  assert.deepEqual(C.roundOrder(4, false, 0), [0, 1, 2, 3]);
});

test("saved songs: best and last tempo after a run; nothing saved without a full round", () => {
  const s = C.cleanSong({ id: "abc", name: "Redwing", chords: [{ k: "G", s: "major", p: 0 }, { k: "C", s: "major", p: 0 }] });
  const a = C.applyRun(s, { rounds: 3, bestBpm: 46, lastBpm: 42 }, "2026-12-19");
  assert.deepEqual([a.best, a.last], [{ bpm: 46, date: "2026-12-19" }, { bpm: 42, date: "2026-12-19" }]);
  const b = C.applyRun(a, { rounds: 1, bestBpm: 40, lastBpm: 40 }, "2026-12-20");
  assert.deepEqual([b.best.bpm, b.last.bpm], [46, 40]);
  assert.deepEqual(C.applyRun(b, { rounds: 0 }), b);
  assert.equal(C.cleanSong({ name: "x", chords: [] }), null);
  assert.equal(C.cleanSong({ name: "x", chords: [{ k: "G", s: "major", p: 0 }], set: { bpm: 5 } }).set.bpm, C.MIN_BPM);
});

test("saved songs: localStorage store round-trip, rename, remove; backup file re-imports the same songs", async () => {
  const mem = {}; globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
  const st = C.localStore("t-songs"); let changes = 0; st.onChange(() => changes++);
  const s1 = C.cleanSong({ id: "one", name: "One", chords: [{ k: "G", s: "major", p: 0 }, { k: "D", s: "major", p: 1 }] });
  const s2 = C.cleanSong({ id: "two", name: "Two", chords: [{ k: "A", s: "minor", p: 0 }, { k: "E", s: "7", p: 0 }], set: { bpm: 40, step: 2 } });
  await st.save(s1); await st.save(s2); await st.save(Object.assign({}, s1, { name: "One renamed" }));
  assert.deepEqual(st.list().map(s => s.name).sort(), ["One renamed", "Two"]);
  const file = C.exportSongs(st.list());
  await st.remove("one"); assert.deepEqual(st.list().map(s => s.id), ["two"]);
  assert.equal(changes, 4);
  const back = C.importSongs(file);
  assert.deepEqual(back.map(s => [s.id, s.name, s.chords, s.set]).sort(), st.list().concat([Object.assign({}, s1, { name: "One renamed" })]).map(s => [s.id, s.name, s.chords, s.set]).sort());
  assert.throws(() => C.importSongs("not json"), /saved-songs file/);
  assert.throws(() => C.importSongs("{}"), /no saved songs/);
  delete globalThis.localStorage;
});

test("songbook tunes map to library chords", () => {
  const r = C.chordsFromNames(L, ["G", "C", "D", "Em", "Am", "G", "A5", "B7", "F#m", "Zz"]);
  assert.deepEqual(r.chords.map(c => c.k + "|" + c.s), ["G|major", "C|major", "D|major", "E|minor", "A|minor", "A|5", "B|7", "F#|minor"]);
  assert.deepEqual(r.missing, ["Zz"]);
  const shape = n => { const c = r.chords.find(x => C.nameOf(x.k, x.s) === n); return C.shapeString(C.find(L, n).voicings[c.p]); };
  assert.equal(shape("A5"), "x02xxx", "open power chord, not the one at fret 5");
  assert.equal(shape("G"), "320003");
  const html = fs.readFileSync(path.join(here, "../../index.html"), "utf8");
  const songs = JSON.parse(/^const SONGS=(\[.*\]);\s*$/m.exec(html)[1]);
  const all = new Set(); songs.forEach(s => Object.values(s.parts || {}).forEach(p => String(p).split(/[|\s]+/).filter(Boolean).forEach(t => all.add(t))));
  const miss = [...all].filter(t => !C.find(L, t));
  assert.deepEqual(miss, [], "every chord in the songbook is in the library");
});

test("built pages carry the trainer; the public page has no private data", () => {
  const pub = fs.readFileSync(path.join(here, "../../changes.html"), "utf8");
  const stand = fs.readFileSync(path.join(here, "../dist/practice.html"), "utf8");
  for (const h of [pub, stand]) {
    assert.match(h, /<script id="chordsdb" type="application\/json">\{"db":/);
    assert.match(h, /BBchanges/);
    assert.ok(!/\/\*(CHANGES_STYLE|CHANGES_SCRIPT|CHORDS_DATA|SONGBOOK_STYLE)\*\//.test(h), "no placeholders left");
  }
  assert.ok(!/drive\.google\.com|hatfield/i.test(pub), "no private links on the public page");
  assert.match(stand, /id="v-changes"/);
});

test("bandmate: a trainer run is a chord-changes event with chord names and tempos only", () => {
  const cur = { tunes: {}, skills: {}, lessons: {}, checks: {} };
  const a = { _id: "x1", kind: "changes", ts: Date.parse("2026-12-19T18:00:00Z"), date: "2026-12-19", minutes: 4, seconds: 250,
    chords: ["G", "C", "D7", "<b>x</b>"], rounds: 5, startBpm: 30, endBpm: 50, bestBpm: 46, lastBpm: 46, name: "secret name" };
  const s = BM.buildSnapshot({ state: { attempts: [a], assess: [], profile: {} }, cur, derived: {}, now: Date.parse("2026-12-19T20:00:00Z"), timeZone: "UTC" });
  assert.equal(s.schemaVersion, "1.1");
  const e = s.practice.recent[0];
  assert.equal(e.activityType, "chord-changes"); assert.equal(e.durationType, "timed"); assert.equal(e.musicalRole, "rhythm");
  assert.deepEqual(e.chordChanges, { chords: ["G", "C", "D7"], rounds: 5, startBpm: 30, fastestRoundBpm: 46, lastRoundBpm: 46, endBpm: 50, seconds: 250 });
  assert.deepEqual(s.practice.thisWeek.loggedMinutesByType, { timed: 4 });
  assert.ok(!JSON.stringify(s).includes("secret name"));
  const other = BM.buildSnapshot({ state: { attempts: [{ kind: "free", ts: a.ts, date: a.date, minutes: 10 }], assess: [], profile: {} }, cur, derived: {}, now: a.ts, timeZone: "UTC" });
  assert.equal(other.practice.recent[0].chordChanges, null);
});
