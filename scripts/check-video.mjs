// Technische Pruefung (kein inhaltliches/aesthetisches Urteil).
//   node scripts/check-video.mjs --video out/x.mp4 [--composition Id --scenes scenes.json] [--no-pixels]
import { readFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkMedia } from "../src/check/media.mjs";
import { zoneReport, violations } from "../src/check/pixels.mjs";
import { sampleLayout, sceneFrames, analyzeLayout, glyphIssues } from "../src/check/layout.mjs";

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

export async function checkVideo({ video, composition, scenes, pixels = true }) {
  const report = { media: checkMedia(video), pixels: [], layout: [], glyphs: [] };
  if (pixels) {
    const dir = mkdtempSync(join(tmpdir(), "px-"));
    for (let t = 1; t < report.media.seconds - 0.5; t += 2) {
      const f = join(dir, `f${t}.png`);
      execFileSync("ffmpeg", ["-v", "error", "-ss", String(t), "-i", video, "-frames:v", "1", f]);
      report.pixels.push(...violations(zoneReport(f)).map((v) => `${t} s (Videobild): ${v}`));
    }
  }
  if (composition && scenes) {
    const sc = JSON.parse(readFileSync(scenes, "utf8"));
    const samples = await sampleLayout({ compositionId: composition, frames: sceneFrames(sc.scenes, sc.fps) });
    report.layout = analyzeLayout(samples, sc.scenes, sc.fps);
    report.glyphs = glyphIssues(samples);
  }
  report.loop = loopSeam(video);
  report.issues = [...report.media.issues, ...report.pixels, ...report.layout, ...report.glyphs, ...report.loop.issues];
  report.ok = report.issues.length === 0;
  return report;
}

if (process.argv[1]?.endsWith("check-video.mjs")) {
  const r = await checkVideo({ video: arg("video"), composition: arg("composition"), scenes: arg("scenes"), pixels: !flag("no-pixels") });
  console.log(`Dauer: ${r.media.seconds} s | ${r.media.width}x${r.media.height} | Lautheit: ${r.media.loudness ? `${r.media.loudness.lufs} LUFS, True Peak ${r.media.loudness.truePeak} dBTP` : "–"}`);
  for (const n of r.media.notes) console.log("Hinweis:", n);
  console.log(`Loop-Naht: Bilddifferenz ${r.loop.diff} (max ${LOOP_MAX_DIFF}), Ton Anfang ${r.loop.head} dB / Ende ${r.loop.tail} dB`);
  console.log(r.ok ? "TECHNISCHE PRUEFUNG: GRUEN" : "TECHNISCHE PRUEFUNG: ROT");
  for (const i of r.issues) console.log(" -", i);
  process.exit(r.ok ? 0 : 1);
}
