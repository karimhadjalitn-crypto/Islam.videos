// Pausen kuerzen und Tempo so waehlen, dass das Video im Zielfenster (Mitte von targetMin/targetMax) landet.
// Aufruf: node scripts/fit-voice.mjs <slug>    (liest assets/voice/<slug>-raw.*, schreibt assets/voice/<slug>.mp3 und .words.json)
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { pathToFileURL } from "node:url";
import { audioSeconds, config, checkWindow, formatOf } from "../src/audio/duration.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const slug = process.argv[2];
if (!slug) throw new Error("Aufruf: node scripts/fit-voice.mjs <slug>");
const v = (n) => join(root, "assets", "voice", n);
const LEAD = 0.15;
const research = await import(pathToFileURL(join(root, "content", slug, "research.mjs")).href).then((m) => m.research, () => ({})); // ohne Recherche: Format A
const FMT = formatOf(research.format?.type);
const tmpMp3 = v(`${slug}-t.mp3`), tmpWords = v(`${slug}-t.words.json`);

execFileSync("node", [join(root, "scripts", "tighten-pauses.mjs"), v(`${slug}-raw.mp3`), v(`${slug}-raw.words.json`), tmpMp3, tmpWords, String(config.voiceMaxPause)], { stdio: "inherit" });
const raw = audioSeconds(v(`${slug}-raw.mp3`));
const tight = audioSeconds(tmpMp3);
const target = (FMT.duration.targetMin + FMT.duration.targetMax) / 2;
const voiceTarget = target - LEAD - config.tailSeconds;
const want = tight / voiceTarget;
const { min, max } = config.voiceTempo;
const tempo = +Math.min(max, Math.max(min, want)).toFixed(3);
const finalTotal = tight / tempo + LEAD + config.tailSeconds;
const win = checkWindow(finalTotal, FMT.duration);
console.log(`Roh ${raw.toFixed(2)} s -> nach Pausenkuerzung ${tight.toFixed(2)} s -> Tempo ${tempo} (gewuenscht ${want.toFixed(3)}) -> Video ca. ${finalTotal.toFixed(2)} s (${win.state})`);
if (win.state === "ZU KURZ" || win.state === "ZU LANG") {
  rmSync(tmpMp3); rmSync(tmpWords);
  console.error(`STOPP: Laenge ${win.seconds} s liegt ausserhalb ${win.hard[0]}-${win.hard[1]} s. Skript kuerzen bzw. verlaengern und die Stimme neu erzeugen.`);
  process.exit(1);
}
if (tempo === 1) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", tmpMp3, "-c:a", "libmp3lame", "-q:a", "2", v(`${slug}.mp3`)]);
else execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", tmpMp3, "-af", `atempo=${tempo}`, "-c:a", "libmp3lame", "-q:a", "2", v(`${slug}.mp3`)]);
const words = JSON.parse(readFileSync(tmpWords, "utf8"));
writeFileSync(v(`${slug}.words.json`), JSON.stringify(words.map((w) => ({ text: w.text, start: +(w.start / tempo).toFixed(3), end: +(w.end / tempo).toFixed(3) }))));
rmSync(tmpMp3); rmSync(tmpWords);
console.log(`Sprachspur: assets/voice/${slug}.mp3 (${audioSeconds(v(`${slug}.mp3`)).toFixed(2)} s)`);
