// Typo-Block: die gesprochenen Woerter selbst als Gestaltung. Jedes Wort hat seinen Platz von Anfang an
// (ruhiges Layout) und erscheint, wenn es gesprochen wird: grosse Woerter steigen aus einer Maske, kleine blenden weich auf.
import React from "react";
import { FONT, SIZE, SizeKey, fitPx, clean, MAXW } from "./theme2";
import { r, lin, blur, back } from "../lib";

export type Wd2 = { text: string; at: number; end?: number };
export type Line = { w: Wd2[]; size: SizeKey; lead?: boolean; indent?: number; align?: "left" | "right" };
// Leuchten: weichgezeichnete Kopie der Schrift (text-shadow), blendet erst nach dem Auftritt ein
const glowOf = (t: number, at: number, c?: string) => {
  if (!c) return undefined;
  const g = r(t, at + 0.2, at + 0.8, 0, 1, lin);
  return g > 0.01 ? `0 0 ${(28 * g).toFixed(1)}px ${c}99, 0 0 ${(90 * g).toFixed(1)}px ${c}55` : undefined;
};

export const Word: React.FC<{ t: number; w: Wd2; size: SizeKey; color: string; px?: number; first?: boolean; glow?: string; bounce?: boolean }> = ({ t, w, size, color, px, glow, bounce }) => {
  const S = SIZE[size];
  const fs = px ?? fitPx(clean(w.text), size);
  const big = size !== "s";
  const k = r(t, w.at - 0.05, w.at + (big ? (bounce ? 0.42 : 0.34) : 0.26), 0, 1, bounce ? back : undefined);
  const base: React.CSSProperties = { fontFamily: FONT, fontWeight: S.weight, fontStyle: S.italic ? "italic" : "normal", fontSize: fs, letterSpacing: S.ls * (fs / S.px), lineHeight: big ? 0.92 : 1.1, color, whiteSpace: "pre", textShadow: glowOf(t, w.at, glow) };
  const text = clean(w.text);
  if (!big) return <span style={{ ...base, display: "inline-block", opacity: r(t, w.at - 0.05, w.at + 0.12, 0, 1, lin), translate: `0 ${(1 - k) * 14}px`, filter: blur((1 - k) * 5) }}>{text}</span>;
  // Maske: das Wort steigt aus seiner eigenen Zeile (Polster gegen abgeschnittene Kursiv-Ueberhaenge/Unterlaengen)
  return (
    <span style={{ display: "inline-block", overflow: k < 0.999 || !glow ? "hidden" : "visible", padding: "0.04em 0.14em 0.12em 0.02em", margin: "-0.04em -0.14em -0.12em -0.02em", verticalAlign: "bottom" }}>
      <span style={{ ...base, display: "inline-block", translate: `0 ${(1 - k) * 105}%`, opacity: r(t, w.at - 0.05, w.at + 0.02, 0, 1, lin) }}>{text}</span>
    </span>
  );
};

export const TypoBlock: React.FC<{ t: number; x: number; y: number; lines: Line[]; ink: string; lead: string; soft: string; glow?: boolean; bounce?: boolean }> = ({ t, x, y, lines, ink, lead, soft, glow, bounce }) => (
  <div style={{ position: "absolute", left: x, top: y, width: MAXW }}>
    {lines.map((l, i) => (
      <div key={i} style={{ fontFamily: FONT, fontSize: SIZE[l.size].px * 0.85, paddingLeft: l.indent ?? 0, textAlign: l.align ?? "left", marginTop: i && (l.size === "s" || lines[i - 1].size === "s") ? 6 : 0 }}>
        {l.w.map((w, j) => <React.Fragment key={j}>{j ? " " : null}<Word t={t} w={w} size={l.size} color={l.lead ? lead : l.size === "s" ? soft : ink} glow={glow && l.lead ? lead : undefined} bounce={bounce} /></React.Fragment>)}
      </div>
    ))}
  </div>
);

// Wort-fuer-Wort-Untertitel ohne Box: ein Block zur Zeit, Woerter bauen sich auf, Schluesselwoerter fett-kursiv groesser
export const Subs2: React.FC<{ t: number; chunks: { w: Wd2[]; keys: number[] }[]; y: number; color: string; to: number }> = ({ t, chunks, y, color, to }) => {
  const i = chunks.reduce((a, c, k) => (t >= c.w[0].at - 0.08 ? k : a), -1);
  if (i < 0) return null;
  const c = chunks[i];
  const next = i + 1 < chunks.length ? chunks[i + 1].w[0].at - 0.08 : to;
  const out = r(t, next - 0.08, next, 1, 0, lin);
  return (
    <div style={{ position: "absolute", left: 96, width: MAXW, top: y, textAlign: "center", opacity: out, fontFamily: FONT, fontSize: 66 }}>
      {c.w.map((w, j) => {
        const key = c.keys.includes(j);
        return <React.Fragment key={j}>{j ? " " : null}<Word t={t} w={w} size={key ? "l" : "s"} px={key ? 112 : 66} color={color} /></React.Fragment>;
      })}
    </div>
  );
};
