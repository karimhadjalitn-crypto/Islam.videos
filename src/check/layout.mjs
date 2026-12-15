import { join, dirname } from "node:path";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
// Muss mit src/theme.ts uebereinstimmen.
const CONTENT_DEFAULT = { x: 72, y: 220, w: 1080 - 72 - 156, h: 1920 - 220 - 440 };
export const CORE_CONTENT = { x: 140, y: 330, w: 1080 - 140 - 200, h: 1920 - 330 - 520 };
const TOL = 3;

// ---- Messung: rendert Stichproben-Frames im Browser und sammelt die Boxen aus dem LayoutReporter ----
export async function sampleLayout({ compositionId, frames, inputProps = {} }) {
  const { bundle } = await import("@remotion/bundler");
  const { openBrowser, renderStill, selectComposition } = await import("@remotion/renderer");
  const opts = existsSync("/opt/pw-browsers/chromium") ? { browserExecutable: "/opt/pw-browsers/chromium", chromeMode: "chrome-for-testing" } : {};
  const serveUrl = await bundle({ entryPoint: join(root, "src", "index.ts") });
  const browser = await openBrowser("chrome", { ...opts, logLevel: "error" });
  const props = { ...inputProps, layoutReport: true };
  const out = join(mkdtempSync(join(tmpdir(), "layout-")), "f.jpg");
  try {
    const composition = await selectComposition({ serveUrl, id: compositionId, inputProps: props, puppeteerInstance: browser, logLevel: "error" });
    const samples = [];
    for (const frame of frames) {
      const logs = [];
      await renderStill({ composition, serveUrl, output: out, frame, inputProps: props, puppeteerInstance: browser, imageFormat: "jpeg", overwrite: true, logLevel: "error", onBrowserLog: (l) => logs.push(l.text) });
      const line = logs.find((t) => t.startsWith("LAYOUT:"));
      if (!line) throw new Error(`Frame ${frame}: keine Layout-Meldung vom Browser`);
      samples.push(JSON.parse(line.slice(7)));
    }
    return samples;
  } finally {
    await browser.close({ silent: true });
  }
}

// Stichproben je Szene: 1 s nach Beginn (Einblendung vorbei), Mitte, kurz vor Ende.
export function sceneFrames(scenes, fps) {
  const set = new Set();
  for (const s of scenes) for (const t of [s.from + 1, (s.from + s.to) / 2, s.to - 0.3]) if (t > s.from && t < s.to) set.add(Math.round(t * fps));
  return [...set].sort((a, b) => a - b);
}

// ---- Auswertung (rein, ohne Browser) ----
const VISIBLE = 0.5;
const inter = (a, b) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 3 && h > 3 ? w * h : 0;
};

export function analyzeLayout(samples, scenes, fps, zone = CONTENT_DEFAULT) {
  const CONTENT = zone;
  const issues = [];
  for (const s of samples) {
    const sec = s.frame / fps;
    const vis = s.boxes.filter((b) => b.opacity >= VISIBLE && b.w > 0 && b.h > 0);
    for (const b of vis) {
      if (b.x < CONTENT.x - TOL || b.y < CONTENT.y - TOL || b.x + b.w > CONTENT.x + CONTENT.w + TOL || b.y + b.h > CONTENT.y + CONTENT.h + TOL)
        issues.push(`${sec.toFixed(1)} s: Text ausserhalb der Sicherheitszone: "${b.text.slice(0, 40)}"`);
    }
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++)
        if (inter(vis[i], vis[j])) issues.push(`${sec.toFixed(1)} s: Ueberlappung: "${vis[i].text.slice(0, 30)}" x "${vis[j].text.slice(0, 30)}"`);
    for (const sc of scenes) {
      if (!sc.religious || sec < sc.from + 1 || sec > sc.to - 0.2) continue;
      if (!vis.some((b) => b.kind === "source")) issues.push(`${sec.toFixed(1)} s: Szene "${sc.id}" hat religioesen Inhalt, aber keine sichtbare Quellenzeile`);
    }
  }
  return [...new Set(issues)];
}

// ---- Glyphen: jedes gerenderte Zeichen muss in der Schrift vorhanden sein ----
const fontFile = (n) => join(root, "public", "fonts", n);
const arabicFont = () => fontkit.openSync(fontFile("amiri-quran-arabic-400-normal.woff2"));
const latinFonts = () =>
  ["cormorant-garamond-latin-500-italic", "cormorant-garamond-latin-ext-500-italic", "cormorant-garamond-latin-600-normal", "cormorant-garamond-latin-ext-600-normal", "inter-latin-500-normal", "inter-latin-ext-500-normal", "inter-latin-700-normal", "inter-latin-ext-700-normal"].map((n) =>
    fontkit.openSync(fontFile(n + ".woff2")),
  );

export function glyphIssues(samples) {
  const ar = arabicFont();
  const la = latinFonts();
  const bad = new Map();
  for (const s of samples)
    for (const b of s.boxes) {
      const fonts = b.kind === "arabic" ? [ar] : la;
      for (const ch of b.text) {
        const cp = ch.codePointAt(0);
        if (/\s/.test(ch) || fonts.some((f) => f.hasGlyphForCodePoint(cp))) continue;
        bad.set(cp, b.text.slice(0, 30));
      }
    }
  return [...bad].map(([cp, ctx]) => `Fehlende Glyphe U+${cp.toString(16).toUpperCase()} in "${ctx}"`);
}
