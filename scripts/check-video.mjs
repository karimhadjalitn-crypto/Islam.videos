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
  report.issues = [...report.media.issues, ...report.pixels, ...report.layout, ...report.glyphs];
  report.ok = report.issues.length === 0;
  return report;
}

if (process.argv[1]?.endsWith("check-video.mjs")) {
  const r = await checkVideo({ video: arg("video"), composition: arg("composition"), scenes: arg("scenes"), pixels: !flag("no-pixels") });
  console.log(`Dauer: ${r.media.seconds} s | ${r.media.width}x${r.media.height} | Lautheit: ${r.media.loudness ? `${r.media.loudness.lufs} LUFS, True Peak ${r.media.loudness.truePeak} dBTP` : "–"}`);
  for (const n of r.media.notes) console.log("Hinweis:", n);
  console.log(r.ok ? "TECHNISCHE PRUEFUNG: GRUEN" : "TECHNISCHE PRUEFUNG: ROT");
  for (const i of r.issues) console.log(" -", i);
  process.exit(r.ok ? 0 : 1);
}
