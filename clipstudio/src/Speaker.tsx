// Das Rednerbild: ein durchgehendes Video, dessen Rahmen zwischen Zustaenden (gross, klein, verborgen ...) gleitet.
import React from "react";
import { OffthreadVideo, staticFile } from "remotion";
import { C, F } from "./theme";
import { r, inOut, blur } from "./lib";

export type SpeakerState = "hero" | "pip" | "tile" | "small" | "hidden";
type Rect = { x: number; y: number; w: number; h: number; o: number; rx: number; s: number };
const STATES: Record<Exclude<SpeakerState, "hidden">, Rect> = {
  hero: { x: 72, y: 236, w: 852, h: 480, o: 1, rx: 0, s: 1 },
  pip: { x: 664, y: 236, w: 256, h: 144, o: 1, rx: 0, s: 1 },
  tile: { x: 330, y: 1060, w: 420, h: 236, o: 1, rx: 0, s: 1 },
  small: { x: 210, y: 520, w: 660, h: 371, o: 1, rx: 0, s: 1 },
};
const mix = (a: Rect, b: Rect, k: number): Rect => ({
  x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k,
  o: a.o + (b.o - a.o) * k, rx: a.rx + (b.rx - a.rx) * k, s: a.s + (b.s - a.s) * k,
});

export const Speaker: React.FC<{ t: number; keys: { t: number; s: SpeakerState; dur?: number; tilt?: number }[]; src: string; name: string; accent: string }> = ({ t, keys, src, name, accent }) => {
  let rect: Rect = { ...STATES.hero };
  let last: Rect = { ...STATES.hero };
  for (const k of keys) {
    if (k.t > t) break;
    const target: Rect = k.s === "hidden" ? { ...last, o: 0, s: 0.82, rx: last.rx + (k.tilt ?? 0) } : { ...STATES[k.s], rx: k.tilt ?? 0 };
    const kk = r(t, k.t, k.t + (k.dur ?? 0.45), 0, 1, inOut);
    rect = mix(rect, target, kk);
    if (k.s !== "hidden") last = target;
  }
  if (rect.o < 0.01) return null;
  const hiddenBlur = (1 - rect.o) * 18;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, perspective: 1400, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, opacity: rect.o,
          transform: `rotateX(${rect.rx}deg) scale(${rect.s})`, transformOrigin: "50% 50%", filter: blur(hiddenBlur),
          borderRadius: Math.min(28, rect.w * 0.06), overflow: "hidden", boxSizing: "border-box",
          border: `3px solid ${C.white}`, outline: `2px solid ${accent}55`, boxShadow: "0 30px 70px rgba(14,26,36,0.28)",
        }}
      >
        <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div
          style={{
            position: "absolute", left: rect.w * 0.035, bottom: rect.w * 0.035, padding: `${Math.max(4, rect.w * 0.009)}px ${Math.max(8, rect.w * 0.018)}px`,
            borderRadius: 999, background: "rgba(255,255,255,0.88)", color: C.text, fontFamily: F.display, fontWeight: 800,
            fontSize: Math.max(12, rect.w * 0.026), letterSpacing: Math.max(1, rect.w * 0.005), whiteSpace: "nowrap",
          }}
        >
          {name}
        </div>
      </div>
    </div>
  );
};
void C;
