import type React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const back = Easing.bezier(0.34, 1.56, 0.64, 1); // leichtes Ueberschwingen
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const lin = (x: number) => x;

// Rampe von a bis b (Sekunden) auf o0..o1
export const r = (t: number, a: number, b: number, o0 = 0, o1 = 1, e: (x: number) => number = ease) =>
  b <= a ? (t >= a ? o1 : o0) : interpolate(t, [a, b], [o0, o1], { ...clamp, easing: e });
// Filter nur setzen, solange er wirkt (blur(0px) verursacht Render-Aussetzer)
export const blur = (px: number) => (px > 0.05 ? `blur(${px.toFixed(2)}px)` : "none");
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };

// Auftritt eines Elements zum Zeitpunkt `at`: Skalierung, Unschaerfe, Versatz. at <= 0: von Anfang an voll da.
export type PopOpts = { dur?: number; scale?: number; y?: number; x?: number; blurPx?: number; slam?: boolean };
export const pop = (t: number, at: number, o: PopOpts = {}): React.CSSProperties => {
  const dur = o.dur ?? (o.slam ? 0.2 : 0.28);
  const e = at <= 0 ? 1 : r(t, at - 0.03, at - 0.03 + dur, 0, 1, o.slam ? back : ease);
  const op = at <= 0 ? 1 : r(t, at - 0.03, at + 0.05, 0, 1, lin);
  const s0 = o.scale ?? (o.slam ? 2.4 : 1.35);
  return {
    opacity: op,
    scale: String(s0 + (1 - s0) * e),
    translate: `${(1 - e) * (o.x ?? 0)}px ${(1 - e) * (o.y ?? 34)}px`,
    filter: blur((1 - e) * (o.blurPx ?? (o.slam ? 16 : 10))),
  };
};
