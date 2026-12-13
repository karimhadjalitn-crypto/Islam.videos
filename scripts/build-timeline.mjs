// Baut content/<name>/timeline.json aus Skript, Sprachspur (Wortzeiten) und den Quellen. Nichts davon wird frei getippt.
// Aufruf: node --use-env-proxy scripts/build-timeline.mjs <research.mjs> <voice.words.json> <voice.mp3> <out.json> [hadith-von-bis]
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { toSpoken, alignWords } from "../src/audio/pronounce.mjs";
import { getVerse, getChapter } from "../src/sources/quran.mjs";
import { getHadith } from "../src/sources/hadith.mjs";
import { audioSeconds, config } from "../src/audio/duration.mjs";

const [researchPath, wordsPath, mp3Path, outPath] = process.argv.slice(2);
const { research } = await import(pathToFileURL(resolve(researchPath)).href);
const fps = config.video.fps;
const LEAD = 0.15; // Hook: Text ab Frame 0, Sprache setzt sofort ein (Feedback 2026-12-13)
const TAIL = config.tailSeconds;

const full = research.script.map((s) => s.text).join(" ");
const { groups, spokenText } = toSpoken(full);
const voiceWords = JSON.parse(readFileSync(wordsPath, "utf8"));
if (spokenText.split(/\s+/).length !== voiceWords.length) throw new Error("Wortanzahl der Sprachspur passt nicht zum Skript");
const aligned = alignWords(groups, voiceWords);

let k = 0;
const sentences = research.script.map((s, i) => {
  const n = s.text.split(/\s+/).length;
  const ws = aligned.slice(k, k + n).map((w, j) => ({ text: w.text, start: +(w.start + LEAD).toFixed(3), end: +(w.end + LEAD).toFixed(3), key: s.keys.includes(w.text) }));
  k += n;
  return { id: s.id, religious: s.religious, words: ws, from: i === 0 ? 0 : Math.max(0, ws[0].start - 0.3) };
});
sentences.forEach((s, i) => { s.to = i + 1 < sentences.length ? sentences[i + 1].from : null; });

const voiceSeconds = audioSeconds(mp3Path);
const total = LEAD + voiceSeconds + TAIL;
sentences.at(-1).to = total;
sentences[0].words[0].start = 0; // erstes Wort steht ab Frame 0

const verses = [];
for (let a = 1; a <= 4; a++) { const v = await getVerse(112, a); verses.push({ n: a, arabic: v.arabic, english: v.english, ref: `112:${a}` }); }

const h = await getHadith("bukhari", 5013);
// Ausschnitt ueber den Text ohne Vokalzeichen suchen, aber aus dem Originaltext (mit Zeichen) ausschneiden.
const idx = [];
let bare = "";
[...h.arabic].forEach((ch, i) => { if (!/[\u064B-\u065F\u0670\u0640]/.test(ch)) { bare += ch; idx.push(i); } });
const chars = [...h.arabic];
const a = bare.indexOf("والذي نفسي بيده");
const endKey = "القرآن";
const b = a < 0 ? -1 : bare.indexOf(endKey, a);
if (a < 0 || b < 0) throw new Error("Hadith-Ausschnitt im arabischen Text nicht gefunden");
let endI = idx[b + endKey.length - 1] + 1;
while (endI < chars.length && /[\u064B-\u065F\u0670]/.test(chars[endI])) endI++;
const m = [chars.slice(idx[a], endI).join("")];

const id = (x) => sentences.find((s) => s.id === x);
const at = (sid, text, nth = 0) => {
  const w = id(sid).words.filter((x) => x.text === text)[nth];
  if (!w) throw new Error(`Wort "${text}" nicht in ${sid}`);
  return w.start;
};
// Klangeffekte folgen den Bildereignissen in src/Video.tsx.
function cues() {
  const c = [];
  for (const sid of ["s2", "s3", "s4", "s6", "s8", "s10", "s12"]) c.push({ file: "whoosh", at: Math.max(0, id(sid).from - 0.15) });
  c.push({ file: "click", at: 0.02 });
  c.push({ file: "thud", at: at("s1", "one-third") });
  for (let i = 0; i < 4; i++) c.push({ file: "click", at: at("s2", "four") + i * 0.15 });
  c.push({ file: "click", at: at("s3", "Chapter") + 0.7 });
  for (const t of ["peer,", "assistant,", "rival,", "equal."]) c.push({ file: "click", at: at("s5", t) - 0.05 });
  for (let i = 0; i < 4; i++) c.push({ file: "click", at: at("s7", "several") + i * 0.18 });
  c.push({ file: "click", at: at("s7", "Ibn") });
  for (const t of ["child.", "parent.", "spouse."]) c.push({ file: "click", at: at("s9", t) - 0.05 });
  c.push({ file: "thud", at: at("s11", "equal?") });
  c.push({ file: "click", at: at("s12", "Four") }, { file: "click", at: at("s12", "One") });
  c.push({ file: "thud", at: at("s12", "Nothing") });
  return c.sort((a, b) => a.at - b.at);
}
const tl = {
  slug: research.slug, fps, lead: LEAD, tail: TAIL, voiceSeconds, totalSeconds: +total.toFixed(3),
  durationInFrames: Math.ceil(total * fps),
  handle: config.channel.handle, accent: config.defaultAccent,
  sentences, verses,
  hadith: { arabic: m[0], source: "Sahih al-Bukhari · No. 5013 · Sahih" },
  chapter: await getChapter(112),
  sfx: cues(),
};
writeFileSync(outPath, JSON.stringify(tl, null, 1));
console.log(`Timeline: ${tl.durationInFrames} Frames, ${tl.totalSeconds}s`);
