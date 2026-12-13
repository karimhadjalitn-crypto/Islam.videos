// Rendert je Baustein einen Test-Frame nach out/stills/ (Chromium aus der Cloud-Umgebung, falls vorhanden).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const FRAMES = { "Test-WordReveal": 60, "Test-VersePanel": 100, "Test-SourceLine": 30, "Test-Counter": 60, "Test-Diagram": 90, "Test-EndCard": 120 };
export const stillPath = (id) => join(root, "out", "stills", `${id}.png`);

export function renderTestFrames(ids = Object.keys(FRAMES)) {
  mkdirSync(join(root, "out", "stills"), { recursive: true });
  const browser = existsSync("/opt/pw-browsers/chromium") ? ["--browser-executable=/opt/pw-browsers/chromium", "--chrome-mode=chrome-for-testing"] : [];
  for (const id of ids)
    execFileSync("npx", ["remotion", "still", "src/index.ts", id, stillPath(id), `--frame=${FRAMES[id]}`, "--log=error", ...browser], { cwd: root, stdio: "pipe" });
}

if (process.argv[1]?.endsWith("render-test-frames.mjs")) renderTestFrames();
