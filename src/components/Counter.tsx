import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { colors, fonts } from "../theme";

// Animierter Zaehler von `from` nach `to` (Frames: start..start+duration).
export const Counter: React.FC<{ from: number; to: number; start: number; duration: number; accent: string; label?: string; size?: number }> = ({
  from,
  to,
  start,
  duration,
  accent,
  label,
  size = 220,
}) => {
  const frame = useCurrentFrame();
  const v = Math.round(
    interpolate(frame, [start, start + duration], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) }),
  );
  return (
    <div data-tb="text" style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
      <span style={{ fontFamily: fonts.serif, fontWeight: 600, fontSize: size, lineHeight: 1, color: accent }}>{v}</span>
      {label && <span style={{ fontFamily: fonts.sans, fontWeight: 500, fontSize: 38, letterSpacing: 3, textTransform: "uppercase", color: colors.text, opacity: 0.8 }}>{label}</span>}
    </div>
  );
};
