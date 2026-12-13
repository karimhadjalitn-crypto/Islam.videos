// Bausteine fuer Format B ("Kino"-Look): ruhiger Lichtgrund mit Staub, Vignette und Filmkorn, grosse Serifenschrift,
// Dokument-Ansicht der Sure. Keine Karten, Chips oder Diagramme. Alles periodisch ueber die Videolaenge (Loop ohne Sprung).
import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts, W, H } from "../theme";
import type { Word } from "./WordReveal";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const CinemaBackdrop: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: N } = useVideoConfig();
  const ph = (frame / N) * Math.PI * 2;
  const dust = Array.from({ length: 46 }, (_, i) => {
    const layer = i % 3; // 0 fern/klein, 2 nah/gross: Parallaxe ueber unterschiedliche Geschwindigkeit
    const loops = 1 + layer;
    const x = ((hash(i) * W + Math.sin(ph * (1 + layer) + i) * (14 + layer * 18)) + W) % W;
    const y = ((((hash(i + 50) - (frame / N) * loops) % 1) + 1) % 1) * H;
    return <circle key={i} cx={x} cy={y} r={1 + layer * 1.1 + hash(i + 20)} fill={colors.text} opacity={0.05 + layer * 0.05} />;
  });
  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 75% at 50% 40%, #181510 0%, #0B0B0D 58%, #050506 100%)" }} />
      {/* wandernde Lichtflaeche in Akzentfarbe */}
      <div
        style={{
          position: "absolute", width: 1300, height: 1300, borderRadius: 650,
          left: W / 2 - 650 + Math.sin(ph) * 150, top: 640 - 650 + Math.cos(ph * 2) * 120,
          background: `radial-gradient(closest-side, ${accent}2B 0%, ${accent}0F 55%, transparent 100%)`,
        }}
      />
      {/* schmaler Lichtschacht, langsam kippend */}
      <div
        style={{
          position: "absolute", left: W / 2 - 160, top: -300, width: 320, height: H + 600,
          rotate: `${16 + Math.sin(ph) * 5}deg`,
          background: `linear-gradient(90deg, transparent, ${colors.text}0A, transparent)`,
        }}
      />
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>{dust}</svg>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(closest-side at 50% 48%, transparent 58%, rgba(0,0,0,0.62) 100%)" }} />
      <div
        style={{
          position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "overlay",
          backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "540px 960px",
          backgroundPosition: `${(frame * 137) % 540}px ${(frame * 89) % 960}px`,
        }}
      />
    </AbsoluteFill>
  );
};

// Hook-Zeile: der ganze Satz steht ab Frame 0 komplett da (Zuschauer liest sofort), gesprochene Woerter leuchten auf.
export const HookLine: React.FC<{ words: Word[]; now: number; size: number; accent: string; align?: "center" | "left"; weight?: number }> = ({ words, now, size, accent, align = "center", weight = 600 }) => (
  <div data-tb="text" style={{ fontFamily: fonts.serif, fontWeight: weight, fontSize: size, lineHeight: 1.1, textAlign: align, color: colors.text }}>
    {words.map((w, i) => {
      const lit = interpolate(now, [w.start - 0.04, w.start + 0.1], [0.62, 1], clamp);
      return (
        <span
          key={i}
          style={{
            display: "inline-block", marginRight: "0.26em", opacity: lit,
            color: w.key ? accent : colors.text, fontStyle: w.key ? "italic" : "normal",
            scale: w.key ? interpolate(now, [w.start, w.start + 0.25], [1.07, 1], { ...clamp, easing: ease }) : 1,
          }}
        >
          {w.text}
        </span>
      );
    })}
  </div>
);

// Blendet Inhalt innerhalb einer Zeitspanne (lokale Frames) ein und aus.
export const Cap: React.FC<{ dur: number; children: React.ReactNode; fadeOut?: boolean }> = ({ dur, children, fadeOut = true }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: interpolate(f, [0, 4], [0, 1], clamp) * (fadeOut ? interpolate(f, [dur - 4, dur], [1, 0], clamp) : 1) }}>{children}</div>;
};

// Haarlinie mit Raute, waechst von der Mitte.
export const Ornament: React.FC<{ at?: number; accent: string; width?: number }> = ({ at = 0, accent, width = 560 }) => {
  const f = useCurrentFrame();
  const g = interpolate(f, [at, at + 22], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, opacity: 0.9 }}>
      <div style={{ width: (width / 2) * g, height: 2, background: `linear-gradient(90deg, transparent, ${accent})` }} />
      <div style={{ width: 14, height: 14, rotate: "45deg", background: accent, scale: g }} />
      <div style={{ width: (width / 2) * g, height: 2, background: `linear-gradient(270deg, transparent, ${accent})` }} />
    </div>
  );
};

type Step = { at: number; verse: number };
// Helligkeit eines Verses: 1 solange er laut Schritten im Fokus ist, sonst gedimmt.
export const verseLight = (now: number, steps: Step[], verse: number) => {
  const ramp = (a: number) => interpolate(now, [a, a + 0.18], [0, 1], clamp);
  let v = 0;
  steps.forEach((st, k) => {
    if (st.verse !== verse) return;
    const end = steps[k + 1]?.at ?? 1e9;
    v = Math.max(v, ramp(st.at) * (1 - ramp(end)));
  });
  return v;
};

// Die Sure als ruhiges Dokument: alle Verse arabisch untereinander, der aktuelle leuchtet, die uebrigen sitzen bei ~28 %.
export const VerseDoc: React.FC<{ verses: { n: number; arabic: string }[]; steps: Step[]; now: number; accent: string; arabicSize?: number }> = ({ verses, steps, now, accent, arabicSize = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
      {verses.map((v, i) => {
        const L = verseLight(now, steps, v.n);
        const enter = interpolate(f, [i * 6, i * 6 + 14], [0, 1], { ...clamp, easing: ease });
        return (
          <div key={v.n} style={{ display: "flex", alignItems: "center", gap: 26, opacity: enter * (0.28 + 0.72 * L), translate: `0px ${(1 - enter) * 24}px` }}>
            <div
              data-tb="text"
              style={{
                flex: "none", width: 56, height: 56, borderRadius: 28, boxSizing: "border-box",
                border: `2px solid ${accent}`, background: L > 0.5 ? accent : "transparent",
                color: L > 0.5 ? colors.bg : accent, fontFamily: fonts.sans, fontWeight: 700, fontSize: 26,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              {v.n}
            </div>
            <div data-tb="arabic" dir="rtl" lang="ar" style={{ flex: 1, fontFamily: fonts.arabic, fontSize: arabicSize, lineHeight: 1.7, textAlign: "center", color: colors.text }}>
              {v.arabic}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Nummerierte Zeilen, jede erscheint zu ihrer Zeit (lokale Frames).
export const ListRows: React.FC<{ items: { label: string; at: number }[]; accent: string }> = ({ items, accent }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {items.map((it, i) => {
        const e = interpolate(f, [it.at, it.at + 10], [0, 1], { ...clamp, easing: ease });
        return (
          <div key={i} style={{ opacity: e, translate: `${(1 - e) * 40}px 0px`, display: "flex", alignItems: "baseline", gap: 30 }}>
            <div data-tb="text" style={{ fontFamily: fonts.serif, fontStyle: "italic", fontWeight: 600, fontSize: 98, color: accent, width: 76, textAlign: "center" }}>{i + 1}</div>
            <div data-tb="text" style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 58, letterSpacing: 7, color: colors.text }}>{it.label}</div>
          </div>
        );
      })}
    </div>
  );
};
