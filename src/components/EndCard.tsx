import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors, fonts, CONTENT, H, SAFE } from "../theme";
import { Word, WordReveal } from "./WordReveal";

// Schlusssatz + leiser CTA + kleiner Kanalname, alles im Inhaltsbereich.
export const EndCard: React.FC<{ line: Word[]; cta: string; ctaFrom: number; handle: string; accent: string; lineTop?: number; lineSize?: number }> = ({ line, cta, ctaFrom, handle, accent, lineTop = CONTENT.y + 360, lineSize = 92 }) => {
  const frame = useCurrentFrame();
  const fade = (from: number, to: number) => interpolate(frame, [from, from + 20], [0, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", left: CONTENT.x, width: CONTENT.w, top: lineTop }}>
        <WordReveal words={line} accent={accent} fontSize={lineSize} align="left" />
      </div>
      <div
        data-tb="text"
        style={{
          position: "absolute",
          left: CONTENT.x,
          width: CONTENT.w,
          top: H - SAFE.bottom - 190,
          opacity: fade(ctaFrom, 0.62),
          fontFamily: fonts.sans,
          fontWeight: 500,
          fontSize: 30,
          letterSpacing: 1,
          color: colors.text,
        }}
      >
        {cta}
      </div>
      <div
        data-tb="text"
        style={{
          position: "absolute",
          left: CONTENT.x,
          width: CONTENT.w,
          top: H - SAFE.bottom - 100,
          opacity: fade(ctaFrom, 0.5),
          fontFamily: fonts.sans,
          fontWeight: 700,
          fontSize: 26,
          letterSpacing: 2,
          color: accent,
        }}
      >
        {handle}
      </div>
    </>
  );
};
