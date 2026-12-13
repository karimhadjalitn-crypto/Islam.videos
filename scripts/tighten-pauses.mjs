// Kuerzt lange Sprechpausen auf maxPause Sekunden und verschiebt die Wortzeiten entsprechend.
// Aufruf: node scripts/tighten-pauses.mjs <in.mp3> <in.words.json> <out.mp3> <out.words.json> [maxPause=0.45]
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const [inMp3, inWords, outMp3, outWords, maxArg] = process.argv.slice(2);
const MAX = Number(maxArg ?? 0.45);
const err = execFileSync("bash", ["-c", `ffmpeg -hide_banner -nostats -i "${inMp3}" -af silencedetect=noise=-42dB:d=0.35 -f null - 2>&1`], { encoding: "utf8" });
const starts = [...err.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
const ends = [...err.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
const words = JSON.parse(readFileSync(inWords, "utf8"));

// Schnitt = Mitte der Pause, so dass links und rechts je MAX/2 Stille bleibt.
const cuts = [];
starts.forEach((s, i) => {
  const e = ends[i];
  if (e === undefined || e - s <= MAX) return;
  const a = s + MAX / 2, b = e - MAX / 2;
  // Die Wort-Endzeiten der Sprachausgabe schliessen oft die folgende Stille ein; entscheidend ist, dass kein Wort in der Pause beginnt.
  if (words.some((w) => w.start > a && w.start < b)) return;
  cuts.push([a, b]);
});
const keep = [];
let t = 0;
for (const [a, b] of cuts) { keep.push([t, a]); t = b; }
keep.push([t, null]);
const filter = keep.map(([a, b], i) => `[0:a]atrim=start=${a}${b !== null ? `:end=${b}` : ""},asetpts=PTS-STARTPTS[k${i}]`).join(";") + ";" + keep.map((_, i) => `[k${i}]`).join("") + `concat=n=${keep.length}:v=0:a=1[o]`;
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", inMp3, "-filter_complex", filter, "-map", "[o]", "-c:a", "libmp3lame", "-q:a", "2", outMp3]);
const shift = (x) => x - cuts.filter(([, b]) => b <= x + 1e-6).reduce((s, [a, b]) => s + (b - a), 0) - cuts.filter(([a, b]) => a < x && x < b).reduce((s, [a]) => s + (x - a), 0);
writeFileSync(outWords, JSON.stringify(words.map((w) => ({ text: w.text, start: +shift(w.start).toFixed(3), end: +shift(w.end).toFixed(3) }))));
console.log(`${cuts.length} Pausen gekuerzt, ${cuts.reduce((s, [a, b]) => s + b - a, 0).toFixed(2)} s gespart`);
