// Schneidet die ElevenLabs-SFX (eleven_text_to_sound_v3, assets/sfx/el/*.mp3) auf das Ereignis zu und legt sie als
// assets/sfx/<name>.wav ab. Fenster stammen aus silencedetect (-45 dB): Vorlauf-Stille weg, damit der Cue-Zeitpunkt = Einsatz ist.
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const W = { whoosh: [0.25, 1.0, 0.2], swish: [0.35, 0.63, 0.08], pop: [0, 0.12, 0.04], tick: [0, 0.14, 0.04], chime: [0.14, 2.5, 0.8], riser: [0.17, 1.9, 0.05], sparkle: [0, 1.25, 0.4], boom: [0.22, 5.0, 1.6], thud: [1.45, 2.03, 0.15] };
for (const [n, [a, b, fade]] of Object.entries(W)) {
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", String(a), "-to", String(b), "-i", join(root, "assets/sfx/el", `${n}.mp3`), // Eingangs-Seek: Zeitstempel starten bei 0, sonst greift afade falsch
    "-af", `afade=t=in:d=0.005,afade=t=out:st=${(b - a - fade).toFixed(3)}:d=${fade}`, "-ar", "48000", "-ac", "1", join(root, "assets/sfx", `${n}.wav`)]);
}
console.log("ElevenLabs-SFX fertig:", Object.keys(W).join(", "));
