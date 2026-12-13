import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors, fonts } from "../theme";

export type Verse = { n: number; arabic: string; english: string };

// Vers-Liste: aktueller Vers hell, die uebrigen gedimmt. activeFrames[i] = Frame, ab dem Vers i aktiv ist.
export const VersePanel: React.FC<{ verses: Verse[]; activeFrames: number[]; accent: string }> = ({ verses, activeFrames, accent }) => {
  const frame = useCurrentFrame();
  const ramp = 8;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
      {verses.map((v, i) => {
        const start = activeFrames[i];
        const next = activeFrames[i + 1];
        const opacity = next === undefined
          ? interpolate(frame, [start - ramp, start], [0.28, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          : interpolate(frame, [start - ramp, start, next - ramp, next], [0.28, 1, 1, 0.28], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={v.n} style={{ opacity, display: "flex", gap: 28, alignItems: "flex-start" }}>
            <div
              style={{
                flex: "none",
                width: 64,
                height: 64,
                borderRadius: 32,
                border: `3px solid ${accent}`,
                color: accent,
                fontFamily: fonts.sans,
                fontWeight: 700,
                fontSize: 30,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginTop: 10,
              }}
            >
              {v.n}
            </div>
            <div style={{ flex: 1 }}>
              <div data-tb="arabic" dir="rtl" lang="ar" style={{ fontFamily: fonts.arabic, fontSize: 66, lineHeight: 1.6, color: colors.text, textAlign: "right" }}>
                {v.arabic}
              </div>
              <div data-tb="text" style={{ fontFamily: fonts.serif, fontWeight: 500, fontStyle: "italic", fontSize: 42, lineHeight: 1.2, color: colors.text, marginTop: 32 }}>
                {v.english}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
