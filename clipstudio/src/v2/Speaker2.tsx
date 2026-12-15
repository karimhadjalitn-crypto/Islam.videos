// Rednerbild in Stil v2: je Szene eine feste Darstellung (Rahmen, klein, Band ueber die volle Breite, im Monitor).
// Kein Gleiten quer durchs Bild: Szenenwechsel sind harte Schnitte, das Bild setzt sich nur kurz (Skalierung 1,03 -> 1).
import React from "react";
import { OffthreadVideo, staticFile } from "remotion";
import { K, FONT, SERIF } from "./theme2";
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

// Grade fuer das Rednerbild: Wand entsaettigen, S-Kurve mit tiefem Schwarz, Lichter gedaempft, leicht kuehl.
// dunkel = moodier (Lichter stark gedaempft), hell = natuerlicher.
const Grade: React.FC<{ id: string; dark: boolean }> = ({ id, dark }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id={id} colorInterpolationFilters="sRGB">
      <feColorMatrix type="saturate" values={dark ? "0.62" : "0.78"} />
      <feComponentTransfer>
        {(["R", "G", "B"] as const).map((c) => {
          const hi = dark ? 0.74 : 0.93, tint = c === "R" ? 0.94 : c === "B" ? 1.05 : 1;
          const curve = dark ? [0, 0.008, 0.035, 0.1, 0.22, 0.38, 0.55, 0.74, 1] : [0, 0.012, 0.05, 0.14, 0.3, 0.5, 0.68, 0.84, 1];
          const tv = curve.map((v) => Math.min(1, v * hi * tint).toFixed(3)).join(" ");
          const El = c === "R" ? "feFuncR" : c === "G" ? "feFuncG" : "feFuncB";
          return React.createElement(El, { key: c, type: "table", tableValues: tv });
        })}
      </feComponentTransfer>
    </filter>
  </svg>
);

export const Speaker2: React.FC<{ t: number; mode: Mode; from: number; to: number; src: string; name?: string; ink: string; grade?: "dark" | "light" }> = ({ t, mode, from, to, src, name, ink, grade }) => {
  if (mode === "hidden") return null;
  const gid = grade ? `grade-${grade}` : undefined;
  const R = RECT[mode];
  const settle = r(t, from, from + 0.45, 1.03, 1);
  const push = mode === "band" ? r(t, from, to, 1, 1.06, inOut) : 1; // langsamer Zoom im Band
  const tvK = r(t, from - 0.05, from + 0.6, 0, 1, inOut);
  const nameOp = name ? r(t, 0.25, 0.6, 0, 1, lin) * r(t, 2.6, 3.0, 1, 0, lin) : 0;
  return (
    <>
      {mode === "tv" && <Monitor k={tvK} />}
      <div style={{ position: "absolute", left: R.x, top: R.y, width: R.w, height: R.h, borderRadius: R.rad, overflow: "hidden", scale: String(settle), opacity: mode === "tv" ? r(t, from + 0.15, from + 0.4, 0, 1, lin) : 1, WebkitMaskImage: mode === "band" && grade ? "linear-gradient(to bottom, transparent 0%, #000 13%, #000 87%, transparent 100%)" : undefined, boxShadow: mode === "frame" || mode === "small" ? (grade === "dark" ? "0 40px 110px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.07)" : grade ? "0 36px 90px rgba(30,26,20,0.22)" : "0 22px 50px rgba(16,21,34,0.16)") : "none" }}>
        {gid && <Grade id={gid} dark={grade === "dark"} />}
        <div style={{ width: "100%", height: "100%", scale: String(push) }}>
          <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: gid ? `url(#${gid})` : undefined }} />
        </div>
        {grade && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 110% at 50% 40%, rgba(0,0,0,0) 42%, rgba(4,6,12,${grade === "dark" ? 0.7 : 0.25}) 100%)` }} />}
      </div>
      {nameOp > 0 && (
        <div style={{ position: "absolute", left: R.x, top: R.y + R.h + 22, display: "flex", alignItems: "center", gap: 14, opacity: nameOp, fontFamily: grade ? SERIF : FONT, fontStyle: grade ? "italic" : "normal", fontWeight: 600, fontSize: grade ? 40 : 32, letterSpacing: 0.2, color: ink }}>
          <span style={{ width: 28, height: 3, background: ink, display: "inline-block" }} />{name}
        </div>
      )}
    </>
  );
};
