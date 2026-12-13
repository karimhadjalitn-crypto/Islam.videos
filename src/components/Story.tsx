import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { colors, fonts } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// Echo hinter dem Hook-Text: zwei blasse Kopien, die versetzt nachhallen ("Over and over"). Reine Deko, kein Text zum Messen.
export const EchoGhost: React.FC<{ text: string; at: number; size: number; accent: string }> = ({ text, at, size, accent }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[1, 2].map((k) => (
        <div
          key={k}
          aria-hidden
          style={{
            position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: fonts.serif, fontWeight: 600, fontSize: size, lineHeight: 1.15, color: accent,
            opacity: interpolate(f, [at + k * 4, at + k * 4 + 3, at + 40 + k * 8], [0, 0.2 / k, 0], clamp),
            translate: `0px ${-k * 44}px`, scale: 1 + k * 0.05, filter: `blur(${k * 3}px)`,
          }}
        >
          {text}
        </div>
      ))}
    </>
  );
};

// Wellen, die sich wiederholt ausbreiten ("immer wieder").
export const Ripple: React.FC<{ size: number; accent: string; period?: number; from?: number }> = ({ size, accent, period = 24, from = 0 }) => {
  const f = useCurrentFrame();
  const c = size / 2;
  const appear = interpolate(f, [from, from + 8], [0, 1], clamp);
  return (
    <svg width={size} height={size} style={{ opacity: appear }}>
      {[0, 1, 2].map((k) => {
        const t = (((f - from) / period + k / 3) % 1 + 1) % 1;
        return <circle key={k} cx={c} cy={c} r={14 + t * (c - 20)} fill="none" stroke={accent} strokeWidth={5 - t * 3} opacity={(1 - t) * 0.8} />;
      })}
      <circle cx={c} cy={c} r={12} fill={accent} />
    </svg>
  );
};

// Ring mit Fragezeichen (offene Frage).
export const QuestionRing: React.FC<{ at: number; size: number; accent: string }> = ({ at, size, accent }) => {
  const f = useCurrentFrame();
  const c = size / 2;
  const r = c - 12;
  const len = 2 * Math.PI * r;
  const p = interpolate(f, [at, at + 12], [0, 1], { ...clamp, easing: ease });
  const pulse = 1 + 0.04 * Math.sin((f - at) / 4);
  return (
    <div style={{ position: "relative", width: size, height: size, scale: pulse, opacity: interpolate(f, [at - 3, at + 2], [0, 1], clamp) }}>
      <svg width={size} height={size}>
        <circle cx={c} cy={c} r={r} fill="none" stroke={`${colors.text}22`} strokeWidth={10} />
        <circle cx={c} cy={c} r={r} fill="none" stroke={accent} strokeWidth={10} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} transform={`rotate(-90 ${c} ${c})`} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div data-tb="text" style={{ fontFamily: fonts.serif, fontWeight: 600, fontSize: size * 0.62, lineHeight: 1, color: accent, opacity: interpolate(f, [at + 4, at + 8], [0, 1], clamp), scale: interpolate(f, [at + 4, at + 12], [0.5, 1], { ...clamp, easing: ease }) }}>?</div>
      </div>
    </div>
  );
};

// Hervorgehobene Karte fuer Verse/Hadithe/Kernaussagen: Rahmen, Glanz, leichter Zoom beim Auftauchen.
export const Card: React.FC<{ at: number; accent: string; label?: string; children: React.ReactNode; pad?: string; maxW?: number; gap?: number }> = ({ at, accent, label, children, pad = "26px 34px 30px", maxW, gap = 34 }) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        opacity: interpolate(f, [at, at + 4], [0, 1], clamp),
        scale: interpolate(f, [at, at + 9], [0.93, 1], { ...clamp, easing: ease }),
        border: `3px solid ${accent}`, borderRadius: 30, padding: pad, background: `linear-gradient(${accent}14, ${accent}14), ${colors.bg}`,
        boxShadow: `0 0 46px ${accent}40, inset 0 0 30px ${accent}18`, display: "flex", flexDirection: "column", alignItems: "center", gap, maxWidth: maxW, marginLeft: maxW ? "auto" : undefined, marginRight: maxW ? "auto" : undefined,
      }}
    >
      {label && <div data-tb="text" style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: accent }}>{label}</div>}
      {children}
    </div>
  );
};

// Replay-Pfeil: dreht sich einmal, zeigt "gleich geht es wieder von vorn los".
export const ReplayIcon: React.FC<{ at: number; size: number; accent: string }> = ({ at, size, accent }) => {
  const f = useCurrentFrame();
  const rot = interpolate(f, [at, at + 24], [0, -360], { ...clamp, easing: Easing.bezier(0.5, 0, 0.2, 1) });
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ rotate: `${rot}deg`, opacity: interpolate(f, [at, at + 6], [0, 1], clamp) }}>
      <path d="M38 24a14 14 0 1 1-4.1-9.9" fill="none" stroke={accent} strokeWidth={4.5} strokeLinecap="round" />
      <path d="M36 6v10H26" fill="none" stroke={accent} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
