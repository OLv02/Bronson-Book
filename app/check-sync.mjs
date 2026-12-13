// Is the published Practice Stand up to date with the Bronson Book?
// The book (index.html) is the master for songs. The Stand is built from it by app/build.mjs and
// published by hand, so it can fall behind. This compares the book with the last published build.
//
//   node app/check-sync.mjs                 report: songs in the book that the published Stand lacks
//   node app/check-sync.mjs --mark <ver>    after publishing private/practice.html, record that version
//
// Reads and writes only private/ (git-ignored): stand-build.json (written by build.mjs) and
// stand-published.json (written by --mark). Exit code 1 means the Stand is behind or unknown.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const p = f => path.join(root, f);
const readJson = f => (fs.existsSync(p(f)) ? JSON.parse(fs.readFileSync(p(f), "utf8")) : null);

const page = fs.readFileSync(p("index.html"), "utf8").replace(/\r\n/g, "\n");
const m = /const SB=(\{[\s\S]*?\});\n/.exec(page);
if (!m) throw new Error("Couldn't find the songbook (const SB=…) in index.html");
const book = JSON.parse(m[1]).songs.map(s => s.n).sort((a, b) => a - b);
const titles = Object.fromEntries(JSON.parse(m[1]).songs.map(s => [s.n, s.title]));

const i = process.argv.indexOf("--mark");
if (i > 0) {
  const ver = process.argv[i + 1];
  const build = readJson("private/stand-build.json");
  if (!ver || !build) { console.error("Usage: node app/check-sync.mjs --mark <published version>, after node app/build.mjs"); process.exit(2); }
  fs.writeFileSync(p("private/stand-published.json"), JSON.stringify({ ...build, version: ver, publishedAt: new Date().toISOString() }, null, 1));
  console.log(`Recorded: Stand version ${ver} carries ${build.songs.length} songs, up to #${build.songs[build.songs.length - 1]}.`);
  process.exit(0);
}

const pub = readJson("private/stand-published.json");
const local = readJson("private/songs.local.json") || {};
let behind = false;
console.log(`Book: ${book.length} songs, up to #${book[book.length - 1]}.`);
if (!pub) {
  console.log("Published Stand: unknown (no private/stand-published.json yet). Rebuild, publish, then run with --mark <version>.");
  behind = true;
} else {
  const missing = book.filter(n => !pub.songs.includes(n));
  const melMissing = Object.keys(local).map(Number).filter(n => !(pub.privateMelodies || []).includes(n));
  console.log(`Published Stand: version ${pub.version}, ${pub.songs.length} songs, up to #${pub.songs[pub.songs.length - 1]} (published ${pub.publishedAt}).`);
  if (missing.length) { behind = true; console.log("Missing from the Stand: " + missing.map(n => `#${n} ${titles[n]}`).join("; ")); }
  if (melMissing.length) { behind = true; console.log("Private melodies not yet in the Stand: #" + melMissing.join(", #")); }
  // A song can also change without a new number: compare when the book and the private melodies last changed with the publish time.
  let bookChanged = null;
  try { bookChanged = execSync("git log -1 --format=%cI -- index.html", { cwd: root }).toString().trim() || null; } catch (e) {}
  try { if (execSync("git status --porcelain -- index.html", { cwd: root }).toString().trim()) bookChanged = new Date().toISOString(); } catch (e) {}
  const melChanged = fs.existsSync(p("private/songs.local.json")) ? fs.statSync(p("private/songs.local.json")).mtime.toISOString() : null;
  const t0 = Date.parse(pub.builtAt || pub.publishedAt);
  if (bookChanged && Date.parse(bookChanged) > t0) { behind = true; console.log("The book (index.html) changed after this build: " + bookChanged); }
  if (melChanged && Date.parse(melChanged) > t0) { behind = true; console.log("The private melodies changed after this build: " + melChanged); }
}
const orphans = Object.keys(local).filter(n => !book.includes(+n));
if (orphans.length) console.log("Private melodies for songs not in the book: #" + orphans.join(", #") + " (add the song to index.html first).");
console.log(behind ? "→ Rebuild and republish the Stand (see CLAUDE.md, 'Keeping the Stand in sync')." : "→ Up to date.");
process.exit(behind ? 1 : 0);
