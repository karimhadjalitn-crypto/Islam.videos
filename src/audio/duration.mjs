import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const config = JSON.parse(readFileSync(join(root, "config", "config.json"), "utf8"));

export const audioSeconds = (file) =>
  parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }));

// Laenge gegen das Zielfenster (Video = Voiceover + Auslauf, siehe tailSeconds).
export const formatOf = (type = "A") => config.formats?.[type] ?? { duration: config.duration, wordBudget: config.wordBudget };

export function checkWindow(seconds, duration = config.duration) {
  const d = duration;
  const state = seconds < d.hardMin ? "ZU KURZ" : seconds > d.hardMax ? "ZU LANG" : seconds < d.targetMin || seconds > d.targetMax ? "innerhalb hart, ausserhalb Ziel" : "im Ziel";
  return { seconds: +seconds.toFixed(2), state, target: [d.targetMin, d.targetMax], hard: [d.hardMin, d.hardMax] };
}

if (process.argv[1] && process.argv[1].endsWith("duration.mjs") && process.argv[2]) {
  console.log(JSON.stringify(checkWindow(audioSeconds(process.argv[2])), null, 2));
}
