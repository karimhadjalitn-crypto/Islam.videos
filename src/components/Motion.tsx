import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CONTENT, W, H, colors, fonts } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// Ruhig drehendes geometrisches Muster (8-zackige Sterne), sehr dunkel; keine Figuren.
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const Backdrop: React.FC<{ accent: string; focus?: [number, number][] }> = ({ accent, focus = [] }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: N, fps } = useVideoConfig();
  const t = frame / fps;
  const ph = (frame / N) * Math.PI * 2; // alles periodisch ueber die Videolaenge: Loop ohne Sprung
  // Fokus: waehrend Verse/Hadithe gelesen werden, wird der Hintergrund unscharf und dunkler
  const fo = focus.reduce((m, [a, b]) => Math.max(m, interpolate(t, [a - 0.15, a + 0.1, b - 0.1, b + 0.15], [0, 1, 1, 0], clamp)), 0);
  const star = (r: number) => {
    const pts: string[] = [];
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      const rr = i % 2 === 0 ? r : r * 0.78;
      pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, filter: fo > 0.01 ? `blur(${fo * 7}px)` : "none", opacity: 1 - fo * 0.45 }}>
      {Array.from({ length: 34 }, (_, i) => {
        const k = 1 + Math.floor(hash(i + 9) * 3); // ganze Umlaeufe pro Video
        const x = CONTENT.x + hash(i) * CONTENT.w;
        const y = CONTENT.y + ((((hash(i + 50) - (frame / N) * k) * CONTENT.h) % CONTENT.h) + CONTENT.h) % CONTENT.h;
        const tw = 0.5; // kein Funkeln: ruhiger Hintergrund (Feedback v4)
        return <circle key={i} cx={x} cy={y} r={1.5 + hash(i + 20) * 2.5} fill={accent} opacity={0.05 + 0.13 * tw} />;
      })}
      <g transform={`translate(${CONTENT.x + CONTENT.w / 2} ${CONTENT.y + CONTENT.h / 2}) rotate(${(frame / N) * 45}) scale(${1.05 + 0.03 * Math.sin(ph)})`}>
        {[180, 300, 430, 570, 720].map((r, i) => (
          <polygon key={r} points={star(r)} fill="none" stroke={accent} strokeWidth={2} opacity={0.11 - i * 0.015} transform={`rotate(${i % 2 ? 11.25 : 0})`} />
        ))}
      </g>
    </svg>
  );
};

// Alles ausser dem Fokus: ab Frame `from` (lokal) bis `to` unscharf und gedimmt.
export const Defocus: React.FC<{ from: number; to?: number; amount?: number; children: React.ReactNode }> = ({ from, to = 1e9, amount = 1, children }) => {
  const f = useCurrentFrame();
  const d = interpolate(f, [from, from + 6, to - 4, to], [0, 1, 1, 0], clamp) * amount;
  return <div style={{ filter: d > 0.01 ? `blur(${d * 7}px)` : "none", opacity: 1 - d * 0.6 }}>{children}</div>;
};

// Szenen-Rahmen: Einblendung (aufsteigen, kurz unscharf), Ausblendung am Ende.
export const SceneIn: React.FC<{ dur: number; enter?: boolean; exit?: boolean; children: React.ReactNode }> = ({ dur, enter = true, exit = true, children }) => {
  const f0 = useCurrentFrame();
  const f = enter ? f0 : Math.max(f0, 12); // ohne Einblendung: ab Frame 0 voll sichtbar (Hook)
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: interpolate(f, [0, 4], [0, 1], clamp) * (exit ? interpolate(f0, [dur - 4, dur], [1, 0], clamp) : 1),
        filter: f < 4 ? `blur(${interpolate(f, [0, 4], [8, 0], clamp)}px)` : "none",
        translate: `0px ${interpolate(f, [0, 8], [40, 0], { ...clamp, easing: ease })}px`, // keine Drift: sonst wandert Text in die Sicherheitszone
      }}
    >
      {children}
    </div>
  );
};

// Fortschritt "Vers n von 4" oben im Inhaltsbereich.
export const Progress: React.FC<{ current: number; total: number; accent: string }> = ({ current, total, accent }) => {
  const f = useCurrentFrame();
  const gap = 14;
  const w = (CONTENT.w - 16 - gap * (total - 1)) / total;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap }}>
        {Array.from({ length: total }, (_, i) => (
          <div key={i} style={{ width: w, height: 6, background: `${colors.text}26`, borderRadius: 3, overflow: "hidden" }}>
            <div style={{ height: "100%", background: accent, width: `${i < current - 1 ? 100 : i === current - 1 ? interpolate(f, [4, 22], [0, 100], { ...clamp, easing: ease }) : 0}%` }} />
          </div>
        ))}
      </div>
      <div data-tb="text" style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: accent }}>
        VERSE {current} / {total}
      </div>
    </div>
  );
};

// Kaertchen, das zum Zeitpunkt `at` (Frames) einspringt; `on` hebt es hervor, `dim` blendet es zurueck.
export const Chip: React.FC<{ at: number; accent: string; text: string; note?: string; on?: number; dim?: number; size?: number; row?: boolean }> = ({ at, accent, text, note, on, dim, size = 40, row }) => {
  const f = useCurrentFrame();
  const hi = on === undefined ? 0 : interpolate(f, [on, on + 8], [0, 1], clamp);
  const lo = dim === undefined ? 1 : interpolate(f, [dim, dim + 8], [1, 0.4], clamp);
  return (
    <div
      style={{
        opacity: interpolate(f, [at, at + 4], [0, 1], clamp) * lo,
        scale: interpolate(f, [at, at + 10], [0.86, 1], { ...clamp, easing: ease }),
        border: `2px solid ${accent}`,
        background: `${accent}${hi > 0.5 ? "30" : "10"}`,
        borderRadius: 18,
        padding: row ? "8px 20px" : "16px 24px",
        display: "flex",
        flexDirection: row ? "row" : "column",
        alignItems: row ? "center" : undefined,
        justifyContent: row ? "space-between" : undefined,
        gap: row ? 16 : 6,
      }}
    >
      <div data-tb="text" style={{ fontFamily: fonts.serif, fontWeight: 600, fontSize: size, lineHeight: 1.1, color: colors.text }}>{text}</div>
      {note && <div data-tb="text" style={{ fontFamily: fonts.sans, fontWeight: 500, fontSize: 24, letterSpacing: 2, color: accent }}>{note}</div>}
    </div>
  );
};

// Ring, der sich zu einem Drittel fuellt (Hook: "ein Drittel des Qur'an").
export const ThirdRing: React.FC<{ at: number; accent: string; size: number }> = ({ at, accent, size }) => {
  const f = useCurrentFrame();
  const c = size / 2;
  const r = c - 14;
  const len = 2 * Math.PI * r;
  const p = interpolate(f, [at, at + 18], [0, 1 / 3], { ...clamp, easing: ease });
  return (
    <div style={{ position: "relative", width: size, height: size, opacity: interpolate(f, [at - 12, at - 4], [0, 1], clamp) }}>
      <svg width={size} height={size}>
        <circle cx={c} cy={c} r={r} fill="none" stroke={`${colors.text}22`} strokeWidth={14} />
        <circle cx={c} cy={c} r={r} fill="none" stroke={accent} strokeWidth={14} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} transform={`rotate(-90 ${c} ${c})`} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div data-tb="text" style={{ fontFamily: fonts.serif, fontWeight: 600, fontSize: size * 0.3, lineHeight: 1, color: accent, scale: interpolate(f, [at + 6, at + 16], [0.6, 1], { ...clamp, easing: ease }), opacity: interpolate(f, [at + 6, at + 10], [0, 1], clamp) }}>
          1/3
        </div>
        <div data-tb="text" style={{ fontFamily: fonts.sans, fontWeight: 500, fontSize: 26, letterSpacing: 3, color: colors.text, marginTop: 22, opacity: interpolate(f, [at + 12, at + 18], [0, 0.8], clamp) }}>
          OF THE QUR'AN
        </div>
      </div>
    </div>
  );
};

// Gleichheitszeichen, das zum Zeitpunkt `at` durchgestrichen wird (keine Darstellung von etwas Lebendigem).
export const NotEqual: React.FC<{ from: number; at: number; accent: string; size: number }> = ({ from, at, accent, size }) => {
  const f = useCurrentFrame();
  const bar = interpolate(f, [from, from + 12], [0, 1], { ...clamp, easing: ease });
  const slash = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: ease });
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 100 100">
      <line x1={20} y1={40} x2={20 + 60 * bar} y2={40} stroke={colors.text} strokeWidth={6} strokeLinecap="round" />
      <line x1={20} y1={62} x2={20 + 60 * bar} y2={62} stroke={colors.text} strokeWidth={6} strokeLinecap="round" />
      <line x1={64} y1={18} x2={64 - 28 * slash} y2={18 + 66 * slash} stroke={accent} strokeWidth={7} strokeLinecap="round" opacity={slash > 0 ? 1 : 0} />
    </svg>
  );
};
