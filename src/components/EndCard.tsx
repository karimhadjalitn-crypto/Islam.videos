import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors, fonts, CONTENT, H, SAFE } from "../theme";
import { Word, WordReveal } from "./WordReveal";
import { ReplayIcon } from "./Story";

// Schlusssatz + Loop-Satz (fuehrt in den Anfang zurueck) + leiser CTA + kleiner Kanalname, alles zentriert im Inhaltsbereich.
export const EndCard: React.FC<{ line: Word[]; loopLine: Word[]; loopAt: number; cta: string; ctaFrom: number; handle: string; accent: string; lineTop: number; lineSize?: number; loopTop: number }> = ({ line, loopLine, loopAt, cta, ctaFrom, handle, accent, lineTop, lineSize = 76, loopTop }) => {
  const frame = useCurrentFrame();
  const fade = (from: number, to: number) => interpolate(frame, [from, from + 14], [0, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const base: React.CSSProperties = { position: "absolute", left: CONTENT.x, width: CONTENT.w, textAlign: "center" };
  return (
    <>
      <div style={{ ...base, top: lineTop }}><WordReveal words={line} accent={accent} fontSize={lineSize} align="center" /></div>
      <div style={{ ...base, top: loopTop, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
        <ReplayIcon at={loopAt} size={58} accent={accent} />
        <WordReveal words={loopLine} accent={accent} fontSize={54} align="center" style={{ fontStyle: "italic" }} />
      </div>
      <div data-tb="text" style={{ ...base, top: H - SAFE.bottom - 150, opacity: fade(ctaFrom, 0.62), fontFamily: fonts.sans, fontWeight: 500, fontSize: 30, letterSpacing: 1, color: colors.text }}>{cta}</div>
      <div data-tb="text" style={{ ...base, top: H - SAFE.bottom - 100, opacity: fade(ctaFrom, 0.5), fontFamily: fonts.sans, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: accent }}>{handle}</div>
    </>
  );
};
