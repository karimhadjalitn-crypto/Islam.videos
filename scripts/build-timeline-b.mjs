// Baut content/<slug>/timeline.json (+ scenes.json) fuer Format B (Kurzformat 30-50 s, eine Kernfrage).
// Aufruf: node --use-env-proxy scripts/build-timeline-b.mjs <research.mjs> <voice.words.json> <voice.mp3> <out timeline.json>
// Rollen: hook (1+), reveal (genau 1), scholar / verses / insight / list (beliebig oft, in dieser Reihenfolge nach Bedarf), close.
// Loop: loop.mode "echo" - die erste Hook-Zeile blendet in den letzten 0,5 s ein, das Bild am Ende gleicht dem ersten.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { toSpoken, alignWords } from "../src/audio/pronounce.mjs";
import { getVerse, getChapter } from "../src/sources/quran.mjs";
import { audioSeconds, config } from "../src/audio/duration.mjs";

const [researchPath, wordsPath, mp3Path, outPath] = process.argv.slice(2);
const { research } = await import(pathToFileURL(resolve(researchPath)).href);
const F = research.format;
if (F?.type !== "B") throw new Error("research.format.type muss \"B\" sein");
const fps = config.video.fps;
const LEAD = 0.15;
const TAIL = 0.6; // Auslauf: die Echo-Einblendung (0,5 s) beginnt erst nach dem letzten gesprochenen Wort
const ECHO = 0.5;
const RISER = 1.73;

const roles = research.script.map((s) => s.role);
if (roles[0] !== "hook") throw new Error("Format B beginnt mit der Rolle hook");
if (roles.filter((r) => r === "reveal").length !== 1) throw new Error("Format B braucht genau eine Rolle reveal");
if (roles.at(-1) !== "close") throw new Error("Format B endet mit der Rolle close");

const full = research.script.map((s) => s.text).join(" ");
const { groups, spokenText } = toSpoken(full);
const voiceWords = JSON.parse(readFileSync(wordsPath, "utf8"));
if (spokenText.split(/\s+/).length !== voiceWords.length) throw new Error("Wortanzahl der Sprachspur passt nicht zum Skript");
const aligned = alignWords(groups, voiceWords);

let k = 0;
const sentences = research.script.map((s, i) => {
  const n = s.text.split(/\s+/).length;
  const ws = aligned.slice(k, k + n).map((w) => ({ text: w.text, start: +(w.start + LEAD).toFixed(3), end: +(w.end + LEAD).toFixed(3), key: s.keys.includes(w.text) }));
  k += n;
  return { id: s.id, role: s.role, religious: s.religious, words: ws, from: i === 0 ? 0 : Math.max(0, ws[0].start - 0.3), ...(s.focus ? { focus: s.focus } : {}) };
});
sentences.forEach((s, i) => { s.to = i + 1 < sentences.length ? sentences[i + 1].from : null; });
const voiceSeconds = audioSeconds(mp3Path);
const total = LEAD + voiceSeconds + TAIL;
sentences.at(-1).to = total;
sentences[0].words[0].start = 0;

const wordTime = (s, text) => { const w = s.words.find((x) => x.text === text); if (!w) throw new Error(`Wort "${text}" nicht in ${s.id}`); return w.start; };
const byId = Object.fromEntries(sentences.map((s) => [s.id, s]));

// Vers-Fokus: Marken im Skript (word + verse), dazu "focus" (Satz beleuchtet einen Vers, z.B. die Erklaerung).
const steps = [];
research.script.forEach((sc) => {
  const s = byId[sc.id];
  for (const m of sc.marks ?? []) steps.push({ at: wordTime(s, m.word) - 0.05, verse: m.verse });
  if (s.focus) steps.push({ at: s.from + 0.1, verse: s.focus });
});
steps.sort((a, b) => a.at - b.at);
for (const st of steps) st.at = +st.at.toFixed(3);

// Liste: Eintraege erscheinen bei ihrem Schluesselwort.
const listSentence = sentences.find((s) => s.role === "list");
const list = (F.list ?? []).map((it) => ({ label: it.label, at: +(wordTime(listSentence, it.at) - 0.03).toFixed(3) }));
if (F.list && !listSentence) throw new Error("format.list ohne Rolle list");

const verses = [];
for (const a of F.verses) { const v = await getVerse(F.surah, a); verses.push({ n: a, arabic: v.arabic, english: v.english, ref: `${F.surah}:${a}` }); }
const chapter = await getChapter(F.surah);

function cues() {
  const c = [];
  const BANNED = new Set(["chime", "sparkle", "thud", "tick"]); // Feedback v4: klingen nach Rassel
  const add = (file, t) => { if (!BANNED.has(file)) c.push({ file, at: Math.max(0, +t.toFixed(3)) }); };
  const hooks = sentences.filter((s) => s.role === "hook");
  const rev = sentences.find((s) => s.role === "reveal");
  // Einschlag auf Frame 0 loest beim Loop den Riser vom Ende auf. Figuren-Videos starten leise (Karim 2026-12-15: erstes Bild lesbar,
  // aber nicht ueberrumpeln, keine Slams/Booms im ersten Bild); nur mit figure.boomStart bleibt der alte Einstieg (sujud v1).
  const loudStart = !F.figure || F.figure.boomStart === true;
  if (loudStart) add("boom", 0);
  for (const h of hooks.slice(1)) { add("boom", h.words[0].start - 0.02); add("swish", h.words[0].start - 0.25); }
  add("riser", rev.words[0].start - RISER);
  add("boom", rev.words[0].start);
  for (const s of sentences) {
    if (s.role === "scholar" || (s.role === "insight" && !s.focus)) add("swish", s.from + 0.05);
    if (s.role === "close") add("whoosh", s.from - 0.1);
  }
  if (!F.figure) for (const st of steps) add("swish", st.at);
  for (const it of list) add("pop", it.at);
  if (loudStart) add("riser", total - RISER);
  // Figuren-Video: ruhiger Klang, keine Pops auf Schluesselwoertern (Feedback Clip-Studio: sparsame SFX im dunklen Look)
  if (!F.figure) for (const s of sentences) for (const w of s.words) if (w.key && !c.some((x) => Math.abs(x.at - w.start) <= 0.25)) add("pop", w.start);
  return c.sort((a, b) => a.at - b.at);
}

// Figuren-Schluessel: "satz:wort" (+ off Sekunden) -> absolute Zeit; die Pose ist zu diesem Zeitpunkt erreicht.
const figure = F.figure ? {
  keys: (F.figure.keys ?? []).map((k) => {
    const [sid, word] = k.at.split(":");
    const t = (word ? wordTime(byId[sid], word) : byId[sid].from) + (k.off ?? 0);
    return { t: +Math.max(0, t).toFixed(3), pose: k.pose, dur: k.dur ?? 0.6 };
  }).sort((a, b) => a.t - b.t),
  scenes: F.figure.scenes ?? {},
  bounce: F.figure.bounce !== false, // Woerter springen mit leichtem Ueberschwingen ein (Clip-Studio-Look); false = alter Einblend-Look (sujud v1)
} : undefined;

const tl = {
  slug: research.slug, fps, lead: LEAD, tail: TAIL, voiceSeconds, totalSeconds: +total.toFixed(3),
  durationInFrames: Math.ceil(total * fps),
  handle: config.channel.handle, accent: config.defaultAccent,
  sentences, verses, chapter, steps, list,
  format: { type: "B", surah: F.surah, scholar: F.scholar, sources: F.sources, cta: F.cta },
  ...(figure ? { figure } : {}),
  loop: { mode: "echo", echoSeconds: ECHO },
  sfx: cues(),
};
writeFileSync(outPath, JSON.stringify(tl, null, 1));
writeFileSync(outPath.replace(/timeline\.json$/, "scenes.json"), JSON.stringify({
  fps,
  scenes: sentences.map((s, i) => ({ id: s.id, from: +(s.from + 0.1).toFixed(2), to: +((i === sentences.length - 1 ? total - ECHO : s.to) - 0.1).toFixed(2), religious: s.religious })),
}, null, 1));
console.log(`Timeline (Format B): ${tl.durationInFrames} Frames, ${tl.totalSeconds}s, ${tl.sfx.length} Klaenge, ${steps.length} Vers-Fokus, ${list.length} Listenpunkte`);
