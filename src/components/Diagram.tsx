import React from "react";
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
            <text data-tb="text" x={c} y={c - r - 14} textAnchor="middle" opacity={p} fill={colors.text} fontFamily={fonts.sans} fontWeight={500} fontSize={30} letterSpacing={2}>
              {label}
            </text>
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
