import React from "react";
import { AbsoluteFill } from "remotion";
import { POSES } from "./pose";
import { Figure, GlowDefs } from "./Figure";

// Pruefbogen: alle Gebetsposen nebeneinander, Mann oben, Frau (bedeckt) unten. Bodenlinie zur Kontrolle der Bodenkontakte.
export const PoseDebug: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <GlowDefs id="g" />
      <Figure id="g" pose={POSES.stand} x={400} y={1500} scale={3} />
    </svg>
  </AbsoluteFill>
);

export const PoseSheet: React.FC = () => {
  const names = ["takbir", "qiyam", "ruku", "stand", "descend", "kneel", "sujud", "julus"];
  const colW = 1080 / 4;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <GlowDefs id="g" />
        {[0, 1].map((row) =>
          names.map((n, i) => {
            const col = i % 4, r = row * 2 + Math.floor(i / 4);
            const gx = colW * col + colW / 2 + 20, gy = 440 + r * 470;
            return (
              <g key={`${row}-${n}`}>
                <line x1={gx - 120} y1={gy} x2={gx + 120} y2={gy} stroke="#444" strokeWidth={2} />
                <text x={gx} y={gy + 40} fill="#888" fontSize={26} textAnchor="middle" fontFamily="sans-serif">{n}</text>
                <Figure id="g" uid={`p-${row}-${n}`} pose={POSES[n]} x={gx} y={gy} scale={0.8} female={row === 1} />
              </g>
            );
          })
        )}
      </svg>
    </AbsoluteFill>
  );
};
