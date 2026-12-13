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
// SFX-Quelle: ElevenLabs (scripts/prepare-sfx-el.mjs). Klangeffekte folgen den Bildereignissen in src/Video.tsx (Regel: jede Animation und jeder Szenenwechsel hat einen Klang).
const F = 1 / 30;
const CHANGES = ["s2", "s3", "s5", "s7", "s9", "s11", "s12"]; // Szenenwechsel
function cues() {
  const c = [];
  const add = (file, t) => c.push({ file, at: Math.max(0, +t.toFixed(3)) });
  const W = (sid, text, nth = 0) => at(sid, text, nth);
  for (const sid of CHANGES) add("whoosh", id(sid).from - 0.1);
  // Hook: Einschlag auf Frame 0 (beim Loop loest er den Riser vom Ende auf), "?"-Ring bei "worth."
  add("boom", 0); add("swish", W("s1", "But") - 0.05);
  add("pop", W("s1", "worth.") - 3 * F); add("chime", W("s1", "worth.") + 0.15);
  // Titel: Zaehler 1 -> 112, vier Nummern
  for (let k = 0; k < 7; k++) add("tick", W("s2", "Chapter") + k * 0.075);
  add("chime", W("s2", "Chapter") + 0.6);
  for (let i = 0; i < 4; i++) add("pop", W("s2", "Four") + i * 3 * F);
  // Vers-Szenen: Fortschritt, Karte mit Arabisch
  for (const sid of ["s3", "s5", "s7", "s9"]) {
    const vAt = id(sid).words[2].start - 2 * F;
    add("tick", id(sid).from + 0.15); add("swish", vAt); add("chime", vAt + 0.35);
  }
  // Fokuswechsel zur Erklaerung: Karte rueckt hoch, Vers wird unscharf
  for (const sid of ["s4", "s6", "s8", "s10"]) add("swish", id(sid).from - 0.05);
  for (const t of ["peer,", "assistant,", "rival,", "equal."]) add("pop", W("s4", t) - 2 * F);
  for (let i = 0; i < 4; i++) add("pop", W("s6", "several") + i * 4 * F);
  add("chime", W("s6", "Ibn"));
  for (let k = 0; k < 5; k++) add("tick", W("s6", "creation") - 0.2 + k * 0.16);
  add("pop", W("s6", "depends")); add("pop", W("s6", "needs.")); add("sparkle", W("s6", "needs.") + 0.2);
  for (let k = 0; k < 4; k++) add("tick", W("s7", "He") + k * 0.12);
  add("thud", W("s7", "begets,") + 4 * F); add("sparkle", W("s7", "begets,") + 0.2);
  add("thud", W("s7", "born.")); add("sparkle", W("s7", "born.") + 0.2);
  add("swish", W("s10", "created") - 4 * F);
  for (let k = 0; k < 3; k++) add("tick", W("s10", "created") + k * 5 * F);
  add("pop", W("s10", "equal?")); add("thud", W("s10", "equal?") + 8 * F);
  // Aufloesung: Hadith-Karte, Ring wird zu 1/3
  add("swish", W("s11", "By") - 0.1); add("chime", W("s11", "By") + 0.05);
  const third = W("s11", "one-third");
  add("riser", third - 1.73); add("boom", third); add("sparkle", third + 0.3);
  // Pointe: Ringe, Schlusssatz; dann Riser in die Loop-Naht (endet genau am Videoende, Frame 0 hat den Einschlag)
  add("pop", W("s12", "Four")); add("pop", W("s12", "Nothing")); add("chime", W("s12", "One-third"));
  add("swish", W("s12", "And") - 0.15);
  add("riser", total - 1.73);
  for (const s of sentences) for (const w of s.words) if (w.key && !c.some((x) => Math.abs(x.at - w.start) <= 0.2)) add("pop", w.start);
  for (const sid of CHANGES) if (!c.some((x) => x.file === "whoosh" && Math.abs(x.at - (id(sid).from - 0.1)) < 0.05)) throw new Error(`Szenenwechsel ${sid} ohne Klang`);
  return c.sort((a, b) => a.at - b.at);
}
// Beginn der Loop-Bruecke im letzten Satz: ab hier zeigt das Bild die Ausgangslage des ersten Bildes (ohne Quellenzeile).
function loopStart() {
  const last = sentences.at(-1);
  const first = research.loop.bridge.split(/\s+/)[0];
  const n = research.loop.bridge.split(/\s+/).length;
  const w = last.words.at(-n);
  if (!w || w.text !== first) throw new Error(`Loop-Bruecke "${research.loop.bridge}" nicht am Ende von ${last.id}`);
  return w.start - 0.15;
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
writeFileSync(outPath.replace(/timeline\.json$/, "scenes.json"), JSON.stringify({ fps, scenes: sentences.map((s, i) => ({ id: s.id, from: +(s.from + 0.1).toFixed(2), to: +((i === sentences.length - 1 && research.loop ? loopStart() : s.to ?? total) - 0.1).toFixed(2), religious: s.religious })) }, null, 1));
console.log(`Timeline: ${tl.durationInFrames} Frames, ${tl.totalSeconds}s`);
