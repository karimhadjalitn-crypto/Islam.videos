// Linien-Grafiken, die sich selbst zeichnen (Strichlaenge normiert auf 1). Nur Gegenstaende, keine Personen.
import React from "react";

type El = React.ReactElement<{ pathLength?: number }>;
const P = (d: string) => <path d={d} />;
export const ICONS: Record<string, El[]> = {
  bottle: [P("M50 8 h20 v20 c0 8 16 12 16 30 v50 a8 8 0 0 1 -8 8 h-36 a8 8 0 0 1 -8 -8 v-50 c0 -18 16 -22 16 -30 z"), P("M34 64 h52 v28 h-52 z"), P("M48 4 h24")],
  car: [P("M8 84 v-16 c0 -6 4 -9 9 -10 l16 -3 l16 -18 c3 -3 7 -5 12 -5 h20 c6 0 10 3 13 7 l11 15 l9 3 c4 1 6 4 6 8 v19 h-8"), P("M44 84 h32"), P("M22 84 h-14"), <circle cx="33" cy="86" r="11" />, <circle cx="87" cy="86" r="11" />, P("M45 54 l9 -11 h18 v11 z"), P("M78 43 h6 l9 11 h-15 z")],
  pill: [<rect x="20" y="44" width="80" height="32" rx="16" transform="rotate(-40 60 60)" />, <line x1="60" y1="40" x2="60" y2="80" transform="rotate(-40 60 60)" />, <circle cx="92" cy="96" r="6" />, <circle cx="26" cy="98" r="4" />],
  syringe: [<rect x="34" y="50" width="50" height="20" rx="3" transform="rotate(-45 60 60)" />, <line x1="84" y1="60" x2="110" y2="60" transform="rotate(-45 60 60)" />, <line x1="34" y1="60" x2="14" y2="60" transform="rotate(-45 60 60)" />, <line x1="14" y1="49" x2="14" y2="71" transform="rotate(-45 60 60)" />, <line x1="46" y1="50" x2="46" y2="58" transform="rotate(-45 60 60)" />, <line x1="58" y1="50" x2="58" y2="58" transform="rotate(-45 60 60)" />, <line x1="70" y1="50" x2="70" y2="58" transform="rotate(-45 60 60)" />],
  // Gegenstaende fuer das schwarze Look-Set (Karim, 2026-12-15): Dinge, die der Redner nennt, als weisse Linien-Zeichnung einblenden
  vape: [<rect x="14" y="54" width="74" height="20" rx="8" transform="rotate(-18 50 64)" />, P("M86 44 l14 -5 l4 10 l-14 5"), <circle cx="48" cy="66" r="3" />, P("M92 28 c4 -6 12 -6 12 -14"), P("M106 34 c4 -6 10 -6 10 -12")],
  bed: [P("M10 38 v62"), P("M10 78 h100 v22"), P("M10 100 h100"), <rect x="20" y="56" width="30" height="16" rx="7" />, P("M54 78 v-12 h44 c8 0 12 5 12 12")],
  leaf: [P("M60 110 V64"), P("M60 66 C46 50 46 26 60 8 C74 26 74 50 60 66"), P("M58 78 C42 76 26 66 18 48 C38 48 52 60 58 78"), P("M62 78 C78 76 94 66 102 48 C82 48 68 60 62 78"), P("M58 94 C44 96 30 88 20 76 C36 72 50 80 58 94"), P("M62 94 C76 96 90 88 100 76 C84 72 70 80 62 94")],
  cash: [<rect x="8" y="32" width="104" height="56" rx="7" />, <circle cx="60" cy="60" r="15" />, P("M60 52 v16 M55 56 c0 -4 10 -4 10 0 c0 4 -10 4 -10 8 c0 4 10 4 10 0"), <circle cx="22" cy="60" r="3" />, <circle cx="98" cy="60" r="3" />],
  controller: [P("M30 38 h60 c14 0 22 12 26 34 c2 14 -4 22 -12 22 c-8 0 -12 -6 -18 -14 h-52 c-6 8 -10 14 -18 14 c-8 0 -14 -8 -12 -22 c4 -22 12 -34 26 -34 z"), P("M38 54 v16 M30 62 h16"), <circle cx="84" cy="56" r="4" />, <circle cx="94" cy="68" r="4" />],
  phone: [<rect x="34" y="8" width="52" height="104" rx="11" />, P("M52 19 h16"), <circle cx="60" cy="100" r="4" />],
  flame: [P("M60 6 c4 24 28 32 28 60 a28 28 0 0 1 -56 0 c0 -16 8 -24 14 -30 c2 10 6 14 10 14 c-4 -16 -2 -30 4 -44 z"), P("M60 108 c-10 0 -16 -8 -16 -17 c0 -10 8 -14 12 -22 c2 6 4 8 8 10 c4 4 12 8 12 18 c0 8 -6 11 -16 11 z")],
  crown: [P("M16 92 L10 36 L38 62 L60 24 L82 62 L110 36 L104 92 z"), P("M16 104 h88")],
  book: [P("M60 30 c-14 -10 -34 -12 -48 -6 v68 c14 -6 34 -4 48 6 c14 -10 34 -12 48 -6 v-68 c-14 -6 -34 -4 -48 6 z"), P("M60 30 v68")],
  cigarette: [<rect x="10" y="64" width="84" height="14" rx="3" />, P("M72 64 v14"), P("M100 64 h10 v14 h-10"), P("M30 52 c-4 -8 4 -12 0 -22"), P("M48 52 c-4 -8 4 -12 0 -22")],
  masjid: [P("M24 104 V66 h60 v38"), P("M30 66 c0 -18 12 -26 24 -32 c12 6 24 14 24 32"), P("M54 34 v-10"), P("M96 104 V40"), P("M90 40 h12"), P("M93 40 l3 -14 l3 14"), P("M10 104 h102"), P("M46 104 v-16 c0 -6 16 -6 16 0 v16")],
  house: [P("M16 58 L60 20 L104 58"), P("M26 50 V104 H94 V50"), P("M50 104 V76 h20 v28"), P("M80 34 V20 h10 v22")],
  bag: [P("M22 40 h76 l-6 66 h-64 z"), P("M42 52 v-18 c0 -12 8 -20 18 -20 c10 0 18 8 18 20 v18")],
  marker: [<rect x="22" y="48" width="70" height="24" rx="6" transform="rotate(-35 60 60)" />, P("M86 30 l12 -8 l8 12 l-12 8"), P("M30 98 l-10 10"), P("M20 112 h40")],
  heart: [P("M60 102 C30 80 12 62 12 42 C12 26 24 16 38 16 C48 16 56 22 60 30 C64 22 72 16 82 16 C96 16 108 26 108 42 C108 62 90 80 60 102 z")],
  glass: [P("M34 10 h52 l-6 42 c-1 10 -10 18 -20 18 c-10 0 -19 -8 -20 -18 z"), P("M60 70 v32"), P("M40 106 h40"), P("M38 28 h44")],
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
