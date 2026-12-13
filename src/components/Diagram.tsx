import React from "react";
import { ArcText } from "./Explain";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { colors, fonts } from "../theme";

// Konzentrische Ringe: Ring i zeichnet sich ab revealFrames[i]; Mitte = Kernbegriff. Beschriftungen sitzen oben auf dem Ring.
export const Diagram: React.FC<{ center: string; rings: string[]; revealFrames: number[]; accent: string; size?: number }> = ({
  center,
  rings,
  revealFrames,
  accent,
  size = 800,
}) => {
  const frame = useCurrentFrame();
  const c = size / 2;
  const step = (c - 90) / (rings.length + 0.6);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {rings.map((label, i) => {
        const r = step * (i + 1.6);
        const len = 2 * Math.PI * r;
        const p = interpolate(frame, [revealFrames[i], revealFrames[i] + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
        return (
          <g key={i}>
            <circle cx={c} cy={c} r={r} fill="none" stroke={accent} strokeWidth={3} strokeDasharray={len} strokeDashoffset={len * (1 - p)} transform={`rotate(-90 ${c} ${c})`} opacity={0.9} />
            <ArcText id={`ring-${i}`} cx={c} cy={c} r={r + 8} text={label.toUpperCase()} size={22} fill={colors.text} opacity={p} letterSpacing={3} />
          </g>
        );
      })}
      <circle cx={c} cy={c} r={step * 0.9} fill={accent} opacity={0.18} />
      <circle cx={c} cy={c} r={step * 0.9} fill="none" stroke={accent} strokeWidth={4} />
      <text data-tb="text" x={c} y={c + 14} textAnchor="middle" fill={colors.text} fontFamily={fonts.serif} fontWeight={600} fontSize={44} fontStyle="italic">
        {center}
      </text>
    </svg>
  );
};
