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
            marginRight: "0.28em",
            color: w.key ? accent : colors.text,
            fontStyle: w.key && font === "serif" ? "italic" : "normal",
            opacity: interpolate(frame, [w.start * fps, w.start * fps + 0.2 * fps], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            filter: `blur(${interpolate(frame, [w.start * fps, w.start * fps + 0.25 * fps], [14, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}px)`,
            translate: interpolate(frame, [w.start * fps, w.start * fps + 0.25 * fps], ["0px 14px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          {w.text}
        </span>
      ))}
    </div>
  );
};
