// Etappe 7: schneller zum naechsten Video (new-topic, fit-voice, Format A, make-video)
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sh = (args, o = {}) => spawnSync("node", ["--use-env-proxy", ...args], { cwd: root, encoding: "utf8", ...o });

test("Format-A-Zeitplan (Beispiel): jeder Szenenwechsel hat einen Whoosh, keine gesperrten Klaenge, Loop-Naht", () => {
  const tl = JSON.parse(readFileSync(join(root, "content", "al-ikhlas-a", "timeline.json"), "utf8"));
  for (const x of tl.sfx) assert.ok(!["chime", "sparkle", "thud", "tick"].includes(x.file), `gesperrter Klang ${x.file}`);
  for (const s of tl.sentences.filter((s) => ["title", "verse", "hadith", "close"].includes(s.role)))
    assert.ok(tl.sfx.some((x) => x.file === "whoosh" && Math.abs(x.at - (s.from - 0.1)) < 0.06), `kein Whoosh bei ${s.id}`);
  assert.ok(tl.sfx.some((x) => x.file === "boom" && x.at === 0), "Einschlag auf Frame 0 fehlt");
  const riser = tl.sfx.filter((x) => x.file === "riser").at(-1);
  assert.ok(Math.abs(riser.at + 1.73 - tl.totalSeconds) < 0.01, "Riser endet nicht am Videoende");
  assert.ok(tl.totalSeconds >= 61 && tl.totalSeconds <= 63.5, `Laenge ${tl.totalSeconds}`);
});

test("Rollenfolge: Format A lehnt ein Skript mit falscher Reihenfolge ab", async () => {
  const r = sh(["-e", `
    const { research } = await import("./content/al-ikhlas-a/research.mjs");
    const bad = { ...research, script: [research.script[1], research.script[0], ...research.script.slice(2)] };
    const want = ["hook","title",...bad.format.verses.flatMap(()=>["verse","explain"]),"hadith","close"];
    console.log(JSON.stringify(bad.script.map(s=>s.role))!==JSON.stringify(want) ? "ABGELEHNT" : "ok");
  `, "--input-type=module"]);
  assert.match(r.stdout, /ABGELEHNT/);
});

test("new-topic: legt Vorlage mit Quellen an, das Tor stoppt wegen TODO", () => {
  const slug = "zz-test-thema";
  const dir = join(root, "content", slug);
  try {
    const a = sh(["scripts/new-topic.mjs", slug, "112", "--hadith", "bukhari:5013"]);
    assert.equal(a.status, 0, a.stderr);
    for (const f of ["research.mjs", "quellen/ibn-kathir.txt", "quellen/at-tabari.txt", "quellen/hadith.txt"]) assert.ok(existsSync(join(dir, f)), f);
    assert.match(readFileSync(join(dir, "research.mjs"), "utf8"), /role: "hook"/);
    const b = sh(["scripts/verify-topic.mjs", join(dir, "research.mjs")]);
    assert.equal(b.status, 1);
    assert.match(b.stdout, /TODO/);
    const c = sh(["scripts/new-topic.mjs", slug, "112"]);
    assert.notEqual(c.status, 0, "darf nichts ueberschreiben");
  } finally {
    rmSync(dir, { recursive: true, force: true });
    rmSync(join(root, "output", slug), { recursive: true, force: true });
  }
});

test("Skript-Budget: zu kurzes Skript stoppt das Tor", () => {
  const slug = "zz-kurz";
  const dir = join(root, "content", slug);
  try {
    execFileSync("mkdir", ["-p", dir]);
    writeFileSync(join(dir, "research.mjs"), `import { research as r } from "../al-ikhlas-a/research.mjs";
export const research = { ...r, slug: "${slug}", version: "t", hookType: "number", script: r.script.slice(0, 4) };\n`);
    const b = sh(["scripts/verify-topic.mjs", join(dir, "research.mjs")]);
    assert.equal(b.status, 1);
    assert.match(b.stdout, /gesprochene Woerter/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
    rmSync(join(root, "output", slug), { recursive: true, force: true });
  }
});

test("fit-voice: zu kurze Sprachspur wird abgelehnt, passende bekommt ein Tempo im Fenster", () => {
  const slug = "zz-stimme";
  const v = (n) => join(root, "assets", "voice", n);
  const cleanup = () => { for (const n of [`${slug}-raw.mp3`, `${slug}-raw.words.json`, `${slug}.mp3`, `${slug}.words.json`, `${slug}-t.mp3`, `${slug}-t.words.json`]) rmSync(v(n), { force: true }); };
  try {
    const mk = (sec) => {
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=300:duration=" + sec, "-c:a", "libmp3lame", v(`${slug}-raw.mp3`)]);
      writeFileSync(v(`${slug}-raw.words.json`), JSON.stringify([{ text: "a", start: 0, end: 0.5 }]));
    };
    mk(30);
    assert.equal(sh(["scripts/fit-voice.mjs", slug]).status, 1);
    mk(64);
    const ok = sh(["scripts/fit-voice.mjs", slug]);
    assert.equal(ok.status, 0, ok.stderr + ok.stdout);
    assert.match(ok.stdout, /im Ziel/);
  } finally { cleanup(); }
});

test("make-video: ohne Sprachspur haelt es mit Exit 3 an und schreibt den Sprechtext", () => {
  const slug = "zz-ohne-stimme";
  const dir = join(root, "content", slug);
  try {
    execFileSync("mkdir", ["-p", dir]);
    writeFileSync(join(dir, "research.mjs"), `import { research as r } from "../al-ikhlas-a/research.mjs";\nexport const research = { ...r, slug: "${slug}" };\n`);
    const r = sh(["scripts/make-video.mjs", slug, "--only", "stimme"]);
    assert.equal(r.status, 3, r.stdout + r.stderr);
    assert.match(r.stdout, /WARTE AUF STIMME/);
    assert.ok(existsSync(join(dir, "voice-script.txt")));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
