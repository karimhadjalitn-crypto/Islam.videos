// Linien-Grafiken, die sich selbst zeichnen (Strichlaenge normiert auf 1). Nur Gegenstaende, keine Personen.
import React from "react";

type El = React.ReactElement<{ pathLength?: number }>;
const P = (d: string) => <path d={d} />;
export const ICONS: Record<string, El[]> = {
  bottle: [P("M50 8 h20 v20 c0 8 16 12 16 30 v50 a8 8 0 0 1 -8 8 h-36 a8 8 0 0 1 -8 -8 v-50 c0 -18 16 -22 16 -30 z"), P("M34 64 h52 v28 h-52 z"), P("M48 4 h24")],
  car: [P("M8 84 v-16 c0 -6 4 -9 9 -10 l16 -3 l16 -18 c3 -3 7 -5 12 -5 h20 c6 0 10 3 13 7 l11 15 l9 3 c4 1 6 4 6 8 v19 h-8"), P("M44 84 h32"), P("M22 84 h-14"), <circle cx="33" cy="86" r="11" />, <circle cx="87" cy="86" r="11" />, P("M45 54 l9 -11 h18 v11 z"), P("M78 43 h6 l9 11 h-15 z")],
  pill: [<rect x="20" y="44" width="80" height="32" rx="16" transform="rotate(-40 60 60)" />, <line x1="60" y1="40" x2="60" y2="80" transform="rotate(-40 60 60)" />, <circle cx="92" cy="96" r="6" />, <circle cx="26" cy="98" r="4" />],
  syringe: [<rect x="34" y="50" width="50" height="20" rx="3" transform="rotate(-45 60 60)" />, <line x1="84" y1="60" x2="110" y2="60" transform="rotate(-45 60 60)" />, <line x1="34" y1="60" x2="14" y2="60" transform="rotate(-45 60 60)" />, <line x1="14" y1="49" x2="14" y2="71" transform="rotate(-45 60 60)" />, <line x1="46" y1="50" x2="46" y2="58" transform="rotate(-45 60 60)" />, <line x1="58" y1="50" x2="58" y2="58" transform="rotate(-45 60 60)" />, <line x1="70" y1="50" x2="70" y2="58" transform="rotate(-45 60 60)" />],
};

export const LineIcon: React.FC<{ name: string; k: number; size: number; color: string; width?: number }> = ({ name, k, size, color, width = 5 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120" style={{ overflow: "visible" }}>
    <g fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {(ICONS[name] ?? []).map((el, i) => {
        const n = ICONS[name].length;
        const kk = Math.max(0, Math.min(1, k * n - i * 0.6)); // Teile nacheinander, leicht ueberlappend
        return React.cloneElement(el, { key: i, pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - kk, opacity: kk > 0 ? 1 : 0 } as never);
      })}
    </g>
  </svg>
);
