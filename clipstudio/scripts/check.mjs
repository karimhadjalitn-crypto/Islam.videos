// Technische Pruefung fuer Clip-Studio-Videos (kein aesthetisches Urteil).
import { mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const sh = (c) => execFileSync("bash", ["-c", c], { encoding: "utf8", maxBuffer: 1 << 26 });
export function checkClip(video) {
  const issues = [];
  const j = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", video], { encoding: "utf8" }));
  const v = j.streams.find((s) => s.codec_type === "video"), a = j.streams.find((s) => s.codec_type === "audio");
  const sec = parseFloat(j.format.duration);
  if (!v || v.width !== 1080 || v.height !== 1920) issues.push("Bild nicht 1080x1920");
  if (!a) issues.push("keine Tonspur");
  if (sec < 10 || sec > 90) issues.push(`Dauer ${sec} s ausserhalb 10-90 s`);
  const lufs = parseFloat(sh(`ffmpeg -hide_banner -nostats -i "${video}" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness" | grep " I:" | tail -1`).match(/-?[\d.]+/)?.[0] ?? "NaN");
  if (!(lufs > -20 && lufs < -10)) issues.push(`Lautheit ${lufs} LUFS ausserhalb -20..-10`);
  // Loop-Naht: erstes und letztes Bild fast gleich
  const dir = mkdtempSync(join(tmpdir(), "loop-")), A = join(dir, "a.png"), B = join(dir, "b.png");
  execFileSync("ffmpeg", ["-v", "error", "-i", video, "-frames:v", "1", A]);
  execFileSync("ffmpeg", ["-v", "error", "-sseof", "-0.1", "-i", video, "-update", "1", "-frames:v", "99", B]);
  const diff = parseFloat(sh(`ffmpeg -hide_banner -i "${A}" -i "${B}" -filter_complex "blend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG" -f null - 2>&1 | grep YAVG | tail -1`).split("=").pop());
  if (!(diff <= 6)) issues.push(`Loop-Naht: Bilddifferenz ${diff} (max 6)`);
  // Flackern: Einzelbilder, die von beiden (unter sich gleichen) Nachbarn stark abweichen
  const w = 135, h = 240;
  const buf = execFileSync("ffmpeg", ["-v", "error", "-i", video, "-vf", `scale=${w}:${h},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 1 << 30 });
  const n = Math.floor(buf.length / (w * h));
  const d = (i, k) => { let s = 0; for (let q = 0; q < w * h; q++) s += Math.abs(buf[i * w * h + q] - buf[k * w * h + q]); return s / (w * h); };
  const bad = [];
  for (let i = 1; i < n - 1; i++) { const x = d(i, i - 1), y = d(i, i + 1); if (Math.min(x, y) > 0.4 && d(i - 1, i + 1) < 0.5 * Math.min(x, y)) bad.push(i); }
  if (bad.length) issues.push(`Flackern: ${bad.length} Einzelbild-Ausreisser (Frames ${bad.slice(0, 10).join(", ")})`);
  console.log(`Dauer ${sec.toFixed(2)} s | ${v?.width}x${v?.height} | ${lufs} LUFS | Loop-Naht ${diff} | Flackern ${bad.length}`);
  console.log(issues.length ? "PRUEFUNG: ROT" : "PRUEFUNG: GRUEN");
  for (const i of issues) console.log(" -", i);
  return { ok: issues.length === 0, issues, bad };
}
if (process.argv[1]?.endsWith("check.mjs") && process.argv[2]) process.exit(checkClip(process.argv[2]).ok ? 0 : 1);
