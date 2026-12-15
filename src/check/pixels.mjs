import { execFileSync } from "node:child_process";

export const W = 1080;
export const H = 1920;
// Muss mit src/theme.ts uebereinstimmen (SAFE).
export const SAFE = { top: 220, bottom: 440, left: 72, right: 156 };
const SAFE_DEFAULT = SAFE;
// Figuren-Videos: zentraler Kern (Karim 2026-12-15), Mitte x 510. Muss mit CORE in src/VideoF.tsx uebereinstimmen.
export const CORE_ZONE = { top: 330, bottom: 520, left: 140, right: 200 };
const TEXT_LUMA = 60; // Hintergrund/Schimmer liegt unter ~30, Text deutlich darueber
const NOISE = 25; // bis zu 25 helle Pixel je Zone gelten als Anti-Aliasing-Ueberhang kursiver Glyphen, nicht als Text

// Liest ein PNG/JPG als 8-bit-Graubild (ffmpeg), gibt {w,h,data} zurueck.
export function grayImage(file) {
  const data = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-vf", `scale=${W}:${H}`, "-f", "rawvideo", "-pix_fmt", "gray", "-"], { maxBuffer: 64 * 1024 * 1024 });
  return { w: W, h: H, data };
}

// Zaehlt helle (Text-)Pixel in den verbotenen Raendern und im Inhaltsbereich.
export function zoneReport(file, SAFE = SAFE_DEFAULT) {
  const { data } = grayImage(file);
  const r = { top: 0, bottom: 0, left: 0, right: 0, content: 0 };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (data[y * W + x] < TEXT_LUMA) continue;
      if (y < SAFE.top) r.top++;
      else if (y >= H - SAFE.bottom) r.bottom++;
      else if (x < SAFE.left) r.left++;
      else if (x >= W - SAFE.right) r.right++;
      else r.content++;
    }
  }
  return r;
}

export const violations = (r) => ["top", "bottom", "left", "right"].filter((k) => r[k] > NOISE).map((k) => `${k}: ${r[k]} helle Pixel in der Sicherheitszone`);
