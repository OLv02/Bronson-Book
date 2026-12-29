// Makes vendor/sounds.js: the recorded guitar and violin notes the player uses.
// Sources (both CC0): Meta Steel Guitar (github.com/facebookincubator/Meta-open-sound, commit a35af6c) and the
// solo violin in VSCO 2 Community Edition (github.com/sgossner/VSCO-2-CE, commit 52ceb82).
// Needs: a folder with guitar/*.ogg and violin/*.wav from those projects, a folder where
// "npm i playwright-core@1 lamejs@1.2.1" was run, and installed Chrome.
// Run: node app/tools/make-sounds.mjs <recordings folder> <npm folder> [output file]
//
// Each clip is a 44.1 kHz mono MP3: a one-millisecond marker click, a short silence, then the note. Browsers
// disagree about how much padding they leave at the start of an MP3, so the player finds the marker and
// counts from there. The marker itself is never played.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const [dl, npm, outArg] = process.argv.slice(2);
if (!dl || !npm) throw new Error("Usage: node app/tools/make-sounds.mjs <recordings folder> <npm folder> [output file]");
const req = createRequire(path.resolve(npm, "x.js"));
const { chromium } = req("playwright-core");
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const out = outArg || path.join(root, "vendor/sounds.js");

const G = [["LowE", "E2", 40], ["LowE", "Gs2", 44], ["A", "A2", 45], ["A", "C3", 48], ["D", "D3", 50], ["D", "F3", 53], ["D", "G3", 55],
  ["G", "As3", 58], ["B", "B3", 59], ["B", "Cs4", 61], ["HighE", "E4", 64], ["HighE", "G4", 67], ["HighE", "As4", 70], ["HighE", "Cs5", 73]];
const V = [["G3", 55], ["A3", 57], ["C4", 60], ["E4", 64], ["G4", 67], ["A4", 69], ["C5", 72], ["E5", 76], ["G5", 79], ["A5", 81], ["C6", 84]];
const jobs = [];
for (const [s, n, m] of G) {
  jobs.push({ set: "bass", m, sec: 2.4, file: `guitar/INSGuitarSteel_String${s}_Vel02_${n}_01.ogg` });
  jobs.push({ set: "strum", m, sec: 1.6, file: `guitar/INSGuitarSteel_String${s}_Vel01_${n}_01.ogg` });
}
for (const [n, m] of V) {
  jobs.push({ set: "bow", m, sec: 2.9, file: `violin/LLVln_ArcoVib_${n}_f.wav` });
}

const br = await chromium.launch({ channel: "chrome", headless: true });
const sets = {};
try {
  const p = await br.newPage();
  await p.addScriptTag({ path: path.resolve(npm, "node_modules/lamejs/lame.min.js") });
  for (const j of jobs) {
    const b64 = fs.readFileSync(path.join(dl, j.file)).toString("base64");
    const r = await p.evaluate(async ({ b64, j }) => {
      const SR = 44100, GAP = 2000, MARK = 1500;
      const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      const buf = await new OfflineAudioContext(1, SR, SR).decodeAudioData(u.buffer);
      const d = new Float32Array(buf.length);
      for (let c = 0; c < buf.numberOfChannels; c++) buf.getChannelData(c).forEach((x, i) => { d[i] += x / buf.numberOfChannels });
      const rms = (a, i, n) => { let s = 0; for (let k = i; k < i + n; k++) s += (a[k] || 0) ** 2; return Math.sqrt(s / n) };
      // pitch by autocorrelation near the expected note, averaged over a few places
      const f0 = 440 * 2 ** ((j.m - 69) / 12);
      const pitchAt = at => { const lo = Math.floor(SR / (f0 * 1.06)) - 1, hi = Math.ceil(SR * 1.06 / f0) + 1, r = []; let b = lo + 1;
        for (let L = lo; L <= hi; L++) { let s = 0, x2 = 0, y2 = 0; for (let i = 0; i < 4096; i++) { const x = d[at + i] || 0, y = d[at + i + L] || 0; s += x * y; x2 += x * x; y2 += y * y } r[L] = s / Math.sqrt(x2 * y2 + 1e-12); if (L > lo && L < hi && r[L] > r[b]) b = L }
        return 1200 * Math.log2(SR / (b + (r[b - 1] - r[b + 1]) / (2 * (r[b - 1] - 2 * r[b] + r[b + 1]))) / f0) };
      // where the note starts: the first 5 ms slice above a tenth of the loudest one
      const H = 220, env = []; for (let i = 0; i + H < d.length; i += H) env.push(rms(d, i, H));
      const pk = Math.max(...env.slice(0, 200)), on = Math.max(0, env.findIndex(x => x >= pk * 0.1) * H - H);
      const spots = j.set === "bow" ? [0.3, 0.45, 0.6, 0.75, 0.9, 1.05, 1.2, 1.35] : [0.15, 0.3, 0.5];
      const cents = spots.map(t => pitchAt(on + Math.round(t * SR))).sort((a, b) => a - b), mid = cents[cents.length >> 1];
      let n = Math.round(j.sec * SR), a = d.slice(on, on + n + SR), loop = null;
      if (j.set === "bow") {
        // even out about half of the bow's swells, so a tune's notes sit together but still breathe
        const W = 4410, e = []; for (let i = 0; i < a.length; i += W / 2) e.push(rms(a, Math.max(0, i - W / 2), W));
        const mean = e.slice(4, 60).reduce((x, y) => x + y) / 56;
        a = a.map((x, i) => { const q = i / (W / 2), k = Math.floor(q), v = e[k] + ((e[k + 1] ?? e[k]) - e[k]) * (q - k); return x * Math.min(2, (mean / Math.max(v, mean * 0.2)) ** (0.55 * Math.min(1, i / (0.25 * SR)))) });
        // a seamless loop: the end blends into the lead-up to the loop's start, at the spot where the waves line up best
        const s = Math.round(0.9 * SR), xf = Math.round(0.09 * SR); let best = -2, end = 0;
        for (let k = Math.round(2.5 * SR); k < Math.round(2.88 * SR); k += 2) { let c = 0, x2 = 0, y2 = 0; for (let i = 0; i < xf; i += 3) { const x = a[s - xf + i], y = a[k - xf + i]; c += x * y; x2 += x * x; y2 += y * y } c /= Math.sqrt(x2 * y2); if (c > best) { best = c; end = k } }
        const src = a.slice();
        for (let i = 0; i < xf; i++) { const w = i / xf, g = 1 / Math.sqrt(w * w + (1 - w) * (1 - w) + 2 * w * (1 - w) * Math.max(0, best)); a[end - xf + i] = (src[end - xf + i] * (1 - w) + src[s - xf + i] * w) * g }
        for (let i = end; i < a.length; i++) a[i] = a[s + i - end];
        loop = [s, end, +best.toFixed(2)];
      }
      a = a.slice(0, n);
      const lvl = j.set === "bow" ? rms(a, Math.round(0.2 * SR), 2 * SR) : rms(a, 0, Math.round(0.35 * SR));
      let g = 0.12 / lvl, top = 0; for (const x of a) top = Math.max(top, Math.abs(x)); 
      const pre = Math.min(1, 0.95 / (top * g)); g *= pre; // rather store a spiky note quieter than clip it
      const fade = j.set === "bow" ? 200 : Math.round(0.12 * SR), x = new Float32Array(500 + GAP + n + 1200);
      for (let i = 0; i < 44; i++) x[478 + i] = 0.9 * Math.sin(Math.PI * i / 44);
      for (let i = 0; i < n; i++) x[500 + GAP + i] = a[i] * g * Math.min(1, i / 40, (n - i) / fade);
      const pcm = Int16Array.from(x, v => Math.max(-1, Math.min(1, v)) * 32767), enc = new lamejs.Mp3Encoder(1, SR, 96), parts = [];
      for (let i = 0; i < pcm.length; i += 1152) parts.push(...enc.encodeBuffer(pcm.subarray(i, i + 1152)));
      parts.push(...enc.flush());
      const bytes = Uint8Array.from(parts, v => v & 255); let s = ""; bytes.forEach(v => s += String.fromCharCode(v));
      return { b64: btoa(s), cents: mid, loop, n, gain: 1 / pre };
    }, { b64, j });
    if (Math.abs(r.cents) > 25) throw new Error(j.file + " is " + r.cents.toFixed(0) + " cents from the note it's named after");
    // per note: [cents off, level correction, length in samples, loop start, loop end, mp3]
    (sets[j.set] ??= {})[j.m] = [+r.cents.toFixed(1), +r.gain.toFixed(3), r.n, r.loop ? r.loop[0] : 0, r.loop ? r.loop[1] : 0, r.b64];
    console.log(j.set.padEnd(6), j.m, r.cents.toFixed(1).padStart(6) + " cents", "level x" + r.gain.toFixed(2), r.loop ? "loop match " + r.loop[2] : "");
  }
} finally { await br.close() }
fs.writeFileSync(out, "// Recorded guitar and violin notes, made by app/tools/make-sounds.mjs. Public domain (CC0); see vendor/LICENSES.md.\nwindow.BBSOUNDS=" + JSON.stringify(sets) + ";\n");
console.log("Wrote", out, (fs.statSync(out).size / 1e6).toFixed(2), "MB");
