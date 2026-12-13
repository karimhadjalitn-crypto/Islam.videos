import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { colors, fonts } from "../theme";

export type Word = { text: string; start: number; end: number; key?: boolean };

// Woerter erscheinen im Takt der Sprache (Zeiten in Sekunden), Blur-Einblendung; Schluesselwoerter kursiv in Akzentfarbe.
export const WordReveal: React.FC<{
  words: Word[];
  accent: string;
  fontSize?: number;
  align?: "left" | "center";
  font?: "serif" | "sans";
  style?: React.CSSProperties;
}> = ({ words, accent, fontSize = 84, align = "left", font = "serif", style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      data-tb="text"
      style={{
        fontFamily: font === "serif" ? fonts.serif : fonts.sans,
        fontWeight: font === "serif" ? 600 : 700,
        fontSize,
        lineHeight: 1.15,
        color: colors.text,
        textAlign: align,
        ...style,
      }}
    >
      {words.map((w, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            transformOrigin: align === "center" ? "center bottom" : "left bottom",
            marginRight: "0.28em",
            color: w.key ? accent : colors.text,
            fontStyle: w.key && font === "serif" ? "italic" : "normal",
            // Schnell lesbar: nach 3 Frames voll sichtbar, Unschaerfe nur kurz und schwach (Feedback 2026-12-13).
            opacity: interpolate(frame, [(w.start - 0.05) * fps, (w.start - 0.05) * fps + 3], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            filter: frame < (w.start - 0.05) * fps + 4 ? `blur(${interpolate(frame, [(w.start - 0.05) * fps, (w.start - 0.05) * fps + 4], [5, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}px)` : "none",
            translate: interpolate(frame, [(w.start - 0.05) * fps, (w.start - 0.05) * fps + 6], ["0px 12px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            scale: w.key
              ? interpolate(frame, [(w.start - 0.05) * fps, (w.start - 0.05) * fps + 8], [1.06, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(0.16, 1, 0.3, 1),
                })
              : 1,
          }}
        >
          {w.text}
        </span>
      ))}
    </div>
  );
};
