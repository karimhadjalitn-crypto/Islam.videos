// Schneidet aus den rohen ElevenLabs-SFX (assets/sfx/raw) die fertigen Bausteine in assets/sfx/.
// Ereignis-Fenster stammen aus der Stille-Analyse der Rohdateien (silencedetect -45 dB).
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const raw = (n) => join(root, "assets", "sfx", "raw", `${n}.mp3`);
const out = (n) => join(root, "assets", "sfx", `${n}.wav`);
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const cut = (name, from, to, fade) =>
  ff(["-i", raw(name), "-ss", String(from), "-to", String(to), "-af", `afade=t=in:d=0.01,afade=t=out:st=${(to - from - fade).toFixed(3)}:d=${fade}`, "-ar", "48000", "-ac", "1", out(name)]);

cut("whoosh", 0.3, 1.6, 0.25);
cut("click", 0, 0.14, 0.03);
cut("thud", 0, 1.4, 0.35);

// Raumton: 1-s-Schnipsel, 12 Mal mit 0,2-s-Ueberblendung aneinandergesetzt (~10 s), Remotion loopt ihn.
const n = 12;
const inputs = Array.from({ length: n }, () => ["-i", raw("room")]).flat();
let chain = "";
let last = "[0]";
for (let i = 1; i < n; i++) {
  const tag = i === n - 1 ? "" : `[x${i}]`;
  chain += `${last}[${i}]acrossfade=d=0.2:c1=tri:c2=tri${tag};`;
  last = `[x${i}]`;
}
ff([...inputs, "-filter_complex", chain.slice(0, -1), "-ar", "48000", "-ac", "1", out("room")]);
console.log("SFX fertig:", ["whoosh", "click", "thud", "room"].map((x) => `${x}.wav`).join(", "));
