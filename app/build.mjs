// Builds the private Bronson Book practice app (dist/practice.html).
// - Takes the Backing Guitar player (../index.html) as-is, with small patches so it can live inside the app.
// - Compiles the curriculum from docs/curriculum/04-skill-tree.md and data/plan.json
//   (the plan, day-by-day weeks 1-4 and plain-language notes, compiled from files 6, 11 and 13).
// - Wraps both in the app shell (src/shell.html, src/app.css, src/tools.js, src/app.js).
// Run: node app/build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n"); // git on Windows may check files out with CRLF

// ---------- player ----------
const page = read("index.html");
const styleMatch = page.match(/<style>\n\/\* Layout: one working column[\s\S]*?<\/style>/);
const markupMatch = page.match(/<div class="wrap">([\s\S]*?)<\/div>\s*<script>/);
const scriptMatch = page.match(/<script>([\s\S]*?)<\/script>\s*(?:<\/body><\/html>\s*)?$/);
if (!styleMatch || !markupMatch || !scriptMatch) throw new Error("Couldn't find the player's style, markup or script in index.html");
let pStyle = styleMatch[0];
let pMarkup = markupMatch[1];
let pScript = scriptMatch[1];

function patch(src, from, to, label) {
  if (!src.includes(from)) throw new Error("Patch target not found: " + label);
  return src.replace(from, to);
}
// The app has its own header and footer; keep the player's panels and the circle of fifths.
pMarkup = patch(pMarkup, /<header>[\s\S]*?<\/header>/.exec(pMarkup)[0], "", "player header");
// Song panel: room for the learner's level chips and the log button.
pMarkup = patch(pMarkup, `<p class="note" id="note" hidden></p>`,
  `<p class="note" id="note" hidden></p>\n    <div class="mystate" id="myState"></div>`, "song panel");
// Play panel: loop a bar range and speed up each time through.
pMarkup = patch(pMarkup, `<div class="form" id="form"></div>`,
  `<div class="trainer" id="pTrainer"></div>\n    <div class="form" id="form"></div>`, "play panel");
// Scope the player's layout rules so they don't fight the app's own.
pStyle = pStyle.replace(/^\.wrap\{/m, ".player{").replace(/^footer\{/m, ".player footer{");

// Sheet images open in the app's viewer instead of a new tab.
pScript = patch(pScript, `<a class="paper" href="\${esc(x.src)}" target="_blank" rel="noopener" title="Open full size">`,
  `<a class="paper" href="\${esc(x.src)}" data-zoom="\${esc(x.src)}" title="Open full size">`, "sheet links");
// The artifact can't stream audio or embed video from other sites, so recordings are clearly marked links.
pScript = patch(pScript,
  "b.audio.forEach((a,i)=>{h+=`<div class=\"rec\">${multi||a.label?`<span class=\"lab\">${esc(a.label||\"Recording \"+(i+1))}</span>`:\"\"}<audio controls preload=\"none\" src=\"${esc(a.src)}\"></audio><div class=\"row\" role=\"group\" aria-label=\"Playback speed\">${[0.5,0.75,1].map(r=>`<button type=\"button\" data-r=\"${r}\"${r===1?' class=\"sel\"':\"\"}>${r}×</button>`).join(\"\")}${ext(a.src,\"Open audio file\")}</div></div>`});",
  "b.audio.forEach((a,i)=>{h+=`<div class=\"rec out\">${multi||a.label?`<span class=\"lab\">${esc(a.label||\"Recording \"+(i+1))}</span>`:\"\"}${ext(a.src,\"Listen on \"+hostOf(a.src))}</div>`});",
  "audio players");
pScript = patch(pScript, /if\(b\.youtube\)h\+=`<div class="rec"><div class="yt">[\s\S]*?<\/p><\/div>`;/.exec(pScript)[0],
  "if(b.youtube)h+=`<div class=\"rec out\"><span class=\"lab\">Video</span>${ext(b.youtube.url||(\"https://youtu.be/\"+b.youtube.id),\"Watch on YouTube\")}</div>`;",
  "youtube embed");
pScript = patch(pScript, "function renderSongbook(n){",
  "function hostOf(u){try{return new URL(u).hostname.replace(/^www\\./,\"\")}catch(e){return \"the source site\"}}\nfunction renderSongbook(n){", "hostOf helper");
// Let the app follow song changes and keep the address on the app's own view.
pScript = patch(pScript, "const _loadSong=loadSong;loadSong=function(n){_loadSong(n);markHash()};",
  "const _loadSong=loadSong;loadSong=function(n){_loadSong(n);if(window.BBapp)BBapp.onSong(n)};", "loadSong hook");
pScript = patch(pScript, `window.addEventListener("hashchange",()=>{const n=hashTune();if(n!==null&&n!==curN)loadSong(n)});`,
  `window.addEventListener("hashchange",()=>{const n=hashTune();if(n!==null&&n!==curN)loadSong(n)});window.markHash=markHash;`, "expose markHash");
// Loop a bar range, and tell the app each time a loop starts again (for the speed trainer).
// Bar-range loop: nothing past the range end gets scheduled; when the end comes inside the lookahead
// window, the clock is re-anchored so the range start follows on the same beat.
pScript = patch(pScript, `  const now=ctx.currentTime,ahead=now+0.15,s=curE8,M=seq.M;`,
  `  const now=ctx.currentTime,ahead=now+0.15,s=curE8,M=seq.M;
  const R=window.BBrange,rOn=!!(R&&R.end!=null&&$("loop").checked&&R.end<=seq.len&&R.start<R.end);`, "range const");
pScript = patch(pScript, `while(ei<seq.ev.length&&timeOf(seq.ev[ei].t)<ahead){`, `while(ei<seq.ev.length&&timeOf(seq.ev[ei].t)<ahead&&!(rOn&&seq.ev[ei].t>=R.end-1e-9)){`, "range ev");
pScript = patch(pScript, `while(mi<seq.mel.length&&timeOf(seq.mel[mi].t)<ahead){`, `while(mi<seq.mel.length&&timeOf(seq.mel[mi].t)<ahead&&!(rOn&&seq.mel[mi].t>=R.end-1e-9)){`, "range mel");
pScript = patch(pScript, `while(clickT<seq.len&&timeOf(clickT)<ahead){`, `while(clickT<seq.len&&timeOf(clickT)<ahead&&!(rOn&&clickT>=R.end-1e-9)){`, "range click");
pScript = patch(pScript, `  while(vq.length&&vq[0].w<=now)vq.shift().f();`,
  `  if(rOn&&timeOf(R.end)<ahead){anchorTime=timeOf(R.end);anchorT=R.start;ei=seq.ev.findIndex(e=>e.t>=R.start-1e-9);if(ei<0)ei=seq.ev.length;
    mi=seq.mel.findIndex(n=>n.t>=R.start-1e-9);if(mi<0)mi=seq.mel.length;clickT=R.start;countEnd=R.start;if(window.BBapp)setTimeout(()=>BBapp.onLoop(),0)}
  while(vq.length&&vq[0].w<=now)vq.shift().f();`, "bar-range loop");
// Space bar starts and stops the player only on the Songbook tab.
pScript = patch(pScript, `document.addEventListener("keydown",e=>{if(e.code==="Space"&&!only&&`,
  `document.addEventListener("keydown",e=>{if(e.code==="Space"&&!only&&!document.getElementById("v-play").hidden&&`, "space key");
pScript = patch(pScript, `if($("loop").checked){anchorTime=timeOf(seq.len);`,
  `if($("loop").checked){if(window.BBapp)setTimeout(()=>BBapp.onLoop(),0);anchorTime=timeOf(seq.len);`, "loop hook");
pScript = patch(pScript, `mode="play";$("play").textContent="Stop";`,
  `mode="play";$("play").textContent="Stop";if(window.BBapp)BBapp.onPlay();`, "play hook");
// Silent switch: the app runs inside claude.ai's frame, where asking for the "playback" audio session
// alone doesn't lift the iPhone's silent-mode mute. So on iPhone and iPad it always also plays a silent
// looping clip (the unmute.js approach), which moves the page into the media category that ignores
// the switch. The clip keeps running while the app is open (a chord preview no longer stops it, which
// would mute a running metronome) and pauses when the app is hidden; the next tap restarts it.
pScript = patch(pScript, `  try{if(navigator.audioSession){navigator.audioSession.type="playback";return}}catch(e){}
  if(!IOS)return;`,
  `  try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
  if(!IOS)return;`, "silent switch: keep the clip");
pScript = patch(pScript, `    keep=new Audio(URL.createObjectURL(new Blob([v.buffer],{type:"audio/wav"})));keep.loop=true}`,
  `    let b="";new Uint8Array(v.buffer).forEach(x=>b+=String.fromCharCode(x));const data="data:audio/wav;base64,"+btoa(b);
    keep=document.createElement("audio");keep.setAttribute("playsinline","");keep.setAttribute("x-webkit-airplay","deny");
    keep.preload="auto";keep.loop=true;keep.src=URL.createObjectURL(new Blob([v.buffer],{type:"audio/wav"}));
    keep.addEventListener("error",()=>{if(keep.src!==data){keep.src=data;keep.play().catch(()=>{})}});
    document.addEventListener("visibilitychange",()=>{if(document.hidden)keep.pause()})}`, "silent switch: robust clip");
pScript = patch(pScript, `if(keep)setTimeout(()=>{if(!mode)keep.pause()},1500);`, ``, "silent switch: no early pause");

// ---------- curriculum ----------
// The plan was written for the public Backing Guitar page; inside the app it's "the player".
const say = s => s.replace(/\b(the |The )?page('s)? (click|metronome)\b/g, (m, a, b, c) => (a || "") + c).replace(/\bon the page\b/g, "in the player").replace(/Backing Guitar page/g, "player").replace(/\b(the|The) page's\b/g, "$1 player's")
  .replace(/\b(the|The) page\b/g, "$1 player").replace(/\bpage (click|metronome)\b/g, "$1").replace(/\bpage\b(?! \d)/g, "player");
const sayAll = v => typeof v === "string" ? say(v) : Array.isArray(v) ? v.map(sayAll) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sayAll(x)])) : v;
const plan = sayAll(JSON.parse(read("app/data/plan.json")));
const skillMd = read("docs/curriculum/04-skill-tree.md");

function codes(s) {
  const out = [];
  String(s || "").replace(/\b([RLEF])(\d{1,2})(?:\s*[–-]\s*\1?(\d{1,2}))?\b/g, (m, t, a, b) => {
    const from = +a, to = b ? +b : from;
    for (let i = from; i <= to; i++) out.push(t + i);
    return m;
  });
  return [...new Set(out)];
}
const TRACK = { R: "Rhythm", L: "Lead", E: "Ear", F: "Fingerstyle" };
const skills = [];
for (const line of skillMd.split(/\r?\n/)) {
  const m = /^\|\s*([RLEF]\d{1,2})\s*\|(.*)\|\s*$/.exec(line);
  if (!m) continue;
  const cells = m[2].split(/\s\|\s/).map(c => c.trim());
  if (cells.length !== 7) throw new Error("Unexpected skill row for " + m[1] + ": " + cells.length + " cells");
  const [name, pre, intro, by, reinf, mastery, transfer] = cells;
  const tunes = s => [...new Set((s.match(/#(\d+)/g) || []).map(x => +x.slice(1)))];
  skills.push({ id: m[1], track: m[1][0], name, pre: codes(pre).filter(c => c !== m[1]), intro: say(intro), mastery: say(mastery), transfer,
    tunes: [...new Set([...tunes(by), ...tunes(reinf)])], by });
}
if (skills.length !== 51) throw new Error("Expected 51 skills, found " + skills.length);

// ---------- books ----------
// Page references only: the books themselves are never in git. Their Drive links live in private/books.local.json.
const books = JSON.parse(read("app/data/books.json"));
const local = fs.existsSync(path.join(root, "private/books.local.json")) ? JSON.parse(read("private/books.local.json")) : {};
const BOOKREF = /\((Hatfield) pp?\. (\d+)(?:\s*[–-]\s*(\d+))?/g;
function checkPages(where, t) {
  for (const m of String(t || "").matchAll(BOOKREF)) {
    const b = books[m[1].toLowerCase()], a = +m[2], z = +(m[3] || m[2]);
    if (!b || a < 1 || z > b.pages || z < a) throw new Error("Bad book reference in " + where + ": " + m[0]);
  }
}
for (const [id, b] of Object.entries(books)) {
  for (const [pg] of b.contents) if (pg < 1 || pg > b.pages) throw new Error(id + " contents page out of range: " + pg);
  for (const [sk, pgs] of Object.entries(b.skills)) { if (!skills.some(x => x.id === sk)) throw new Error("Unknown skill in book map: " + sk); pgs.forEach(pg => { if (pg < 1 || pg > b.pages) throw new Error("Page out of range: " + pg) }) }
}
skills.forEach(k => checkPages("skill " + k.id, k.intro + " " + k.mastery));

// Short names a check might use for a tune (the plan writes "Big John at 80" as often as "#19 at 80").
const SBdata = JSON.parse(/const SB=(\{[\s\S]*?\});\n/.exec(pScript)[1]);
const titles = Object.fromEntries(SBdata.songs.map(s => [s.n, s.title]));
const aliases = [];
for (const [n, t] of Object.entries(titles)) {
  const base = t.replace(/^The\s+/i, "").split(/\s*[\/(]/)[0].trim();
  const words = base.split(/\s+/);
  const short = words.slice(0, Math.min(2, words.length)).join(" ");
  if (short.length >= 5 && +n !== 10) aliases.push([short.toLowerCase(), +n]); // #10 duplicates #2
}
aliases.push(["wabash", 101], ["circle be unbroken", 102], ["bury me", 103], ["banks of the ohio", 104], ["wayfaring", 105], ["washerwoman", 3], ["montréal", 14], ["sherbrooke", 14], ["cape breton", 30], ["redwing", 4], ["spey", 49],
  ["tarbolton", 41], ["frost", 23], ["cuckoo", 54], ["fisher", 43], ["parting glass", 52], ["danny boy", 57],
  ["temperance", 55], ["spootiskerry", 46], ["swallowtail", 6], ["rakes", 32], ["tennessee", 5], ["growling", 40]);

const MEL = /melody|from memory|\bA part\b|\bB part\b|picking|D-U-D|shift|ornament|variation|version|figure|pinch|triplet|arpeggio|crossing|by ear|hornpipe|break/i;
const RHY = /backing|rhythm|boom|bass|strum|changes|chuck|alternating|walk-up|fills|comp|accompan|singer|loop|verse at|form|road map|waltz|F changes|dropped D|walk into|G run/i;
function roleOf(t) {
  const m = MEL.test(t), r = RHY.test(t);
  if (/rhythm .* and melody|melody .* and backing|backing .* melody/i.test(t)) return "B";
  if (m && !r) return "M";
  if (r && !m) return "R";
  if (/from memory/i.test(t)) return "M";
  return r ? "R" : m ? "M" : "B";
}
function tunesIn(t, fallback) {
  const ids = new Set((t.match(/#(\d+)/g) || []).map(x => +x.slice(1)));
  const low = t.toLowerCase();
  for (const [a, n] of aliases) if (low.includes(a)) ids.add(n);
  if (!ids.size && fallback && fallback.length === 1 && !/changes\/min|pulse|re-entry|mode identification|phrases/i.test(t)) ids.add(fallback[0]);
  return [...ids];
}
function metricOf(t) {
  if (/capo quiz/i.test(t)) return { kind: "quiz", quiz: "capo", target: 3, unit: "correct" };
  const count = /≥\s*(\d+)\s*(?:clean\s*)?(?:changes)?\/?min/i.exec(t) || /≥\s*(\d+)\/min/i.exec(t);
  if (count) return { kind: "count", target: +count[1], unit: "changes/min" };
  const tempo = /\bat (\d{2,3})\b/.exec(t);
  if (tempo) return { kind: "tempo", target: +tempo[1], unit: "bpm" };
  return { kind: "pass" };
}
const ASSESS = /Monthly check #\d+ completed|Quarterly assessment|Monthly check #\d+\.?$|^Monthly check/i;
const units = [], unitIndex = {};
const lessons = plan.weeks.map(w => {
  const um = /Phase (\d[A-C]): (.*?) \(weeks/.exec(w.phase);
  const uid = um[1];
  if (!(uid in unitIndex)) { unitIndex[uid] = units.length; units.push({ id: uid, title: um[2], quarter: w.quarter.replace(/ \(weeks.*$/, ""), lessons: [] }); }
  units[unitIndex[uid]].lessons.push(w.n);
  const focus = codes(w.focus);
  const parts = w.mastery.split(/;\s+|(?<=\.)\s+(?=[A-Z#])/).map(s => s.trim().replace(/\.$/, "")).filter(Boolean);
  const assess = /Quarterly assessment/.test(w.title + w.mastery) ? "quarterly" : /Monthly check/.test(w.title + w.mastery) ? "unit" : null;
  const checkpoint = /None new/i.test(w.primary);
  // The lesson's repertoire line says which role each tune is played in: "#30 My Cape Breton Home (R)".
  const tuneRole = {};
  for (const m of (w.primary + " " + w.supporting).matchAll(/#(\d+)[^#(]*\(([^)]*)\)/g)) {
    const r = /\bR\b/.test(m[2]), mm = /\bM\b/.test(m[2]);
    if (r !== mm) tuneRole[+m[1]] = r ? "R" : "M";
  }
  const checks = [];
  parts.forEach(text => {
    if (ASSESS.test(text) || /^Quarterly/.test(text) || /80% of Q\d core|Final assessment/.test(text)) return;
    const pulse = /^60 s at \d+/.test(text), count = /\/min/.test(text);
    let role = pulse || count ? "R" : roleOf(text);
    const tn = pulse || count ? [] : tunesIn(text, w.primaryIds);
    if (role === "B" && tn.length === 1 && tuneRole[tn[0]] && !/rhythm .* melody|melody .* rhythm/i.test(text)) role = tuneRole[tn[0]];
    let sk = focus.filter(c => role === "B" || (role === "R" ? /^[RE]/.test(c) : /^[LEF]/.test(c)));
    if (pulse) sk = ["R1"];
    else if (count) sk = ["R3", ...focus.filter(c => c === "R10")];
    if (/capo quiz/i.test(text)) sk = ["R10"];
    // The skills added from the Hatfield manual only count checks that actually train them.
    const NEWSK = { R20: /kick off|kick-off|\bend\b|ending/i, R21: /rolling/i };
    sk = sk.filter(c => !NEWSK[c] || NEWSK[c].test(text));
    for (const [c, re] of Object.entries(NEWSK)) if (re.test(text) && focus.includes(c) && !sk.includes(c)) sk.push(c);
    if (role === "M" && !sk.some(c => c[0] === "L")) sk.push("L5");
    if (!sk.length) sk = focus.slice(0, 2);
    checks.push({ id: "w" + w.n + "c" + (checks.length + 1), text, role, tunes: tn, skills: sk, metric: metricOf(text) });
  });
  const note = plan.notes.weeks[String(w.n)] || {};
  [w.dp, w.application, w.adaptation, w.mastery, w.review, ...Object.values(w.dayText || {})].forEach(t => checkPages("week " + w.n, t));
  (w.refs || []).forEach(r => { const b = books[r.book]; if (!b || r.page < 1 || r.page > b.pages) throw new Error("Bad ref in week " + w.n + ": " + JSON.stringify(r)); });
  return { n: w.n, unit: uid, title: w.title.replace(/\s*\((Monthly check|Quarterly assessment)[^)]*\)/, ""), objective: w.objective,
    primary: w.primary, supporting: w.supporting, focus, dp: w.dp, review: w.review, application: w.application,
    adaptation: w.adaptation, primaryIds: w.primaryIds, supportIds: w.supportIds, checks, assess, checkpoint,
    holds: note.holds || "", why: note.why || "", builds: note.builds || "",
    refs: w.refs || [], think: w.think || null, dayText: w.dayText || null, listen: !!w.listen };
});
// ---------- plain-language directions ----------
// data/plain.json holds the wording the app shows; the docs keep the curriculum's own shorthand.
// Every book reference must survive the rewrite (new ones may be added), or the book buttons would point somewhere else.
const plain = JSON.parse(read("app/data/plain.json"));
const refKey = t => [...String(t || "").matchAll(/\(Hatfield pp?\. (\d+)(?:\s*[–-]\s*(\d+))?/g)].map(m => m[1] + "-" + (m[2] || m[1])).sort().join(",");
// "#28, #36 L1 (R)." → "#28 I'll Tell Me Ma, #36 Country Bluegrass Jam in G (level 1, chords)"
const plainReview = r => r.replace(/\.\s*$/, "")
  .replace(/#(\d+)\/#(\d+)/g, (m, a, c) => "#" + a + " or #" + c)
  .replace(/#(\d+)( L(\d))?( \((R|M)\))?/g, (m, n, l, lv, x, rm) => { const t = plan.tunes[n]; const bits = [lv ? "level " + lv : "", rm === "R" ? "chords" : rm === "M" ? "melody" : ""].filter(Boolean);
    return "#" + n + (t ? " " + t.t : "") + (bits.length ? " (" + bits.join(", ") + ")" : ""); })
  .replace(/^All Q1 repertoire, cold/, "Everything from lessons 1–12, with no warm-up").replace(/^All Q1 core, cold/, "Your main tunes from lessons 1–12, with no warm-up")
  .replace(/^All Q2 to date, cold/, "Everything from lesson 13 on, with no warm-up").replace(/^All core through week 25, cold/, "Your main tunes from lessons 1–25, with no warm-up")
  .replace(/^Consolidation of Q3 so far/, "Everything from lesson 27 on").replace(/^All core, cold, without first rehearsing/, "All your main tunes, with no warm-up and no practice run first")
  .replace(/^All core, cold/, "All your main tunes, with no warm-up").replace(/^All core/, "All your main tunes")
  .replace(/^Diagnostic battery \(file 9\)/, "The starting diagnostic").replace(/ rhythm$/, " (chords)").replace(/ break$/, " (your own version)");
const tagRedwing = t => /#4\b/.test(t) ? t : t.replace(/\bRedwing\b/, "#4 Redwing");
const swap = (where, from, to) => { if (to == null) return from; if (refKey(from).split(",").some(r => r && !refKey(to).split(",").includes(r))) throw new Error("plain.json changes the book pages in " + where + ": " + refKey(from) + " → " + refKey(to)); return tagRedwing(to); };
for (const [w, days] of Object.entries(plain.daily)) for (const [d, arr] of Object.entries(days)) {
  const orig = plan.daily[w] && plan.daily[w].days[d];
  if (!orig || orig.length !== arr.length) throw new Error("plain.json daily " + w + " " + d + " doesn't match the plan (" + (orig ? orig.length : 0) + " lines vs " + arr.length + ")");
  plan.daily[w].days[d] = arr.map((t, i) => swap("week " + w + " " + d, orig[i], t));
}
lessons.forEach(l => {
  const k = String(l.n);
  if (plain.dp[k] != null && l.dp) l.dp = swap("lesson " + k + " practice", l.dp, plain.dp[k]);
  if (plain.app[k] != null) l.application = swap("lesson " + k + " application", l.application, plain.app[k]);
  if (plain.dayText[k]) for (const [d, t] of Object.entries(plain.dayText[k])) l.dayText[d] = swap("lesson " + k + " day " + d, l.dayText[d], t);
  l.checks.forEach(c => { if (plain.checks[c.id]) c.say = plain.checks[c.id]; });
  if (l.review) l.review = plainReview(l.review);
});
const unsaid = lessons.flatMap(l => l.checks.filter(c => !c.say).map(c => c.id));
if (unsaid.length) console.warn("No plain wording for checks: " + unsaid.join(", "));

const tunes = Object.fromEntries(Object.entries(plan.tunes).map(([n, t]) => [n, { t: t.t, ty: t.ty, cls: t.cls }]));
Object.values(plan.daily).forEach(d => Object.values(d.days).flat().forEach(t => checkPages("daily plan", t)));
// Songbook stamp: which of the book's songs this build carries. The Stand shows it, and app/check-sync.mjs compares it with the book.
const songNums = SBdata.songs.map(s => s.n).sort((a, b) => a - b);
const songbook = { count: songNums.length, last: songNums[songNums.length - 1] };
const CUR = { skills, units, lessons, daily: plan.daily, dayNotes: plan.notes.days, special: plan.notes.special, glossary: plan.notes.glossary, tunes, TRACK, books, songbook };

// ---------- assemble ----------
const shell = fs.readFileSync(path.join(here, "src/shell.html"), "utf8");
const css = fs.readFileSync(path.join(here, "src/app.css"), "utf8");
const tools = fs.readFileSync(path.join(here, "src/tools.js"), "utf8");
const bandmate = fs.readFileSync(path.join(here, "src/bandmate.js"), "utf8");
const app = fs.readFileSync(path.join(here, "src/app.js"), "utf8");
// Chord change trainer: the module, its styles, the chord library (vendor/, from chords-db, MIT) and each book tune's chords.
const changesJs = fs.readFileSync(path.join(here, "src/changes.js"), "utf8");
const changesCss = fs.readFileSync(path.join(here, "src/changes.css"), "utf8");
const chordLib = JSON.parse(read("vendor/chords-guitar.min.json"));
const songsMatch = /^const SONGS=(\[.*\]);\s*$/m.exec(page);
if (!songsMatch) throw new Error("Couldn't find SONGS in index.html");
// A tune's chords in the order they first appear (the shapes you finger, as the player shows them).
const bookChords = JSON.parse(songsMatch[1]).map(s => {
  const seen = []; for (const k of Object.keys(s.parts || {})) for (const t of String(s.parts[k]).split(/[|\s]+/)) if (t && !seen.includes(t)) seen.push(t);
  const sb = SBdata.songs.find(b => b.n === s.n);
  return { n: s.n, t: (sb && sb.title) || s.title || "Tune " + s.n, chords: seen };
}).filter(s => s.chords.length >= 2).sort((a, b) => a.n - b.n);
const chordsData = JSON.stringify({ db: chordLib, book: bookChords }).replace(/</g, "\\u003c");
function assemble(cur, script = pScript) {
const json = JSON.stringify(cur).replace(/</g, "\\u003c");
const out = shell
  .replace("/*PLAYER_STYLE*/", () => pStyle.replace(/^<style>\n?|<\/style>$/g, ""))
  .replace("/*APP_STYLE*/", () => css)
  .replace("<!--PLAYER_MARKUP-->", () => pMarkup)
  .replace("/*CURRICULUM*/", () => json)
  .replace("/*PLAYER_SCRIPT*/", () => script)
  .replace("/*TOOLS_SCRIPT*/", () => tools)
  .replace("/*BANDMATE_SCRIPT*/", () => bandmate)
  .replace("/*CHANGES_STYLE*/", () => changesCss)
  .replace("/*CHORDS_DATA*/", () => chordsData)
  .replace("/*CHANGES_SCRIPT*/", () => changesJs)
  .replace("/*APP_SCRIPT*/", () => app);
for (const k of ["PLAYER_STYLE", "APP_STYLE", "PLAYER_MARKUP", "CURRICULUM", "PLAYER_SCRIPT", "TOOLS_SCRIPT", "BANDMATE_SCRIPT", "APP_SCRIPT", "CHANGES_STYLE", "CHORDS_DATA", "CHANGES_SCRIPT"])
  if (out.includes(k)) throw new Error("Placeholder left in shell: " + k);
return out;
}
const out = assemble(CUR);
fs.mkdirSync(path.join(here, "dist"), { recursive: true });
fs.writeFileSync(path.join(here, "dist/practice.html"), out);
// The public chord change trainer page (repo root, served by GitHub Pages next to index.html). Public data only.
const cpage = fs.readFileSync(path.join(here, "src/changes-page.html"), "utf8")
  .replace("/*SONGBOOK_STYLE*/", () => pStyle.replace(/^<style>\n?|<\/style>$/g, ""))
  .replace("/*CHANGES_STYLE*/", () => changesCss)
  .replace("/*CHORDS_DATA*/", () => chordsData)
  .replace("/*CHANGES_SCRIPT*/", () => changesJs);
for (const k of ["SONGBOOK_STYLE", "CHANGES_STYLE", "CHORDS_DATA", "CHANGES_SCRIPT"]) if (cpage.includes("/*" + k + "*/")) throw new Error("Placeholder left in changes page: " + k);
fs.writeFileSync(path.join(root, "changes.html"), cpage);
console.log("Wrote changes.html (public chord change trainer, " + bookChords.length + " songbook tunes).");
// The version to publish adds the private Drive links (the fallback when the PDF can't load). It stays in private/, out of git.
if (Object.keys(local).length) {
  const withLinks = JSON.parse(JSON.stringify(books));
  for (const [id, v] of Object.entries(local)) if (withLinks[id]) Object.assign(withLinks[id], v);
  // Melodies of copyrighted songs (private/songs.local.json) are merged in here only, never into git or the public page.
  let privScript = pScript;
  if (fs.existsSync(path.join(root, "private/songs.local.json"))) {
    const extra = JSON.stringify(JSON.parse(read("private/songs.local.json"))).replace(/</g, "\\u003c");
    privScript = patch(pScript, "\nconst SHAPES=", `\n{const X=${extra};for(const[n,v]of Object.entries(X)){if(v.mel)MEL[n]=v.mel;const b=SB.songs.find(s=>s.n===+n);if(b&&v.melody)b.melody=v.melody}}\nconst SHAPES=`, "private songs");
    console.log("Merged " + Object.keys(JSON.parse(read("private/songs.local.json"))).length + " private melody(ies) into private/practice.html.");
    const orphans = Object.keys(JSON.parse(read("private/songs.local.json"))).filter(n => !songNums.includes(+n));
    if (orphans.length) console.warn("WARNING: private melodies for songs not in the book (add the song to index.html first): #" + orphans.join(", #"));
  }
  fs.writeFileSync(path.join(root, "private/practice.html"), assemble(Object.assign({}, CUR, { books: withLinks }), privScript));
  console.log("Wrote private/practice.html (with private book links) for publishing.");
  // Record what this private build contains, for app/check-sync.mjs (stays in private/, out of git).
  const privMel = fs.existsSync(path.join(root, "private/songs.local.json")) ? Object.keys(JSON.parse(read("private/songs.local.json"))).map(Number) : [];
  fs.writeFileSync(path.join(root, "private/stand-build.json"), JSON.stringify({ songs: songNums, privateMelodies: privMel, builtAt: new Date().toISOString() }, null, 1));
}
const nChecks = lessons.reduce((a, l) => a + l.checks.length, 0);
console.log(`Songbook: ${songbook.count} songs, up to #${songbook.last}.`);
console.log(`Built dist/practice.html: ${(out.length / 1024).toFixed(0)} KB · ${skills.length} skills · ${units.length} units · ${lessons.length} lessons · ${nChecks} checks`);
if (process.argv.includes("--dump")) fs.writeFileSync(path.join(here, "dist/curriculum.json"), JSON.stringify(CUR, null, 1));
