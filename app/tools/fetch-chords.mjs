// One-time import of the guitar chord library used by the chord change trainer.
// Source: chords-db by David Rubert (github.com/tombatossals/chords-db), MIT licence, lib/guitar.json.
// Writes vendor/chords-guitar.min.json, a compact copy that is committed, so builds never touch the network.
// Run: node app/tools/fetch-chords.mjs            (downloads guitar.json from GitHub)
//      node app/tools/fetch-chords.mjs <file>     (uses a guitar.json you already downloaded)
//
// Compact format: {v, source, licence, keys:[12 names], suffixes:[...], chords:[[keyIndex, suffixIndex, [voicing, ...]], ...]}
// A voicing is "frets/fingers/baseFret/barres/capo", e.g. "x32010/032010/1//" or "x13331/012341/3/1/c".
//   frets: low E to high E, "x" = not played, digits are relative to baseFret (1 = the baseFret itself, 0 = open).
//   fingers: 0 = none, 1-4 = index to little finger. barres: relative frets, comma-separated. capo "c": the barre covers all six strings.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "../../vendor/chords-guitar.min.json");
const URL_ = "https://raw.githubusercontent.com/tombatossals/chords-db/master/lib/guitar.json";

const src = process.argv[2];
const text = src ? fs.readFileSync(src, "utf8") : await (await fetch(URL_)).text();
const j = JSON.parse(text);
const keys = j.keys, suffixes = j.suffixes;
if (keys.length !== 12) throw new Error("Expected 12 keys, got " + keys.length);
const keyName = k => k.replace("sharp", "#");
const chords = [];
let n = 0;
for (const [k, list] of Object.entries(j.chords)) {
  const ki = keys.indexOf(keyName(k));
  if (ki < 0) throw new Error("Unknown key " + k);
  for (const c of list) {
    const si = suffixes.indexOf(c.suffix);
    if (si < 0) throw new Error("Unknown suffix " + c.suffix);
    const vs = c.positions.map(p => {
      if (p.frets.length !== 6 || p.fingers.length !== 6) throw new Error("Not six strings: " + c.key + c.suffix);
      if (Math.max(...p.frets) > 9) throw new Error("Fret over 9 in " + c.key + c.suffix);
      return [p.frets.map(f => f < 0 ? "x" : f).join(""), p.fingers.map(f => f > 0 ? f : 0).join(""), p.baseFret || 1, (p.barres || []).join(","), p.capo ? "c" : ""].join("/");
    });
    n += vs.length;
    chords.push([ki, si, vs]);
  }
}
const data = { v: 1, source: "chords-db by David Rubert, github.com/tombatossals/chords-db (lib/guitar.json)", licence: "MIT", keys, suffixes, chords };
fs.writeFileSync(out, JSON.stringify(data));
console.log(`Wrote ${path.relative(process.cwd(), out)}: ${chords.length} chords, ${n} voicings, ${fs.statSync(out).size} bytes.`);
