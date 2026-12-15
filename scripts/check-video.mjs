// Technische Pruefung (kein inhaltliches/aesthetisches Urteil).
//   node scripts/check-video.mjs --video out/x.mp4 [--composition Id --scenes scenes.json [--props props.json]] [--format A|B] [--no-pixels]
import { readFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkMedia } from "../src/check/media.mjs";
import { zoneReport, violations, CORE_ZONE } from "../src/check/pixels.mjs";
import { sampleLayout, sceneFrames, analyzeLayout, glyphIssues, CORE_CONTENT } from "../src/check/layout.mjs";

const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : undefined; };
const flag = (n) => process.argv.includes(`--${n}`);

// Loop-Naht (Feedback v3): letztes und erstes Bild duerfen sich kaum unterscheiden, Ton am Ende/Anfang nicht stumm.
export const LOOP_MAX_DIFF = 6; // mittlere Helligkeitsdifferenz (0-255)
export function loopSeam(video) {
  const dir = mkdtempSync(join(tmpdir(), "loop-"));
  const a = join(dir, "first.png"), b = join(dir, "last.png");
  execFileSync("ffmpeg", ["-v", "error", "-i", video, "-frames:v", "1", a]);
  execFileSync("ffmpeg", ["-v", "error", "-sseof", "-0.1", "-i", video, "-update", "1", "-frames:v", "99", b]);
  const out = execFileSync("bash", ["-c", `ffmpeg -hide_banner -i "${a}" -i "${b}" -filter_complex "blend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG" -f null - 2>&1 | grep YAVG | tail -1`], { encoding: "utf8" });
  const diff = parseFloat(out.split("=").pop());
  const vol = (args) => parseFloat(execFileSync("bash", ["-c", `ffmpeg -hide_banner ${args} -i "${video}" -t 0.15 -vn -af volumedetect -f null - 2>&1 | grep mean_volume`], { encoding: "utf8" }).match(/(-?[\d.]+) dB/)?.[1] ?? "-91");
  const head = vol(""), tail = vol("-sseof -0.15");
  const issues = [];
  if (!(diff <= LOOP_MAX_DIFF)) issues.push(`Loop-Naht: erstes und letztes Bild unterscheiden sich zu stark (Differenz ${diff}, max ${LOOP_MAX_DIFF})`);
  if (head < -70 || tail < -70) issues.push(`Loop-Naht: Ton am Anfang (${head} dB) oder Ende (${tail} dB) ist stumm`);
  return { diff, head, tail, issues };
}

// Flacker-Test: Einzelbilder, die sich von beiden Nachbarn stark unterscheiden, obwohl die Nachbarn gleich sind (Render-Aussetzer).
export function flickerFrames(video) {
  const w = 135, h = 240;
  const buf = execFileSync("ffmpeg", ["-v", "error", "-i", video, "-vf", `scale=${w}:${h},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 1 << 30 });
  const n = Math.floor(buf.length / (w * h));
  const diff = (i, j) => { let s = 0; for (let k = 0; k < w * h; k++) s += Math.abs(buf[i * w * h + k] - buf[j * w * h + k]); return s / (w * h); };
  const bad = [];
  for (let i = 1; i < n - 1; i++) {
    const a = diff(i, i - 1), b = diff(i, i + 1);
    if (Math.min(a, b) > 0.4 && diff(i - 1, i + 1) < 0.5 * Math.min(a, b)) bad.push(i);
  }
  return bad;
}

export async function checkVideo({ video, composition, scenes, pixels = true, inputProps = {}, format }) {
  const core = composition === "Video-figur"; // Figuren-Videos: zentraler Kern statt der breiten TikTok-Sicherheitszone
  const report = { media: checkMedia(video, format), pixels: [], layout: [], glyphs: [] };
  if (pixels) {
    const dir = mkdtempSync(join(tmpdir(), "px-"));
    for (let t = 1; t < report.media.seconds - 0.5; t += 2) {
      const f = join(dir, `f${t}.png`);
      execFileSync("ffmpeg", ["-v", "error", "-ss", String(t), "-i", video, "-frames:v", "1", f]);
      report.pixels.push(...violations(zoneReport(f, core ? CORE_ZONE : undefined)).map((v) => `${t} s (Videobild): ${v}`));
    }
  }
  if (composition && scenes) {
    const sc = JSON.parse(readFileSync(scenes, "utf8"));
    const samples = await sampleLayout({ compositionId: composition, frames: sceneFrames(sc.scenes, sc.fps), inputProps });
    report.layout = analyzeLayout(samples, sc.scenes, sc.fps, core ? CORE_CONTENT : undefined);
    report.glyphs = glyphIssues(samples);
  }
  report.loop = loopSeam(video);
  report.flicker = flickerFrames(video);
  if (report.flicker.length) report.loop.issues.push(`Flackern: ${report.flicker.length} Einzelbild-Ausreisser (Frames ${report.flicker.slice(0, 8).join(", ")}), Render-Aussetzer`);
  report.issues = [...report.media.issues, ...report.pixels, ...report.layout, ...report.glyphs, ...report.loop.issues];
  report.ok = report.issues.length === 0;
  return report;
}

if (process.argv[1]?.endsWith("check-video.mjs")) {
  const r = await checkVideo({ video: arg("video"), composition: arg("composition"), scenes: arg("scenes"), pixels: !flag("no-pixels"), format: arg("format"), inputProps: arg("props") ? JSON.parse(readFileSync(arg("props"), "utf8")) : {} });
  console.log(`Dauer: ${r.media.seconds} s | ${r.media.width}x${r.media.height} | Lautheit: ${r.media.loudness ? `${r.media.loudness.lufs} LUFS, True Peak ${r.media.loudness.truePeak} dBTP` : "–"}`);
  for (const n of r.media.notes) console.log("Hinweis:", n);
  console.log(`Loop-Naht: Bilddifferenz ${r.loop.diff} (max ${LOOP_MAX_DIFF}), Ton Anfang ${r.loop.head} dB / Ende ${r.loop.tail} dB`);
  console.log(`Flacker-Test: ${r.flicker.length} Ausreisser`);
  console.log(r.ok ? "TECHNISCHE PRUEFUNG: GRUEN" : "TECHNISCHE PRUEFUNG: ROT");
  for (const i of r.issues) console.log(" -", i);
  process.exit(r.ok ? 0 : 1);
}
