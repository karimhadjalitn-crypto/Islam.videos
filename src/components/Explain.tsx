import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { colors, fonts } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const pr = (f: number, a: number, d: number) => interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: ease });

// Text, der der Kruemmung eines Kreisbogens folgt (Mitte oben). r = Radius der Grundlinie.
export const ArcText: React.FC<{ id: string; cx: number; cy: number; r: number; text: string; size: number; fill: string; opacity?: number; letterSpacing?: number; weight?: number; family?: string }> = ({
  id, cx, cy, r, text, size, fill, opacity = 1, letterSpacing = 2, weight = 500, family = fonts.sans,
}) => (
  <>
    <defs>
      <path id={id} d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" />
    </defs>
    <text data-tb="text" fill={fill} opacity={opacity} fontFamily={family} fontWeight={weight} fontSize={size} letterSpacing={letterSpacing}>
      <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">{text}</textPath>
    </text>
  </>
);

// Netz: viele Punkte (die Schoepfung) schicken Impulse zur Mitte. Zeigt "alles ist auf Ihn angewiesen".
export const Hub: React.FC<{ size: number; accent: string; center: string; label: string; spokeLabels: string[]; start: number; labelAt: number[]; dots?: number }> = ({
  size, accent, center, label, spokeLabels, start, labelAt, dots = 16,
}) => {
  const f = useCurrentFrame();
  const c = size / 2;
  const R = size * 0.34;
  const lab = new Map<number, number>([[2, 0], [6, 1]]);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: "visible" }}>
      {Array.from({ length: dots }, (_, i) => {
        const a = (Math.PI * 2 * i) / dots - Math.PI / 2;
        const x = c + Math.cos(a) * R, y = c + Math.sin(a) * R;
        const p = pr(f, start + i * 2, 14);
        const pulse = ((f - start - 10 - i * 3) % 46) / 46;
        const showPulse = f > start + 10 + i * 3;
        return (
          <g key={i}>
            <line x1={x} y1={y} x2={x + (c - x) * p} y2={y + (c - y) * p} stroke={accent} strokeWidth={2} opacity={0.45} />
            <circle cx={x} cy={y} r={7 * p} fill={accent} />
            {showPulse && <circle cx={x + (c - x) * pulse} cy={y + (c - y) * pulse} r={5} fill={colors.text} opacity={0.9 * (1 - Math.abs(pulse - 0.5) * 1.2)} />}
            {lab.has(i) && (() => {
              const k = lab.get(i)!;
              const o = pr(f, labelAt[k] ?? start, 8);
              const side = Math.cos(a) >= 0 ? 1 : -1;
              return (
                <text data-tb="text" x={x + side * 22} y={y + 8} textAnchor={side > 0 ? "start" : "end"} fill={colors.text} opacity={o} fontFamily={fonts.sans} fontWeight={700} fontSize={26} letterSpacing={3}>
                  {spokeLabels[k]}
                </text>
              );
            })()}
          </g>
        );
      })}
      <circle cx={c} cy={c} r={size * 0.12 * (1 + 0.04 * Math.sin(f / 6))} fill={accent} opacity={0.22} />
      <circle cx={c} cy={c} r={size * 0.12} fill="none" stroke={accent} strokeWidth={4} opacity={pr(f, start, 10)} />
      <text data-tb="text" x={c} y={c + 14} textAnchor="middle" fill={colors.text} fontFamily={fonts.serif} fontStyle="italic" fontWeight={600} fontSize={44} opacity={pr(f, start, 10)}>{center}</text>
      <ArcText id="hub-arc" cx={c} cy={c} r={R + 52} text={label} size={24} fill={accent} opacity={pr(f, start + 20, 14)} letterSpacing={6} weight={700} />
    </svg>
  );
};

// Kette: links Vorfahren, rechts Nachkommen, in der Mitte "One". Die Verbindungen brechen zum jeweiligen Zeitpunkt.
export const ChainBreak: React.FC<{ w: number; h: number; accent: string; center: string; start: number; breakRight: number; breakLeft: number; labelRight: string; labelLeft: string }> = ({
  w, h, accent, center, start, breakRight, breakLeft, labelRight, labelLeft,
}) => {
  const f = useCurrentFrame();
  const cy = h * 0.42, cx = w / 2;
  const link = (x: number, i: number, side: 1 | -1, broken: number) => {
    const p = pr(f, start + i * 3, 10);
    const drift = pr(f, broken, 26) * 46 * side;
    const o = 1 - pr(f, broken, 30) * 0.6;
    return (
      <g key={`${side}${i}`} opacity={p * o} transform={`translate(${drift} 0)`}>
        <rect x={x - 34} y={cy - 22} width={68} height={44} rx={22} fill="none" stroke={accent} strokeWidth={5} />
      </g>
    );
  };
  const side = (s: 1 | -1, broken: number, label: string) => {
    const x0 = cx + s * 100;
    const snap = f >= broken;
    const gap = pr(f, broken, 14) * 24;
    const p0 = pr(f, start, 10);
    return (
      <g>
        {[0, 1, 2].map((i) => link(x0 + s * (60 + i * 78), i + 1, s, broken))}
        {/* Verbindung Mitte -> erstes Glied: zerreisst */}
        <line x1={cx + s * 62} y1={cy} x2={cx + s * (62 + 40 - (snap ? gap : 0))} y2={cy} stroke={accent} strokeWidth={5} opacity={p0 * (snap ? 1 - pr(f, broken, 16) : 1)} strokeDasharray={snap ? "12 8" : undefined} />
        {snap && Array.from({ length: 8 }, (_, k) => {
          const a = (Math.PI * 2 * k) / 8;
          const t = pr(f, broken, 18);
          return <line key={k} x1={cx + s * 102 + Math.cos(a) * 12 * t} y1={cy + Math.sin(a) * 12 * t} x2={cx + s * 102 + Math.cos(a) * (12 + 26 * t) * 1} y2={cy + Math.sin(a) * (12 + 26 * t)} stroke={colors.text} strokeWidth={3} opacity={1 - t} />;
        })}
        <text data-tb="text" x={cx + s * (170 + 40)} y={cy + 86} textAnchor="middle" fill={colors.text} opacity={pr(f, broken + 4, 10)} fontFamily={fonts.sans} fontWeight={700} fontSize={28} letterSpacing={4}>{label}</text>
      </g>
    );
  };
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {side(-1, breakLeft, labelLeft)}
      {side(1, breakRight, labelRight)}
      <circle cx={cx} cy={cy} r={58} fill={accent} opacity={0.2 * pr(f, start, 10)} />
      <circle cx={cx} cy={cy} r={58} fill="none" stroke={accent} strokeWidth={5} opacity={pr(f, start, 10)} />
      <text data-tb="text" x={cx} y={cy + 14} textAnchor="middle" fill={colors.text} fontFamily={fonts.serif} fontStyle="italic" fontWeight={600} fontSize={40} opacity={pr(f, start, 10)}>{center}</text>
    </svg>
  );
};

// Umlaufbahnen: alles Geschaffene kreist, nichts erreicht die Mitte. Gestrichelter "Gleicher"-Kreis loest sich auf.
export const Orbit: React.FC<{ size: number; accent: string; center: string; label: string; start: number; equalAt: number }> = ({ size, accent, center, label, start, equalAt }) => {
  const f = useCurrentFrame();
  const c = size / 2;
  const rings = [{ r: size * 0.26, n: 6, sp: 0.012 }, { r: size * 0.36, n: 9, sp: -0.009 }, { r: size * 0.45 - 20, n: 12, sp: 0.006 }];
  const eq = pr(f, equalAt, 12);
  const gone = pr(f, equalAt + 16, 14);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {rings.map((g, gi) => (
        <g key={gi} opacity={pr(f, start + gi * 5, 16)}>
          <circle cx={c} cy={c} r={g.r} fill="none" stroke={accent} strokeWidth={1.5} opacity={0.35} />
          {Array.from({ length: g.n }, (_, i) => {
            const a = (Math.PI * 2 * i) / g.n + f * g.sp;
            return <circle key={i} cx={c + Math.cos(a) * g.r} cy={c + Math.sin(a) * g.r} r={7 - gi} fill={colors.text} opacity={0.9} />;
          })}
        </g>
      ))}
      <circle cx={c} cy={c} r={size * 0.12} fill={accent} opacity={0.22 * pr(f, start, 10)} />
      <circle cx={c} cy={c} r={size * 0.12} fill="none" stroke={accent} strokeWidth={4} opacity={pr(f, start, 10)} />
      <text data-tb="text" x={c} y={c + 14} textAnchor="middle" fill={colors.text} fontFamily={fonts.serif} fontStyle="italic" fontWeight={600} fontSize={42} opacity={pr(f, start, 10)}>{center}</text>
      {/* der gesuchte "Gleiche": gestrichelt, wird durchgestrichen und verschwindet */}
      <circle cx={c} cy={c} r={size * 0.12 + 22 * (1 - eq)} fill="none" stroke={colors.text} strokeWidth={3} strokeDasharray="10 9" opacity={eq * (1 - gone)} />
      <line x1={c - size * 0.1} y1={c + size * 0.1} x2={c + size * 0.1} y2={c - size * 0.1} stroke={accent} strokeWidth={8} strokeLinecap="round" opacity={pr(f, equalAt + 8, 6) * (1 - gone)} />
      <ArcText id="orbit-arc" cx={c} cy={c} r={size * 0.45 + 8} text={label} size={22} fill={accent} opacity={pr(f, start + 14, 14)} letterSpacing={6} weight={700} />
    </svg>
  );
};
