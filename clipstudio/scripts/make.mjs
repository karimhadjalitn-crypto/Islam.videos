// Clip-Studio: Redner-Clip -> fertiges Video mit kinetischer Typografie und Motion-Grafik. Getrennt von der ElevenLabs-Pipeline.
//   node clipstudio/scripts/make.mjs <slug> [--from <stufe>] [--only <stufe>]
// Stufen: transkript, schnitt, zeitplan, mix, render, mux, pruefen, bericht
// Eingabe: clipstudio/content/<slug>/clip.mjs (Szenenplan). Ausgabe: clipstudio/output/<slug>/ (nicht im Git: fremdes Material).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { spawnSync, execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkClip } from "./check.mjs";
import { buildTimelineV2, cutArgs, segmentMap, TAIL as TAIL2 } from "./v2.mjs";

const studio = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(studio, "..");
const slug = process.argv[2];
if (!slug) { console.error("Aufruf: node clipstudio/scripts/make.mjs <slug> [--from <stufe>]"); process.exit(2); }
const STAGES = ["transkript", "schnitt", "zeitplan", "mix", "render", "mux", "pruefen", "bericht"];
const opt = (n) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : undefined; };
const only = opt("only");
const from = opt("from") ?? STAGES[0];
const content = join(studio, "content", slug);
const { clip } = await import(pathToFileURL(join(content, "clip.mjs")).href);
const FPS = 30, ECHO = 0.5, TAIL = 0.6, RISER = 1.73, ACCENT = "#0F766E";
const outDir = join(studio, "output", slug), tmp = join(studio, "out");
mkdirSync(outDir, { recursive: true }); mkdirSync(tmp, { recursive: true }); mkdirSync(join(studio, "public", "clips"), { recursive: true });
const V2 = clip.version === 2;
const total = V2 ? segmentMap(clip.segments).speechEnd + TAIL2 : clip.cut.to + TAIL;
const P = {
  words: join(content, "words.json"), timeline: join(content, "timeline.json"),
  video: join(studio, "public", "clips", `${slug}.mp4`), audio: join(tmp, `${slug}-speech.wav`), mix: join(tmp, `${slug}-mix.wav`),
  silent: join(tmp, `${slug}-silent.mp4`), props: join(tmp, `${slug}-props.json`), final: join(outDir, `${slug}.mp4`),
};
const run = (cmd, args, label) => { console.log(`\n$ ${label ?? cmd}`); const r = spawnSync(cmd, args, { cwd: repo, stdio: "inherit" }); if (r.status !== 0) { console.error(`ABBRUCH (Exit ${r.status})`); process.exit(r.status ?? 1); } };

function buildTimeline() {
  const raw = JSON.parse(readFileSync(P.words, "utf8"));
  const keys = new Set(clip.keys), drop = new Set(clip.drop ?? []);
  const W = (i) => ({ text: clip.replace?.[i] ?? raw[i].text, at: i === 0 ? 0 : raw[i].start, key: keys.has(i) });
  const at = (i) => (i === 0 ? 0 : raw[i].start);
  const ws = (arr) => arr.filter((i) => !drop.has(i)).map(W);
  const shots = clip.shots.map((s, k) => ({ ...s, from: k === 0 ? 0 : +(at(s.start) - 0.25).toFixed(3) }));
  shots.forEach((s, k) => { s.to = k + 1 < shots.length ? shots[k + 1].from : total; s.first = k === 0; s.last = k === shots.length - 1; });
  const out = shots.map((s) => {
    const o = { type: s.type, from: s.from, to: s.to, first: s.first, last: s.last, subs: !!s.subs };
    if (s.type === "hook") o.lines = s.lines.map((l) => ({ words: ws(l.words), size: l.size, key: !!l.key }));
    if (s.type === "better") Object.assign(o, { top: ws(s.top), big: W(s.big), bottom: ws(s.bottom) });
    if (s.type === "bento") Object.assign(o, { intro: ws(s.intro), tilesAt: +(at(s.tilesAt) - 0.15).toFixed(3), tiles: s.tiles.map((x) => ({ ...x, at: at(x.word) })) });
    if (s.type === "united") Object.assign(o, { head: ws(s.head), key: W(s.key), arabicAt: at(s.arabicAt), arabic: s.arabic, colors: s.colors });
    if (s.type === "chips") Object.assign(o, { chips: s.chips.map((c) => ({ label: c.label, at: at(c.word) })), lead: ws(s.lead), big: W(s.big), strikeAt: at(s.strike), tail: ws(s.tail) });
    if (s.type === "impact") Object.assign(o, { lead: ws(s.lead), hits: ws(s.hits) });
    return o;
  });
  // Rednerbild: Zustand je Szene, dazu Sonderauftritte
  const speakerKeys = [];
  shots.forEach((s, k) => {
    speakerKeys.push({ t: k === 0 ? 0 : s.from, s: s.speaker, dur: k === 0 ? 0 : 0.45 });
    if (s.likeMe) { speakerKeys.push({ t: at(s.likeMe.from) - 0.15, s: "tile", dur: 0.35 }); speakerKeys.push({ t: at(s.likeMe.to) - 0.2, s: "hidden", dur: 0.35 }); }
    if (s.type === "impact") speakerKeys.push({ t: at(s.hits[0]) - 0.45, s: "hidden", dur: 0.4, tilt: 50 });
  });
  speakerKeys.sort((a, b) => a.t - b.t);
  // Untertitel-Bloecke
  let st = 0;
  const subs = clip.subChunks.map((e) => { const idx = []; for (let i = st; i <= e; i++) if (!drop.has(i)) idx.push(i); st = e + 1; return { words: idx.map(W), from: 0, to: 0 }; });
  subs.forEach((c, k) => { c.from = k === 0 ? 0 : +(c.words[0].at - 0.05).toFixed(3); });
  subs.forEach((c, k) => { c.to = k + 1 < subs.length ? subs[k + 1].from : total; });
  // Klaenge aus der Struktur
  const sfx = [];
  const add = (file, t) => sfx.push({ file, at: Math.max(0, +t.toFixed(3)) });
  add("boom", 0);
  for (const s of out) {
    if (!s.first) add("whoosh", s.from - 0.05);
    if (s.type === "hook") add("swish", s.lines.find((l) => l.key).words[0].at - 0.05);
    if (s.type === "better") { add("boom", s.big.at - 0.02); add("pop", s.big.at + 0.1); }
    if (s.type === "bento") { s.intro.forEach((w, i) => i && add("swish", w.at - 0.04)); add("swish", s.tilesAt); s.tiles.forEach((x) => add("pop", x.at - 0.03)); }
    if (s.type === "united") { add("riser", s.key.at - RISER); add("boom", s.key.at - 0.02); add("swish", s.arabicAt); }
    if (s.type === "chips") { s.chips.forEach((c) => add("swish", c.at - 0.08)); add("boom", s.big.at - 0.02); add("whoosh", s.strikeAt); }
    if (s.type === "impact") { add("riser", s.hits[1].at - RISER); add("pop", s.hits[0].at - 0.02); add("boom", s.hits[1].at - 0.02); add("pop", s.hits[2].at - 0.02); add("pop", s.hits[3].at - 0.02); }
  }
  for (const k of speakerKeys) if (k.s === "tile") add("pop", k.t);
  const tl = {
    slug, fps: FPS, lead: 0, totalSeconds: +total.toFixed(3), durationInFrames: Math.ceil(total * FPS), accent: ACCENT,
    clipFile: `clips/${slug}.mp4`, speaker: clip.speaker, source: clip.source, shots: out, subs, speakerKeys,
    loop: { mode: "echo", echoSeconds: ECHO }, sfx: sfx.sort((a, b) => a.at - b.at),
  };
  writeFileSync(P.timeline, JSON.stringify(tl, null, 1));
  console.log(`Zeitplan: ${tl.durationInFrames} Frames, ${tl.totalSeconds} s, ${out.length} Szenen, ${sfx.length} Klaenge`);
}

function mixAudio() {
  const tl = JSON.parse(readFileSync(P.timeline, "utf8"));
  const sfxFile = (n) => join(studio, "assets", "sfx", `${n}.wav`);
  const PEAK = { whoosh: -11, swish: -12, pop: -11, riser: -13, boom: -9 };
  const peakOf = (f) => +execFileSync("bash", ["-c", `ffmpeg -hide_banner -nostats -i "${f}" -af volumedetect -f null - 2>&1 | grep max_volume`], { encoding: "utf8" }).match(/(-?[\d.]+) dB/)[1];
  const GAIN = Object.fromEntries(Object.keys(PEAK).map((k) => [k, +(PEAK[k] - peakOf(sfxFile(k))).toFixed(1)]));
  const inputs = ["-i", P.audio];
  const filters = [`[0:a]loudnorm=I=-16:TP=-3:LRA=9,apad=whole_dur=${total}[vo]`];
  const labels = ["[vo]"];
  tl.sfx.forEach((s, i) => {
    inputs.push("-i", sfxFile(s.file));
    const ms = Math.round(s.at * 1000);
    filters.push(`[${i + 1}:a]volume=${(GAIN[s.file] + (s.gain ?? 0)).toFixed(1)}dB,adelay=${ms}|${ms},apad=whole_dur=${total}[x${i}]`);
    labels.push(`[x${i}]`);
  });
  filters.push(`${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=longest,volume=5dB,alimiter=limit=0.7:level=disabled,atrim=0:${total}[m]`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", filters.join(";"), "-map", "[m]", "-ar", "48000", "-ac", "2", P.mix], { stdio: "inherit" });
  console.log("Mix:", P.mix);
}

const stages = {
  transkript: () => { if (existsSync(P.words)) console.log("Transkript vorhanden (zum Neu-Erzeugen words.json loeschen)."); else run("python3", [join(studio, "scripts", "transcribe.py"), clip.input, P.words], "Transkription (faster-whisper)"); },
  schnitt: V2 ? () => {
    const a = cutArgs(clip, P.video, P.audio);
    run("ffmpeg", a.video, "Bild schneiden (Segmente, jedes Bild ein Schluesselbild)");
    run("ffmpeg", a.audio, "Ton schneiden (Segmente mit kurzen Blenden)");
    // Der Redner muss ab 0,0 s sprechen: Pegel der ersten 0,25 s pruefen (Karim 2026-12-15)
    const head = spawnSync("bash", ["-c", `ffmpeg -hide_banner -nostats -t 0.25 -i "${P.audio}" -af volumedetect -f null - 2>&1 | grep max_volume`], { encoding: "utf8" }).stdout.match(/(-?[\d.]+) dB/);
    if (head && +head[1] < -30) console.warn(`WARNUNG: erste 0,25 s sind fast still (max ${head[1]} dB). Der Redner soll sofort reden: Segmentanfang nach hinten schieben.`);
  } : () => {
    // -g 1 -bf 0: jedes Bild ein Schluesselbild, sonst fehlen beim Rendern Teile des Videofensters
    run("ffmpeg", ["-y", "-v", "error", "-i", clip.input, "-t", String(total), "-an", "-vf", "scale=1280:720,fps=30", "-c:v", "libx264", "-crf", "17", "-g", "1", "-bf", "0", "-pix_fmt", "yuv420p", P.video], "Bild schneiden");
    run("ffmpeg", ["-y", "-v", "error", "-i", clip.input, "-t", String(clip.cut.to), "-vn", "-af", `afade=t=out:st=${clip.cut.to - 0.15}:d=0.15`, "-ar", "48000", P.audio], "Ton schneiden");
  },
  zeitplan: V2 ? () => {
    const tl = buildTimelineV2(clip, JSON.parse(readFileSync(P.words, "utf8")));
    writeFileSync(P.timeline, JSON.stringify(tl, null, 1));
    console.log(`Zeitplan v2: ${tl.durationInFrames} Frames, ${tl.totalSeconds} s, ${tl.scenes.length} Szenen, ${tl.sfx.length} Klaenge`);
  } : buildTimeline,
  mix: mixAudio,
  render: () => {
    writeFileSync(P.props, JSON.stringify({ tl: JSON.parse(readFileSync(P.timeline, "utf8")) }));
    run("npx", ["remotion", "render", "clipstudio/src/index.ts", V2 ? "ClipV2" : "Clip", P.silent, `--props=${P.props}`, "--public-dir=clipstudio/public", "--muted", "--browser-executable=/opt/pw-browsers/chromium", "--chrome-mode=chrome-for-testing", "--log=error", "--concurrency=1"], "remotion render");
  },
  mux: () => run("ffmpeg", ["-y", "-v", "error", "-i", P.silent, "-i", P.mix, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", String(total), P.final], "mux"),
  pruefen: () => { const r = checkClip(P.final); if (!r.ok) process.exit(1); },
  bericht: () => {
    const md = [`# Prüfbericht: ${slug} (Redner-Clip)`, "", `Redner: ${clip.speaker}. ${clip.source}.`, "",
      `Text im Video = wörtliche Rede des Redners (lokale Transkription mit faster-whisper ${V2 ? "medium.en" : "small.en"}, markierte Stellen von Hand korrigiert). Grafiken: Typografie${clip.look === "dark" ? ", Rangliste" : ", Linien-Grafik"}, keine Personen-Darstellungen.`, "",
      ...(clip.verses ? ["## Koranverse (geprüft gegen api.quran.com, Tafsir Ibn Kathir)", ...clip.verses.map((v) => `- **${v.ref}**: ${v.note}${v.tafsir ? `\n  - ${v.tafsir}` : ""}`), ""] : []),
      "## Hook-Check (erste 1-2 Sätze allein gelesen; Anfang bestimmt Karim)",
      ...(clip.hook ? [`- Kontext sofort klar: ${clip.hook.context}`, `- Neugier/Frage (Lean): ${clip.hook.lean}`, `- Antwort/Payoff bei: ${clip.hook.payoffAt}`, `- Wendung (Snapback): ${clip.hook.snapback}`] : ["- (nicht ausgefüllt: `hook` in clip.mjs ergänzen)"]), "",
      "## Aussagen", ...clip.claims.map((c) => `- ${c.text} — ${c.kind} — **${c.status}**`), "",
      "## Von Hand korrigiert", ...Object.entries(clip.replace ?? {}).map(([i, v]) => `- Wort ${i}: „${v}“`), "",
      "## Bitte selbst prüfen", "- Transkript gegen den Ton hören (v. a. die korrigierten Stellen).", "- Erlaubnis des Redners/Kanals (laut Karim: erlaubt) und Link zum Original in der Beschreibung.", V2 ? `- Schnitt (Quellzeiten): ${clip.segments.map(([a, b]) => `${a}–${b} s`).join(", ")}. An den Schnittstellen auf saubere Übergänge hören.` : `- Geschnitten bis ${clip.cut.to} s.`, ""].join("\n");
    writeFileSync(join(outDir, "pruefbericht.md"), md);
    console.log(`\nFERTIG: ${P.final}\nBericht: ${join(outDir, "pruefbericht.md")}`);
  },
};
const todo = only ? [only] : STAGES.slice(STAGES.indexOf(from));
for (const st of todo) { console.log(`\n=== ${st} ===`); stages[st](); }
