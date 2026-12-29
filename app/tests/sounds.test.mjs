// Recorded notes (vendor/sounds.js): every note the player can ask for has a recording close enough to sound natural.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const page = fs.readFileSync(path.join(root, "index.html"), "utf8").replace(/\r\n/g, "\n");
const win = {}; new Function("window", fs.readFileSync(path.join(root, "vendor/sounds.js"), "utf8"))(win);
const S = win.BBSOUNDS;
const line = n => new Function("return " + page.split("\n").find(l => l.startsWith("const " + n + "=")).slice(("const " + n + "=").length))();
const between = (a, b) => page.slice(page.indexOf(a), page.indexOf(b, page.indexOf(a)));
const { SHAPES, OPEN } = new Function(between("const SHAPES={", "const OPEN=") + between("const OPEN=", "\n") + ";return{SHAPES,OPEN}")();
const gap = (set, m) => Math.min(...Object.keys(S[set]).map(k => Math.abs(k - m)));

test("each recording: three sets, tuned to within 25 cents, bowed notes can hold", () => {
  assert.deepEqual(Object.keys(S).sort(), ["bass", "bow", "strum"]);
  for (const [set, notes] of Object.entries(S)) for (const [m, [cents, gain, n, ls, le, b64]] of Object.entries(notes)) {
    assert.ok(Math.abs(cents) <= 25 && gain > 0 && n > 40000 && b64.length > 5000, set + " " + m);
    if (set === "bow") assert.ok(ls > 0 && le > ls && le <= n, "loop " + m);
  }
});
test("every melody note has a bowed recording within 3 semitones", () => {
  let count = 0;
  const local = path.join(root, "private/songs.local.json");
  const all = [line("MEL"), ...(fs.existsSync(local) ? [Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(local, "utf8"))).filter(([, v]) => v.mel).map(([n, v]) => [n, v.mel]))] : [])];
  for (const mel of all) for (const [n, t] of Object.entries(mel)) for (const x of t.notes) { count++; assert.ok(gap("bow", x[2]) <= 3, "tune " + n + " note " + x[2]); }
  assert.ok(count > 1000, "notes: " + count);
});
test("every chord note has a guitar recording within 3 semitones: each tune at its capo, and every shape without one", () => {
  const check = (ch, capo, where) => { const c = SHAPES[ch], note = st => OPEN[st - 1] + (c.f[st - 1] ?? 0) + capo;
    for (const st of [c.a, c.b]) assert.ok(gap("bass", note(st)) <= 3, where + " " + ch);
    for (const st of c.s) assert.ok(gap("strum", note(st)) <= 3, where + " " + ch); };
  for (const ch of Object.keys(SHAPES)) check(ch, 0, "no capo");
  for (const s of line("SONGS")) for (const p of Object.values(s.parts)) for (const ch of p.split(/[|\s]+/)) if (SHAPES[ch]) check(ch, s.capo || 0, "tune " + s.n);
});
