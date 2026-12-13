// Mischt Sprache + SFX (Zeiten aus timeline.json) + Raumton. Sprache bleibt vorn, Pegel normalisiert, Reserve fuer AAC.
// Aufruf: node scripts/mix-audio.mjs <timeline.json> <voice.mp3> <out.wav>
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [tlPath, voice, out] = process.argv.slice(2);
const tl = JSON.parse(readFileSync(tlPath, "utf8"));
const sfxFile = (n) => join(root, "assets", "sfx", `${n}.wav`);
// Feste Spitzenpegel je Effekt (dBFS), unabhaengig vom Pegel der Rohdatei (Feedback 2026-12-13: SFX waren unhoerbar).
const PEAK = { whoosh: -10, swish: -11, pop: -10, tick: -10, chime: -13, riser: -12, sparkle: -14, boom: -9, thud: -9, click: -12 }; // ElevenLabs-SFX sind voller als die synthetischen: etwas tiefer, Stimme bleibt vorn
const peakOf = (f) => +execFileSync("bash", ["-c", `ffmpeg -hide_banner -nostats -i "${f}" -af volumedetect -f null - 2>&1 | grep max_volume`], { encoding: "utf8" }).match(/(-?[\d.]+) dB/)[1];
const GAIN = Object.fromEntries(Object.keys(PEAK).map((k) => [k, +(PEAK[k] - peakOf(sfxFile(k))).toFixed(1)]));
const ROOM_LUFS_GAIN = 6; // Raumton (Rohdatei ca. -52 LUFS) leise unter der Sprache
const total = tl.totalSeconds;

const inputs = ["-i", voice, "-stream_loop", "-1", "-i", sfxFile("room")];
const filters = [
  `[0:a]loudnorm=I=-17:TP=-3:LRA=7,volume=${process.env.NOVOICE ? 0 : 1},adelay=${Math.round(tl.lead * 1000)}|${Math.round(tl.lead * 1000)},apad=whole_dur=${total}[vo]`,
  `[1:a]atrim=0:${total},volume=${ROOM_LUFS_GAIN}dB[room]`,
];
const labels = ["[vo]", "[room]"];
tl.sfx.forEach((s, i) => {
  inputs.push("-i", sfxFile(s.file));
  const ms = Math.round(s.at * 1000);
  filters.push(`[${i + 2}:a]volume=${GAIN[s.file]}dB,adelay=${ms}|${ms},apad=whole_dur=${total}[x${i}]`);
  labels.push(`[x${i}]`);
});
filters.push(`${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=longest,volume=7dB,alimiter=limit=0.7:level=disabled,apad=whole_dur=${total},atrim=0:${total}[m]`);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", filters.join(";"), "-map", "[m]", "-ar", "48000", "-ac", "2", out], { stdio: "inherit" });
console.log("Mix:", out, "SFX-Gain:", JSON.stringify(GAIN));
