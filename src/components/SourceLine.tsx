import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors, fonts, CONTENT, H, SAFE } from "../theme";

// Ruhige, einheitliche Quellenzeile am unteren Rand der Sicherheitszone.
export const SourceLine: React.FC<{ text: string; from?: number; accent: string }> = ({ text, from = 0, accent }) => {
  const frame = useCurrentFrame();
  return (
    <div
      data-tb="source"
      style={{
        position: "absolute",
        left: CONTENT.x,
        width: CONTENT.w,
        top: H - SAFE.bottom - 52,
        height: 40,
        display: "flex",
        alignItems: "center",
        gap: 16,
        opacity: interpolate(frame, [from, from + 12], [0, 0.78], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        fontFamily: fonts.sans,
        fontWeight: 500,
        fontSize: 26,
        letterSpacing: 1.5,
        color: colors.text,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ width: 10, height: 10, background: accent, display: "inline-block", flex: "none" }} />
      {text}
    </div>
  );
};
