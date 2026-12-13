import { test, before } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkMedia } from "../src/check/media.mjs";
import { sampleLayout, sceneFrames, analyzeLayout, glyphIssues } from "../src/check/layout.mjs";

const dir = mkdtempSync(join(tmpdir(), "e6-"));
const files = { good: join(dir, "good.mp4"), bad: join(dir, "bad.mp4"), loud: join(dir, "loud.mp4") };
const here = (p) => new URL(`../${p}`, import.meta.url).pathname;

// Test-Videos: 1080x1920 schwarz, H.264 + AAC; nur Dauer und Audio unterscheiden sich.
function make(out, seconds, audioFilter, audioSrc = "anoisesrc=color=pink:amplitude=0.5:seed=7") {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `color=c=black:s=1080x1920:r=30:d=${seconds}`, "-f", "lavfi", "-i", `${audioSrc}:d=${seconds}`, "-af", audioFilter, "-c:v", "libx264", "-preset", "ultrafast", "-crf", "40", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", out]);
}
before(() => {
  make(files.good, 62, "loudnorm=I=-16:TP=-4:LRA=11"); // Reserve fuer die AAC-Kodierung
  make(files.bad, 20, "volume=-40dB"); // zu kurz + zu leise
  make(files.loud, 62, "volume=14dB,alimiter=limit=1:level=disabled", "sine=f=220"); // uebersteuert
});

test("gutes Test-Video besteht die Medienpruefung", () => {
  const r = checkMedia(files.good);
  assert.deepEqual(r.issues, [], JSON.stringify(r.loudness));
  assert.ok(r.seconds >= 61 && r.seconds <= 63, `Dauer ${r.seconds}`);
});

test("zu kurzes und zu leises Test-Video wird korrekt gemeldet", () => {
  const r = checkMedia(files.bad);
  assert.ok(r.issues.some((i) => /ZU KURZ/.test(i)), r.issues.join("|"));
  assert.ok(r.issues.some((i) => /zu leise/.test(i)), r.issues.join("|"));
});

test("uebersteuertes Test-Video wird gemeldet", () => {
  const r = checkMedia(files.loud);
  assert.ok(r.issues.some((i) => /uebersteuert|zu laut/.test(i)), r.issues.join("|") + JSON.stringify(r.loudness));
});

test("Video ohne Audiospur wird gemeldet", () => {
  const f = join(dir, "mute.mp4");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "color=c=black:s=1080x1920:r=30:d=62", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "40", "-pix_fmt", "yuv420p", f]);
  assert.ok(checkMedia(f).issues.includes("Keine Audiospur"));
});

test("falsche Aufloesung wird gemeldet", () => {
  const f = join(dir, "wrong.mp4");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "color=c=black:s=720x1280:r=30:d=62", "-f", "lavfi", "-i", "anoisesrc=d=62", "-af", "loudnorm=I=-14:TP=-1.5", "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", f]);
  assert.ok(checkMedia(f).issues.some((i) => /720x1280/.test(i)));
});

test("Layout: Fix-Good besteht; Fix-Bad meldet Quellenzeile, Ueberlappung und Zonenverstoss", { timeout: 300000 }, async () => {
  const sc = JSON.parse(readFileSync(here("test/fixtures/scenes.json"), "utf8"));
  const frames = sceneFrames(sc.scenes, sc.fps);
  const good = await sampleLayout({ compositionId: "Fix-Good", frames });
  assert.deepEqual(analyzeLayout(good, sc.scenes, sc.fps), []);
  assert.deepEqual(glyphIssues(good), []);
  const bad = analyzeLayout(await sampleLayout({ compositionId: "Fix-Bad", frames }), sc.scenes, sc.fps);
  assert.ok(bad.some((i) => /keine sichtbare Quellenzeile/.test(i)), bad.join("|"));
  assert.ok(bad.some((i) => /Ueberlappung/.test(i)), bad.join("|"));
  assert.ok(bad.some((i) => /ausserhalb der Sicherheitszone/.test(i)), bad.join("|"));
});

test("Glyphen-Pruefung meldet fehlende Zeichen", () => {
  const boxes = [{ kind: "arabic", text: "قُلْ 中", opacity: 1 }, { kind: "text", text: "Allāh 🙂", opacity: 1 }];
  const r = glyphIssues([{ frame: 0, boxes }]);
  assert.equal(r.length, 2, r.join("|"));
  assert.deepEqual(glyphIssues([{ frame: 0, boxes: [{ kind: "arabic", text: "قُلْ هُوَ", opacity: 1 }] }]), []);
});

test("CLI: fehlerhaftes Video -> Exit-Code 1 und Auflistung", () => {
  const r = spawnSync("node", ["--use-env-proxy", here("scripts/check-video.mjs"), "--video", files.bad], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /ROT/);
  assert.match(r.stdout, /ZU KURZ/);
  const g = spawnSync("node", ["--use-env-proxy", here("scripts/check-video.mjs"), "--video", files.good], { encoding: "utf8" });
  assert.equal(g.status, 0, g.stdout);
  assert.match(g.stdout, /GRUEN/);
});

test("Klangkonzept: jeder Szenenwechsel hat einen Whoosh, jedes Schluesselwort einen Klang, Pegel hoerbar (Feedback 2026-12-13)", async () => {
  const { readFileSync, existsSync } = await import("node:fs");
  const f = new URL("../content/ikhlas/timeline.json", import.meta.url);
  if (!existsSync(f)) return;
  const tl = JSON.parse(readFileSync(f, "utf8"));
  for (const sid of ["s2", "s3", "s4", "s6", "s8", "s10", "s12", "s13"]) {
    const s = tl.sentences.find((x) => x.id === sid);
    assert.ok(tl.sfx.some((x) => x.file === "whoosh" && Math.abs(x.at - (s.from - 0.1)) < 0.06), `kein Whoosh bei ${sid}`);
  }
  for (const s of tl.sentences) for (const w of s.words) if (w.key) assert.ok(tl.sfx.some((x) => Math.abs(x.at - w.start) <= 0.25), `Schluesselwort "${w.text}" ohne Klang`);
  assert.ok(tl.sfx.length >= 60, `nur ${tl.sfx.length} Effekte`);
});
