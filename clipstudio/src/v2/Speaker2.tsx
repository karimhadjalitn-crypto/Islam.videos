// Rednerbild in Stil v2: je Szene eine feste Darstellung (Rahmen, klein, Band ueber die volle Breite, im Monitor).
// Kein Gleiten quer durchs Bild: Szenenwechsel sind harte Schnitte, das Bild setzt sich nur kurz (Skalierung 1,03 -> 1).
import React from "react";
import { OffthreadVideo, staticFile } from "remotion";
import { K, FONT, SERIF, CoreCtx, RahmenCtx } from "./theme2";
import { r, lin, inOut } from "../lib";

export type Mode = "frame" | "small" | "band" | "tv" | "hidden";
const RECT: Record<Exclude<Mode, "hidden">, { x: number; y: number; w: number; h: number; rad: number }> = {
  frame: { x: 96, y: 210, w: 888, h: 500, rad: 14 },
  small: { x: 96, y: 230, w: 440, h: 248, rad: 10 },
  band: { x: 0, y: 250, w: 1080, h: 608, rad: 0 },
  tv: { x: 196, y: 262, w: 688, h: 387, rad: 18 },
};

// Gezeichneter Monitor um das Bild (Linien-Grafik, zeichnet sich beim Szenenstart)
const Monitor: React.FC<{ k: number }> = ({ k }) => {
  const d = (len: number, i: number) => ({ pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - Math.max(0, Math.min(1, k * 1.6 - i * 0.3)) });
  return (
    <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 0 }}>
      <g fill="none" stroke={K.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
        <rect x={150} y={216} width={780} height={482} rx={38} fill={K.white} {...d(1, 0)} />
        <rect x={190} y={256} width={700} height={399} rx={22} {...d(1, 1)} />
        <path d="M470 698 l-22 78 h184 l-22 -78" {...d(1, 2)} />
        <path d="M400 776 h280" {...d(1, 3)} />
      </g>
    </svg>
  );
};

export const Speaker2: React.FC<{ t: number; mode: Mode; from: number; to: number; src: string; name?: string; ink: string; grade?: "dark" | "light" }> = ({ t, mode, from, to, src, name, ink, grade }) => {
  if (mode === "hidden") return null;
  const core = React.useContext(CoreCtx);
  const rahmen = React.useContext(RahmenCtx);
  const R0 = !core ? RECT[mode] : mode === "band" ? { ...RECT.band, x: 96, w: 888, rad: 14 } : mode === "frame" ? { ...RECT.frame, y: 250, h: 600 } : mode === "small" ? { ...RECT.small, x: 302, w: 476, h: 268 } : RECT[mode]; // im Kern: kleiner Rahmen etwas groesser, kein Rand-zu-Rand-Band // im Kern kein Rand-zu-Rand-Band (rechts liegt TikTok-Oberflaeche)
  const R = rahmen === "leuchten" && mode === "frame" ? { ...R0, x: 20, w: 1100, h: 640, y: 440, rad: 44 } : (rahmen === "rund" || rahmen === "rundglow") && mode !== "tv" ? { ...R0, rad: 44 } : R0;
  const settle = from === 0 && rahmen === "leuchten" ? r(t, 0, 0.5, 1.12, 1) : r(t, from, from + 0.45, 1.03, 1); // Start: Einzoom, Frame 0 nicht ruhig (Karim, 2026-12-17)
  const push = mode === "band" ? r(t, from, to, 1, 1.06, inOut) : 1; // langsamer Zoom im Band
  const tvK = r(t, from - 0.05, from + 0.6, 0, 1, inOut);
  const nameOp = name ? r(t, 0.25, 0.6, 0, 1, lin) * r(t, 2.6, 3.0, 1, 0, lin) : 0;
  return (
    <>
      {mode === "tv" && <Monitor k={tvK} />}
      {rahmen && (mode === "frame" || mode === "small" || mode === "band") && (() => {
        const sc = String(settle);
        if (rahmen === "ecken") {
          const o = 18, L = 64, w = 6, c = (st: React.CSSProperties) => <div style={{ position: "absolute", width: L, height: L, borderColor: "#fff", borderStyle: "solid", borderWidth: 0, ...st }} />;
          return <div style={{ position: "absolute", left: R.x - o, top: R.y - o, width: R.w + 2 * o, height: R.h + 2 * o, scale: sc }}>
            {c({ left: 0, top: 0, borderTopWidth: w, borderLeftWidth: w })}{c({ right: 0, top: 0, borderTopWidth: w, borderRightWidth: w })}
            {c({ left: 0, bottom: 0, borderBottomWidth: w, borderLeftWidth: w })}{c({ right: 0, bottom: 0, borderBottomWidth: w, borderRightWidth: w })}
          </div>;
        }
        const gl = <div style={{ position: "absolute", left: R.x, top: R.y, width: R.w, height: R.h, borderRadius: R.rad, boxShadow: "0 0 70px 6px rgba(255,255,255,0.30), 0 0 200px 20px rgba(255,255,255,0.12)", scale: sc }} />;
        if (rahmen === "leuchten") return <div style={{ position: "absolute", left: R.x, top: R.y, width: R.w, height: R.h, borderRadius: R.rad, background: "#fff", opacity: 0.55, boxShadow: "0 0 90px 30px rgba(255,255,255,0.55), 0 0 260px 70px rgba(255,255,255,0.28)", scale: sc }} />;
        if (rahmen === "glow") return <div style={{ position: "absolute", left: R.x, top: R.y, width: R.w, height: R.h, borderRadius: R.rad, boxShadow: "0 0 70px 6px rgba(255,255,255,0.30), 0 0 200px 20px rgba(255,255,255,0.12)", scale: sc }} />;
        if (rahmen === "foto") return <div style={{ position: "absolute", left: R.x - 16, top: R.y - 16, width: R.w + 32, height: R.h + 16 + 64, background: "#fff", borderRadius: 8, scale: sc }} />;
        const d = rahmen === "gap" || rahmen === "rund" || rahmen === "rundglow" ? (rahmen === "gap" ? 16 : 14) : 0, wdt = rahmen === "thick" ? 8 : 3;
        const line = <div style={{ position: "absolute", left: R.x - d - wdt, top: R.y - d - wdt, width: R.w + 2 * (d + wdt), height: R.h + 2 * (d + wdt), borderRadius: R.rad + d + wdt, border: `${wdt}px solid #fff`, boxSizing: "border-box", scale: sc }} />;
        return rahmen === "rundglow" ? <>{gl}{line}</> : line;
      })()}
      <div style={{ position: "absolute", left: R.x, top: R.y, width: R.w, height: R.h, borderRadius: R.rad, overflow: "hidden", scale: String(settle), opacity: mode === "tv" ? r(t, from + 0.15, from + 0.4, 0, 1, lin) : 1, boxShadow: rahmen === "leuchten" ? "none" : mode === "frame" || mode === "small" ? (grade === "dark" ? "0 40px 110px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.07)" : grade ? "0 36px 90px rgba(30,26,20,0.22)" : "0 22px 50px rgba(16,21,34,0.16)") : "none" }}>
        <div style={{ width: "100%", height: "100%", scale: String(push) }}>
          <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover", }} /* Rednerbild bleibt original (Karim, 2026-12-15: nur Hintergrund dunkel, nicht das Video) */ />
        </div>
      </div>
      {nameOp > 0 && (
        <div style={{ position: "absolute", left: R.x, top: R.y + R.h + 22, display: "flex", alignItems: "center", gap: 14, opacity: nameOp, fontFamily: grade ? SERIF : FONT, fontStyle: grade ? "italic" : "normal", fontWeight: 600, fontSize: grade ? 40 : 32, letterSpacing: 0.2, color: ink }}>
          <span style={{ width: 28, height: 3, background: ink, display: "inline-block" }} />{name}
        </div>
      )}
    </>
  );
};
