import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const read = (p) => readFileSync(join(root, p), "utf8");

test("config laedt und hat Platzhalter-Handle und Laengenfenster", () => {
  const c = JSON.parse(read("config/config.json"));
  assert.equal(c.channel.handle, "@HANDLE");
  assert.equal(c.video.width, 1080);
  assert.equal(c.video.height, 1920);
  assert.ok(c.duration.hardMin < c.duration.targetMin);
  assert.ok(c.duration.targetMax < c.duration.hardMax);
});

test(".gitignore schuetzt .env und Schluesseldateien", () => {
  const g = read(".gitignore").split(/\r?\n/);
  for (const p of [".env", ".env.*", "*.key", "node_modules/"]) assert.ok(g.includes(p), p);
});

test("kein Schluessel/Token im Repo (Muster-Scan)", () => {
  const skip = new Set([".git", "node_modules", "out", ".remotion"]);
  const pat = [/sk_[a-f0-9]{32,}/i, /xi-api-key\s*[:=]\s*['"]?[A-Za-z0-9]{16,}/i, /ELEVEN(LABS)?_API_KEY\s*=\s*\S{8,}/i];
  const hits = [];
  const walk = (d) => {
    for (const n of readdirSync(d)) {
      if (skip.has(n)) continue;
      const f = join(d, n);
      if (statSync(f).isDirectory()) walk(f);
      else if (!/\.(png|jpg|mp3|mp4|woff2?|ttf|otf)$/i.test(n) && n !== "etappe1.test.mjs") {
        const t = readFileSync(f, "utf8");
        if (pat.some((p) => p.test(t))) hits.push(relative(root, f));
      }
    }
  };
  walk(root);
  assert.deepEqual(hits, []);
});
