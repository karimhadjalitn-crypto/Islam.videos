// Format C: Redner-Clip im Rahmen oben, Rede als grosse Schrift darunter. Ein Befehl vom Clip zum fertigen Video.
//   node --use-env-proxy scripts/make-clip.mjs <slug> [--from <stufe>]
// Stufen: schnitt, zeitplan, mix, render, mux, pruefen, bericht. Eingabe: content/<slug>/clip.mjs + words.json (Transkript).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { config } from "../src/audio/duration.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const slug = process.argv[2];
if (!slug) { console.error("Aufruf: node scripts/make-clip.mjs <slug> [--from <stufe>]"); process.exit(2); }
const STAGES = ["schnitt", "zeitplan", "mix", "render", "mux", "pruefen", "bericht"];
const fi = process.argv.indexOf("--from");
const from = fi > -1 ? process.argv[fi + 1] : STAGES[0];
const { clip } = await import(pathToFileURL(join(root, "content", slug, "clip.mjs")).href);
const fps = config.video.fps, ECHO = 0.5, TAIL = 0.6;
const out = join(root, "out"), outDir = join(root, "output", slug), content = join(root, "content", slug);
mkdirSync(out, { recursive: true }); mkdirSync(outDir, { recursive: true }); mkdirSync(join(root, "public", "clips"), { recursive: true });
const total = clip.cut.to + TAIL;
const clipFile = join(root, "public", "clips", `${slug}.mp4`), audio = join(out, `${slug}-audio.mp3`);
const timeline = join(content, "timeline.json"), mix = join(out, `${slug}-mix.wav`), silent = join(out, `${slug}-silent.mp4`), props = join(out, `${slug}-props.json`), final = join(outDir, `${slug}.mp4`);
const run = (cmd, args, label) => { console.log(`\n$ ${label ?? cmd}`); const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit" }); if (r.status !== 0) { console.error(`ABBRUCH (Exit ${r.status})`); process.exit(r.status ?? 1); } };

const stages = {
  schnitt: () => {
    // Bild: 16:9, 1672x940 (2x Anzeigegroesse), ohne Ton, bis Ende inkl. Auslauf. Ton: nur die Rede bis cut.to, kurzer Ausblender.
    run("ffmpeg", ["-y", "-v", "error", "-i", clip.input, "-t", String(total), "-an", "-vf", "scale=1672:940,fps=30", "-c:v", "libx264", "-crf", "18", "-g", "1", "-bf", "0", "-pix_fmt", "yuv420p", clipFile], "ffmpeg Bild schneiden");
    run("ffmpeg", ["-y", "-v", "error", "-i", clip.input, "-t", String(clip.cut.to), "-vn", "-af", `afade=t=out:st=${clip.cut.to - 0.15}:d=0.15`, "-c:a", "libmp3lame", "-q:a", "2", audio], "ffmpeg Ton schneiden");
  },
  zeitplan: () => {
    const raw = JSON.parse(readFileSync(join(root, clip.words), "utf8"));
    const keys = new Set(clip.keys), drop = new Set(clip.drop ?? []);
    const idxs = raw.map((_, i) => i).filter((i) => !drop.has(i) && raw[i].start < clip.cut.to);
    const words = idxs.map((i) => ({ i, text: clip.replace?.[i] ?? raw[i].text, start: raw[i].start, end: raw[i].end, key: keys.has(i) }));
    if (!words.length) throw new Error("keine Woerter");
    words[0].start = 0;
    const at = (i) => words.find((w) => w.i === i).start;
    let s = 0;
    const chunks = clip.chunkEnds.map((e) => {
      const ws = words.filter((w) => w.i >= s && w.i <= e); s = e + 1;
      return { words: ws.map(({ i, ...w }) => w), from: 0 };
    });
    chunks.forEach((c, k) => { c.from = k === 0 ? 0 : +(c.words[0].start - 0.05).toFixed(3); });
    chunks.forEach((c, k) => { c.to = k + 1 < chunks.length ? chunks[k + 1].from : total; });
    const T = clip.tones;
    const sfx = [];
    const add = (file, t) => sfx.push({ file, at: Math.max(0, +t.toFixed(3)) });
    add("boom", 0);
    for (const n of T.notches) add("pop", at(n.word) - 0.03);
    add("swish", clip.shahada.from);
    const big = at(83);
    add("riser", big - 1.73); add("boom", at(84) - 0.02);
    const tl = {
      slug, fps, lead: 0, tail: TAIL, totalSeconds: +total.toFixed(3), durationInFrames: Math.ceil(total * fps),
      accent: config.defaultAccent, clipFile: `clips/${slug}.mp4`, speaker: clip.speaker, source: clip.source,
      chunks, tones: { from: T.from, to: T.to, notches: T.notches.map((n) => ({ label: n.label, at: +at(n.word).toFixed(3) })) },
      shahada: clip.shahada, loop: { mode: "echo", echoSeconds: ECHO }, sfx: sfx.sort((a, b) => a.at - b.at),
    };
    writeFileSync(timeline, JSON.stringify(tl, null, 1));
    writeFileSync(join(content, "scenes.json"), JSON.stringify({ fps, scenes: chunks.map((c, k) => ({ id: `c${k}`, from: +(c.from + 0.1).toFixed(2), to: +((k === chunks.length - 1 ? total - ECHO : c.to) - 0.1).toFixed(2), religious: c.words.some((w) => /Allāh/.test(w.text)) || (c.from < clip.shahada.to && c.to > clip.shahada.from + 0.5) })) }, null, 1));
    console.log(`Timeline (Format C): ${tl.durationInFrames} Frames, ${tl.totalSeconds}s, ${chunks.length} Textbloecke, ${sfx.length} Klaenge`);
  },
  mix: () => run("node", ["scripts/mix-audio.mjs", timeline, audio, mix], "mix-audio"),
  render: () => {
    writeFileSync(props, JSON.stringify({ tl: JSON.parse(readFileSync(timeline, "utf8")) }));
    run("npx", ["remotion", "render", "src/index.ts", "Video-clip", silent, `--props=${props}`, "--muted", "--browser-executable=/opt/pw-browsers/chromium", "--chrome-mode=chrome-for-testing", "--log=error"], "remotion render Video-clip");
  },
  mux: () => run("ffmpeg", ["-y", "-v", "error", "-i", silent, "-i", mix, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-af", "apad", "-t", String(total), final], "ffmpeg mux"),
  pruefen: () => run("node", ["scripts/check-video.mjs", "--video", final, "--composition", "Video-clip", "--scenes", join(content, "scenes.json"), "--props", props, "--format", "C"], "check-video"),
  bericht: () => {
    const md = [`# Prüfbericht: ${slug} (Redner-Clip)`, "", `Redner: ${clip.speaker}. ${clip.source}.`, "", "Der Text des Videos ist die wörtliche Rede des Redners (Transkript mit faster-whisper small.en, an markierten Stellen von Hand korrigiert). Es wird kein Vers und kein Hadith zitiert.", "", "## Aussagen", ...clip.claims.map((c) => `- ${c.text} — ${c.kind} — **${c.status}**`), "", "## Bitte selbst prüfen", "- Transkript gegen den Ton hören, besonders 0:15 bis 0:20 (Glaubensbekenntnis, von Hand korrigiert).", "- Erlaubnis des Redners bzw. Kanals für die Weiterverwendung (laut Karim: erlaubt).", "- Quellenangabe in der TikTok-Beschreibung ergänzen (Link zum Original).", "- Ausgelassen: ab 0:32 („headbutt“-Drohung und unklare Schlusssätze), bewusst.", ""].join("\n");
    writeFileSync(join(outDir, "pruefbericht.md"), md);
    console.log(`\nFERTIG: ${final}\nBericht: output/${slug}/pruefbericht.md`);
  },
};
for (const st of STAGES.slice(STAGES.indexOf(from))) { console.log(`\n=== Stufe: ${st} ===`); stages[st](); }
