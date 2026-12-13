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
const GAIN = { whoosh: -20, click: -18, thud: -14 }; // dB relativ zur normalisierten Sprache
const total = tl.totalSeconds;

const inputs = ["-i", voice, "-stream_loop", "-1", "-i", sfxFile("room")];
const filters = [
  `[0:a]loudnorm=I=-17:TP=-3:LRA=7,adelay=${Math.round(tl.lead * 1000)}|${Math.round(tl.lead * 1000)},apad=whole_dur=${total}[vo]`,
  `[1:a]atrim=0:${total},volume=-34dB[room]`,
];
const labels = ["[vo]", "[room]"];
tl.sfx.forEach((s, i) => {
  inputs.push("-i", sfxFile(s.file));
  const ms = Math.round(s.at * 1000);
  filters.push(`[${i + 2}:a]volume=${GAIN[s.file]}dB,adelay=${ms}|${ms},apad=whole_dur=${total}[x${i}]`);
  labels.push(`[x${i}]`);
});
filters.push(`${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=longest,volume=5dB,alimiter=limit=0.63:level=disabled,apad=whole_dur=${total},atrim=0:${total}[m]`);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", filters.join(";"), "-map", "[m]", "-ar", "48000", "-ac", "2", out], { stdio: "inherit" });
console.log("Mix:", out);
