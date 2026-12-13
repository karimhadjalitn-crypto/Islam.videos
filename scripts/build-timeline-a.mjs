// Baut content/<slug>/timeline.json (+ scenes.json) fuer Format A (Rollen-Skript) aus Recherche-Datei, Sprachspur-Wortzeiten und Quellen.
// Aufruf: node --use-env-proxy scripts/build-timeline-a.mjs <research.mjs> <voice.words.json> <voice.mp3> <out timeline.json>
// Format A: Skript-Saetze haben eine Rolle (hook, title, verse, explain, hadith, close); verse/explain tragen die Vers-Nummer (0-basiert).
// Klaenge kommen aus der Struktur (Szenenwechsel, Vers-Auftritt, Fokuswechsel, Schluesselwoerter), nicht aus festen Woertern.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { toSpoken, alignWords } from "../src/audio/pronounce.mjs";
import { getVerse, getChapter } from "../src/sources/quran.mjs";
import { getHadith, acceptableGrade } from "../src/sources/hadith.mjs";
import { audioSeconds, config } from "../src/audio/duration.mjs";

const [researchPath, wordsPath, mp3Path, outPath] = process.argv.slice(2);
const { research } = await import(pathToFileURL(resolve(researchPath)).href);
const F = research.format;
if (!F) throw new Error("research.format fehlt (Format A)");
const fps = config.video.fps;
const LEAD = 0.15;
const TAIL = config.tailSeconds;
const RISER = 1.73;
const FR = 1 / 30;

// Aufbau pruefen: hook, title, dann je Vers verse+explain, hadith, close.
const roles = research.script.map((s) => s.role);
const expected = ["hook", "title", ...F.verses.flatMap(() => ["verse", "explain"]), "hadith", "close"];
if (JSON.stringify(roles) !== JSON.stringify(expected)) throw new Error(`Format A erwartet die Rollenfolge ${expected.join(",")}, gefunden: ${roles.join(",")}`);

const full = research.script.map((s) => s.text).join(" ");
const { groups, spokenText } = toSpoken(full);
const voiceWords = JSON.parse(readFileSync(wordsPath, "utf8"));
if (spokenText.split(/\s+/).length !== voiceWords.length) throw new Error("Wortanzahl der Sprachspur passt nicht zum Skript");
const aligned = alignWords(groups, voiceWords);

let k = 0;
let verseNo = 0, explainNo = 0;
const sentences = research.script.map((s, i) => {
  const n = s.text.split(/\s+/).length;
  const ws = aligned.slice(k, k + n).map((w, j) => ({ text: w.text, start: +(w.start + LEAD).toFixed(3), end: +(w.end + LEAD).toFixed(3), key: s.keys.includes(w.text) }));
  k += n;
  const o = { id: s.id, role: s.role, religious: s.religious, words: ws, from: i === 0 ? 0 : Math.max(0, ws[0].start - 0.3) };
  if (s.role === "verse") o.verse = verseNo++;
  if (s.role === "explain") o.verse = explainNo++;
  return o;
});
sentences.forEach((s, i) => { s.to = i + 1 < sentences.length ? sentences[i + 1].from : null; });
const voiceSeconds = audioSeconds(mp3Path);
const total = LEAD + voiceSeconds + TAIL;
sentences.at(-1).to = total;
sentences[0].words[0].start = 0;

const by = (r) => sentences.filter((s) => s.role === r);
const wordIdx = (s, text) => { const i = s.words.findIndex((w) => w.text === text); if (i < 0) throw new Error(`Wort "${text}" nicht in ${s.id}`); return i; };

// Quellen
const verses = [];
for (const a of F.verses) { const v = await getVerse(F.surah, a); verses.push({ n: a, arabic: v.arabic, english: v.english, ref: `${F.surah}:${a}` }); }
const chapter = await getChapter(F.surah);
const H = F.hadith;
const h = await getHadith(H.collection, H.number);
const grade = acceptableGrade(h);
if (!grade.ok) throw new Error("Hadith-Grad nicht Sahih/Hasan belegt: kein Video");
const idx = []; let bare = "";
[...h.arabic].forEach((ch, i) => { if (!/[ً-ٰٟـ]/.test(ch)) { bare += ch; idx.push(i); } });
const chars = [...h.arabic];
const a0 = bare.indexOf(H.from);
const b0 = a0 < 0 ? -1 : bare.indexOf(H.to, a0);
if (a0 < 0 || b0 < 0) throw new Error("Hadith-Ausschnitt (format.hadith.from/to) im arabischen Text nicht gefunden");
let endI = idx[b0 + H.to.length - 1] + 1;
while (endI < chars.length && /[ً-ٰٟ]/.test(chars[endI])) endI++;
const snippet = chars.slice(idx[a0], endI).join("");

function cues() {
  const c = [];
  // Feedback v4: chime, sparkle, thud und tick klingen nach Rassel und werden nicht verwendet.
  const BANNED = new Set(["chime", "sparkle", "thud", "tick"]);
  const add = (file, t) => { if (!BANNED.has(file)) c.push({ file, at: Math.max(0, +t.toFixed(3)) }); };
  const hook = by("hook")[0], title = by("title")[0], had = by("hadith")[0], close = by("close")[0];
  const changes = sentences.filter((s) => ["title", "verse", "hadith", "close"].includes(s.role));
  for (const s of changes) add("whoosh", s.from - 0.1);
  add("boom", 0); // Einschlag auf Frame 0: loest beim Loop den Riser vom Ende auf
  add("swish", hook.words[wordIdx(hook, F.hook.splitAt)].start - 0.05);
  if (F.hook.ring) add("pop", hook.words[wordIdx(hook, F.hook.ring)].start - 3 * FR);
  const cw = title.words[wordIdx(title, F.title.countWord)].start;
  for (let i = 0; i < F.verses.length; i++) add("pop", cw + i * 3 * FR);
  for (const v of by("verse")) add("swish", v.words[2].start - 2 * FR);
  for (const e of by("explain")) add("swish", e.from - 0.05);
  const q = had.words[wordIdx(had, F.hadith.quoteFrom)].start;
  add("swish", q - 0.1);
  const lastKey = [...had.words].reverse().find((w) => w.key);
  if (lastKey) { add("riser", lastKey.start - RISER); add("boom", lastKey.start); }
  for (const i of F.closing.ringWords) add("pop", close.words[i].start);
  const bridgeN = research.loop.bridge.split(/\s+/).length;
  add("swish", close.words[close.words.length - bridgeN].start - 0.15);
  add("riser", total - RISER);
  for (const s of sentences) for (const w of s.words) if (w.key && !c.some((x) => Math.abs(x.at - w.start) <= 0.2)) add("pop", w.start);
  for (const s of changes) if (!c.some((x) => x.file === "whoosh" && Math.abs(x.at - (s.from - 0.1)) < 0.05)) throw new Error(`Szenenwechsel ${s.id} ohne Klang`);
  return c.sort((a, b) => a.at - b.at);
}
function loopStart() {
  const last = sentences.at(-1);
  const bw = research.loop.bridge.split(/\s+/);
  const w = last.words.at(-bw.length);
  if (!w || w.text !== bw[0]) throw new Error(`Loop-Bruecke "${research.loop.bridge}" nicht am Ende von ${last.id}`);
  return w.start - 0.15;
}

const tl = {
  slug: research.slug, fps, lead: LEAD, tail: TAIL, voiceSeconds, totalSeconds: +total.toFixed(3),
  durationInFrames: Math.ceil(total * fps),
  handle: config.channel.handle, accent: config.defaultAccent,
  sentences, verses, chapter,
  hadith: { arabic: snippet, source: `${h.collection} · No. ${H.number} · ${grade.grade}`, label: H.label },
  format: {
    surah: F.surah, hook: F.hook, title: F.title,
    explain: F.explain, hadith: { quoteFrom: H.quoteFrom }, closing: F.closing,
  },
  loop: research.loop,
  sfx: cues(),
};
writeFileSync(outPath, JSON.stringify(tl, null, 1));
writeFileSync(outPath.replace(/timeline\.json$/, "scenes.json"), JSON.stringify({ fps, scenes: sentences.map((s, i) => ({ id: s.id, from: +(s.from + 0.1).toFixed(2), to: +((i === sentences.length - 1 ? loopStart() : s.to ?? total) - 0.1).toFixed(2), religious: s.religious })) }, null, 1));
console.log(`Timeline (Format A): ${tl.durationInFrames} Frames, ${tl.totalSeconds}s, ${tl.sfx.length} Klaenge`);
