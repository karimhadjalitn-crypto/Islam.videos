import React from "react";
import { Pose, P2, HEAD_R } from "./pose";

// Eine Figur im SVG. Mann: weisse dicke Striche, Kopf als gefuellter Kreis ohne Gesicht.
// Frau: vollstaendig bedeckt — schwarze Flaeche (Kopf, Koerper, Arme) mit weiss gluehender Kontur; keine Haende, keine Koerperform darunter.
export type FigureProps = {
  pose: Pose;
  x: number; // Bodenpunkt (Fersen-/Hueftlinie) im Bild
  y: number;
  scale?: number;
  female?: boolean;
  opacity?: number;
  glow?: number; // 0..1 Zusatz-Leuchten
  stroke?: number;
  id: string; // Filter-ID (GlowDefs)
  uid?: string; // eindeutige ID dieser Figur (Clip-Pfade); doppelte IDs fuehrten zu Render-Aussetzern
};

const pts = (a: P2[]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

function hull(points: P2[]): P2[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: P2[] = [], up: P2[] = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

export const GlowDefs: React.FC<{ id: string; strength?: number }> = ({ id, strength = 1 }) => (
  <defs>
    <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur in="SourceGraphic" stdDeviation={7 * strength} result="b1" />
      <feGaussianBlur in="SourceGraphic" stdDeviation={22 * strength} result="b2" />
      <feComponentTransfer in="b2" result="b2s"><feFuncA type="linear" slope={0.55} /></feComponentTransfer>
      <feMerge><feMergeNode in="b2s" /><feMergeNode in="b1" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    {/* starkes Leuchten (wird je nach Moment ueberblendet) */}
    <filter id={`${id}-hi`} x="-80%" y="-80%" width="260%" height="260%">
      <feGaussianBlur in="SourceGraphic" stdDeviation={16 * strength} result="h1" />
      <feGaussianBlur in="SourceGraphic" stdDeviation={46 * strength} result="h2" />
      <feMerge><feMergeNode in="h2" /><feMergeNode in="h1" /></feMerge>
    </filter>
  </defs>
);

export const Figure: React.FC<FigureProps> = ({ pose, x, y, scale = 1, female = false, opacity = 1, glow = 0, stroke = 17, id }) => {
  const p = pose;
  const s = { hip: p.H, shoulder: p.S, head: p.C, arm: [[p.E0, p.A0], [p.E1, p.A1]] as [P2, P2][], leg: [[p.K0, p.N0, p.T0], [p.K1, p.N1, p.T1]] as [P2, P2, P2][] };
  const W = "#FFFFFF";
  const line = (a: P2, b: P2, w: number, o = 1, key?: string) => (
    <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={W} strokeWidth={w} strokeLinecap="round" opacity={o} />
  );
  const poly = (a: P2[], w: number, o = 1) => <polyline points={pts(a)} fill="none" stroke={W} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
  const neckBase = s.shoulder;
  const headR = HEAD_R;

  let body: React.ReactNode;
  if (!female) {
    const far = 0.5;
    body = (
      <g>
        {/* ferne Glieder (gedimmt, hinten) */}
        {poly([s.hip, s.leg[1][0], s.leg[1][1], s.leg[1][2]], stroke, far)}
        {poly([s.shoulder, s.arm[1][0], s.arm[1][1]], stroke, far)}
        {/* Rumpf, Hals, Kopf */}
        {poly([s.leg[0][2], s.leg[0][1], s.leg[0][0], s.hip, s.shoulder], stroke)}
        {line(neckBase, s.head, stroke)}
        <circle cx={s.head[0]} cy={s.head[1]} r={headR} fill={W} />
        {/* schwarze Trennkontur, damit der nahe Arm vor Rumpf und Kopf lesbar bleibt */}
        <polyline points={pts([s.arm[0][0], s.arm[0][1]])} fill="none" stroke="#000" strokeWidth={stroke + 7} strokeLinecap="round" />
        {poly([s.shoulder, s.arm[0][0], s.arm[0][1]], stroke)}
      </g>
    );
  } else {
    // Bedeckung: ein Gewand als gepolsterte Huelle (Kreise um alle Gelenke, Aermel eingeschlossen), unten am Boden gerade
    // abgeschnitten; der Kopf (Khimar) als eigener Kreis, solange er den Boden nicht beruehrt. Ohne clipPath: der fuehrte
    // im Render zu einzelnen Bildern ohne Figur (Flackern).
    const pad = 30, ow = 6, headCover = headR + 10;
    const ring = (c: P2, r: number, n = 16): P2[] => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((i / n) * 2 * Math.PI), c[1] + r * Math.sin((i / n) * 2 * Math.PI)] as P2);
    const joints: P2[] = [s.shoulder, s.hip, s.leg[0][0], s.leg[1][0], s.leg[0][1], s.leg[1][1], s.leg[0][2], s.leg[1][2], s.arm[0][0], s.arm[1][0], s.arm[0][1], s.arm[1][1]];
    const pts0: P2[] = joints.flatMap((j) => ring(j, pad));
    // Saum: das Gewand faellt bis zum Boden und weitet sich dort leicht
    for (const q of [s.leg[0][1], s.leg[1][1], s.leg[0][2], s.leg[1][2]]) if (q[1] > -60) pts0.push([q[0] - 40, 0], [q[0] + 36, 0]);
    const headTouches = s.head[1] + headCover > -ow;
    if (headTouches) pts0.push(...ring(s.head, headCover));
    else pts0.push(...ring(s.head, pad));
    const h = hull(pts0.map((q) => [q[0], Math.min(q[1], -ow / 2)] as P2));
    const shapes = (fill: string, extra: number) => (
      <g>
        <polygon points={pts(h)} fill={fill} stroke={fill} strokeWidth={extra} strokeLinejoin="round" />
        {!headTouches && <circle cx={s.head[0]} cy={s.head[1]} r={headCover + extra / 2} fill={fill} />}
      </g>
    );
    body = (
      <g>
        {shapes(W, 2 * ow)}
        {shapes("#000000", 0)}
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {glow > 0.01 && <g filter={`url(#${id}-hi)`} opacity={Math.min(1, glow) * 0.75}>{body}</g>}
      <g filter={`url(#${id})`}>{body}</g>
    </g>
  );
};
