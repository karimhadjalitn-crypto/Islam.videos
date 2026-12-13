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
// Klangeffekte folgen den Bildereignissen in src/Video.tsx (Regel: jede Animation und jeder Szenenwechsel hat einen Klang).
const F = 1 / 30;
function cues() {
  const c = [];
  const add = (file, t) => c.push({ file, at: Math.max(0, +t.toFixed(3)) });
  const W = (sid, text, nth = 0) => at(sid, text, nth);
  // Szenenwechsel
  for (const sid of ["s2", "s3", "s4", "s6", "s8", "s10", "s12"]) add("whoosh", id(sid).from - 0.1);
  // Hook: Text ab Frame 0, Ring fuellt sich zu einem Drittel
  add("tick", 0.02);
  const third = W("s1", "one-third");
  add("riser", third - 1.3); add("thud", third); add("sparkle", third + 0.3);
  // Frage + Nummern
  for (let i = 0; i < 4; i++) add("pop", W("s2", "four") + i * 4 * F);
  // Titel: Arabisch wischt, Zaehler zaehlt, Klingeln am Ende
  add("swish", id("s3").from + 0.1);
  for (let k = 0; k < 8; k++) add("tick", W("s3", "Chapter") + k * 0.083);
  add("chime", W("s3", "Chapter") + 0.7);
  // Vers-Szenen: Fortschrittsbalken, Arabisch wischt herein, Lichtreflex
  for (const sid of ["s4", "s6", "s8", "s10"]) {
    const vAt = id(sid).words[2].start;
    add("tick", id(sid).from + 0.15); add("swish", vAt); add("chime", vAt + 0.55);
  }
  // Vers 1: vier Kaertchen
  for (const t of ["peer,", "assistant,", "rival,", "equal."]) add("pop", W("s5", t) - 2 * F);
  // Vers 2: Deutungen, Ibn Abbas hervorgehoben, Netz
  for (let i = 0; i < 4; i++) add("pop", W("s7", "several") + i * 5 * F);
  add("chime", W("s7", "Ibn"));
  add("swish", W("s7", "creation") - 0.2);
  for (let k = 0; k < 5; k++) add("tick", W("s7", "creation") - 0.2 + k * 0.16);
  add("pop", W("s7", "depends")); add("pop", W("s7", "needs.")); add("sparkle", W("s7", "needs.") + 0.2);
  // Vers 3: Kette, zwei Bruchstellen
  for (let k = 0; k < 4; k++) add("tick", W("s8", "He") + k * 0.12);
  add("thud", W("s8", "begets,") + 4 * F); add("sparkle", W("s8", "begets,") + 0.2);
  add("thud", W("s8", "born.")); add("sparkle", W("s8", "born.") + 0.2);
  // Vers 4: Umlaufbahnen, gesuchter "Gleicher" wird durchgestrichen
  add("swish", W("s11", "created") - 4 * F);
  for (let k = 0; k < 3; k++) add("tick", W("s11", "created") + k * 5 * F);
  add("pop", W("s11", "equal?")); add("thud", W("s11", "equal?") + 8 * F);
  // Pointe
  const noth = W("s12", "Nothing");
  add("riser", noth - 1.3); add("pop", W("s12", "Four")); add("pop", W("s12", "One")); add("boom", noth);
  // Abdeckung: jedes Schluesselwort braucht einen Klang in 0,2 s Naehe, sonst kommt ein Pop dazu
  for (const s of sentences) for (const w of s.words) if (w.key && !c.some((x) => Math.abs(x.at - w.start) <= 0.2)) add("pop", w.start);
  // Pruefung: jeder Szenenwechsel hat einen Whoosh
  for (const sid of ["s2", "s3", "s4", "s6", "s8", "s10", "s12"]) if (!c.some((x) => x.file === "whoosh" && Math.abs(x.at - (id(sid).from - 0.1)) < 0.05)) throw new Error(`Szenenwechsel ${sid} ohne Klang`);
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
