// Ein Befehl vom Thema zum fertigen Video (Format A). Haelt bei jedem harten Fehler an; mit --from <stufe> geht es dort weiter.
//   node --use-env-proxy scripts/make-video.mjs <slug> [--from <stufe>] [--only <stufe>] [--no-history]
// Stufen: gate, stimme, anpassen, zeitplan, mix, render, mux, pruefen, abschluss
// Die Sprachspur kommt vom ElevenLabs-Connector (kein API-Key im Projekt): Stufe "stimme" bricht mit Exit-Code 3 ab,
// bis assets/voice/<slug>-raw.mp3 und -raw.words.json liegen (scripts/import-voice.mjs). Danach mit --from anpassen weitermachen.
import { existsSync, mkdirSync, writeFileSync, readFileSync, copyFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { toSpoken } from "../src/audio/pronounce.mjs";
import { config } from "../src/audio/duration.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const slug = process.argv[2];
if (!slug) { console.error("Aufruf: node --use-env-proxy scripts/make-video.mjs <slug> [--from <stufe>] [--only <stufe>]"); process.exit(2); }
const argv = process.argv;
const opt = (n) => { const i = argv.indexOf(`--${n}`); return i > -1 ? argv[i + 1] : undefined; };
const STAGES = ["gate", "stimme", "anpassen", "zeitplan", "mix", "render", "mux", "pruefen", "abschluss"];
const from = opt("from") ?? STAGES[0];
const only = opt("only");
if (!STAGES.includes(from) || (only && !STAGES.includes(only))) { console.error(`Unbekannte Stufe. Moeglich: ${STAGES.join(", ")}`); process.exit(2); }

const content = join(root, "content", slug);
const researchFile = join(content, "research.mjs");
if (!existsSync(researchFile)) { console.error(`content/${slug}/research.mjs fehlt (node scripts/new-topic.mjs ${slug} <sure>)`); process.exit(2); }
const { research } = await import(pathToFileURL(researchFile).href);
if (!research.format) { console.error("Diese Recherche hat kein Format (research.format). Aeltere Videos (al-ikhlas v4) werden nicht ueber make-video gebaut."); process.exit(2); }
const B = research.format.type === "B"; // Format B: Kurzformat 30-50 s, sonst Format A (ca. 62 s)
const FIG = !!research.format.figure; // Strichmaennchen-Video (src/VideoF.tsx), Zeitplan wie Format B
const COMP = FIG ? "Video-figur" : B ? "Video-topic-b" : "Video-topic";

const voiceRaw = join(root, "assets", "voice", `${slug}-raw.mp3`);
const voiceRawWords = join(root, "assets", "voice", `${slug}-raw.words.json`);
const voice = join(root, "assets", "voice", `${slug}.mp3`);
const voiceWords = join(root, "assets", "voice", `${slug}.words.json`);
const out = join(root, "out");
const outDir = join(root, "output", slug);
mkdirSync(out, { recursive: true }); mkdirSync(outDir, { recursive: true });
const timeline = join(content, "timeline.json");
const mix = join(out, `${slug}-mix.wav`);
const silent = join(out, `${slug}-silent.mp4`);
const props = join(out, `${slug}-props.json`);
const final = join(outDir, `${slug}.mp4`);

const run = (cmd, args, label) => {
  console.log(`\n$ ${label ?? `${cmd} ${args.join(" ")}`}`);
  const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit" });
  if (r.status !== 0) { console.error(`\nABBRUCH in Stufe, Befehl fehlgeschlagen (Exit ${r.status}).`); process.exit(r.status ?? 1); }
};
const node = (script, args) => run("node", ["--use-env-proxy", join("scripts", script), ...args]);

const stages = {
  gate: () => node("verify-topic.mjs", [researchFile]),
  stimme: () => {
    const spoken = toSpoken(research.script.map((s) => s.text).join(" ")).spokenText;
    writeFileSync(join(content, "voice-script.txt"), spoken + "\n");
    if (!existsSync(voiceRaw) || !existsSync(voiceRawWords)) {
      console.log(`\nWARTE AUF STIMME: content/${slug}/voice-script.txt ist der Sprechtext (${spoken.split(/\s+/).length} Woerter, ein Take).`);
      console.log(`Erzeugen mit dem ElevenLabs-Connector (Stimme ${config.voice.name}, voice_id ${config.voice.voiceId}, Modell ${config.voice.modelId}),`);
      console.log(`dann: node --use-env-proxy scripts/import-voice.mjs ${slug} <audio.mp3> <words.json>  und  make-video.mjs ${slug} --from anpassen`);
      process.exit(3);
    }
    console.log("Sprachspur vorhanden.");
  },
  anpassen: () => node("fit-voice.mjs", [slug]),
  zeitplan: () => node(B ? "build-timeline-b.mjs" : "build-timeline-a.mjs", [researchFile, voiceWords, voice, timeline]),
  mix: () => node("mix-audio.mjs", [timeline, voice, mix]),
  render: () => {
    writeFileSync(props, JSON.stringify({ tl: JSON.parse(readFileSync(timeline, "utf8")) }));
    run("npx", ["remotion", "render", "src/index.ts", COMP, silent, `--props=${props}`, "--muted", "--browser-executable=/opt/pw-browsers/chromium", "--chrome-mode=chrome-for-testing", "--log=error"], `remotion render ${COMP} (dauert 5-10 Minuten)`);
  },
  mux: () => {
    const total = JSON.parse(readFileSync(timeline, "utf8")).totalSeconds;
    run("ffmpeg", ["-y", "-v", "error", "-i", silent, "-i", mix, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-af", "apad", "-t", String(total), final], "ffmpeg mux");
  },
  pruefen: () => run("node", ["scripts/check-video.mjs", "--video", final, "--composition", COMP, "--scenes", join(content, "scenes.json"), "--props", props, "--format", B ? "B" : "A"], "check-video (Technik, Layout, Loop-Naht, Flackern)"),
  abschluss: () => {
    const hf = join(root, "config", "hook-history.json");
    const h = JSON.parse(readFileSync(hf, "utf8"));
    if (argv.includes("--no-history")) console.log("(--no-history: Hook-Typ nicht eingetragen)");
    else if (!h.history.some((x) => x.slug === research.slug && x.version === research.version)) {
      h.history.push({ slug: research.slug, version: research.version, hookType: research.hookType });
      writeFileSync(hf, JSON.stringify(h, null, 1));
      console.log("Hook-Typ in config/hook-history.json eingetragen.");
    }
    console.log(`\nFERTIG: ${final}\nPruefbericht: output/${slug}/pruefbericht.md\nNoch von Hand: Aussprache und Klang anhoeren, Video ansehen.`);
  },
};

const todo = only ? [only] : STAGES.slice(STAGES.indexOf(from));
for (const st of todo) { console.log(`\n=== Stufe: ${st} ===`); stages[st](); }
