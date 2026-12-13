import { execFileSync, spawnSync } from "node:child_process";
import { checkWindow, formatOf } from "../audio/duration.mjs";

const LOUD_MIN = -18; // LUFS: darunter "zu leise" (Plattform-Ziel ca. -14)
const LOUD_MAX = -10; // darueber "zu laut"
const TRUE_PEAK_MAX = -1; // dBTP: darueber uebersteuert/clip-gefaehrdet

export function loudness(file) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-vn", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const t = r.stderr.slice(r.stderr.lastIndexOf("Summary:"));
  const i = t.match(/I:\s+(-?[\d.]+) LUFS/);
  const p = t.match(/True peak:\s+Peak:\s+(-?[\d.]+) dBFS/);
  return i && p ? { lufs: parseFloat(i[1]), truePeak: parseFloat(p[1]) } : null;
}

export function checkMedia(file, format) {
  const j = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", file], { encoding: "utf8" }));
  const issues = [];
  const notes = [];
  const v = j.streams.find((s) => s.codec_type === "video");
  const a = j.streams.find((s) => s.codec_type === "audio");
  const seconds = parseFloat(j.format.duration);

  const win = checkWindow(seconds, formatOf(format).duration);
  if (win.state === "ZU KURZ" || win.state === "ZU LANG") issues.push(`Dauer ${win.seconds} s ist ${win.state} (hartes Fenster ${win.hard[0]}–${win.hard[1]} s)`);
  else if (win.state !== "im Ziel") notes.push(`Dauer ${win.seconds} s liegt im harten Fenster, aber ausserhalb des Ziels ${win.target[0]}–${win.target[1]} s`);

  if (!v) issues.push("Keine Videospur");
  else {
    if (v.width !== 1080 || v.height !== 1920) issues.push(`Aufloesung ${v.width}x${v.height} statt 1080x1920`);
    if (v.codec_name !== "h264") issues.push(`Videocodec ${v.codec_name} statt h264`);
  }
  let loud = null;
  if (!a) issues.push("Keine Audiospur");
  else {
    if (a.codec_name !== "aac") issues.push(`Audiocodec ${a.codec_name} statt aac`);
    loud = loudness(file);
    if (!loud) issues.push("Lautheit nicht messbar");
    else {
      if (loud.lufs < LOUD_MIN) issues.push(`Audio zu leise: ${loud.lufs} LUFS (Ziel ca. -14, Grenze ${LOUD_MIN})`);
      if (loud.lufs > LOUD_MAX) issues.push(`Audio zu laut: ${loud.lufs} LUFS (Grenze ${LOUD_MAX})`);
      if (loud.truePeak > TRUE_PEAK_MAX) issues.push(`Audio uebersteuert: True Peak ${loud.truePeak} dBTP (Grenze ${TRUE_PEAK_MAX})`);
    }
  }
  return { seconds: win.seconds, width: v?.width, height: v?.height, loudness: loud, issues, notes };
}
