// Format C: Redner-Clip im Rahmen oben, Rede darunter als grosse Schrift (Schluesselwoerter leuchten), Zusatzbilder, Echo-Loop.
// Alles Inhaltliche kommt aus timeline.json (scripts/make-clip.mjs).
import React from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts, colors } from "./theme";
import { Word } from "./components/WordReveal";
import { SourceLine } from "./components/SourceLine";
import { LayoutReporter } from "./components/LayoutReporter";
import { CinemaBackdrop, HookLine } from "./components/Cinema";
import { Box, fr } from "./Video";

export type TimelineC = {
  durationInFrames: number; totalSeconds: number; accent: string; clipFile: string; speaker: string; source: string;
  chunks: { from: number; to: number; words: Word[] }[];
  tones: { from: number; to: number; notches: { label: string; at: number }[] };
  shahada: { from: number; to: number; arabic: string };
  loop: { mode: string; echoSeconds: number };
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const ClipScene: React.FC<{ tl: TimelineC }> = ({ tl }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const now = f / fps;
  const accent = tl.accent;
  const k = tl.chunks.findIndex((c) => now >= c.from && now < c.to);
  const c = tl.chunks[k < 0 ? tl.chunks.length - 1 : k];
  const cIn = c.from <= 0 ? 1 : interpolate(now, [c.from, c.from + 0.12], [0, 1], clamp);
  const T = tl.tones;
  const tOp = interpolate(now, [T.from, T.from + 0.3, T.to - 0.3, T.to], [0, 1, 1, 0], clamp);
  const S = tl.shahada;
  const sOp = interpolate(now, [S.from, S.from + 0.3, S.to - 0.3, S.to], [0, 1, 1, 0], clamp);
  return (
    <>
      {/* Redner im Rahmen */}
      <Box top={0}>
        <div style={{ width: 836, height: 470, borderRadius: 20, overflow: "hidden", boxSizing: "border-box", border: `2px solid ${accent}99`, boxShadow: `0 20px 60px rgba(0,0,0,0.6)`, position: "relative" }}>
          <OffthreadVideo src={staticFile(tl.clipFile)} muted style={{ width: 836, height: 470, objectFit: "cover" }} />
        </div>
      </Box>
      <Box top={492}><div data-tb="text" style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 26, letterSpacing: 8, color: accent }}>{tl.speaker}</div></Box>
      {/* Rede */}
      <Box top={575}>
        <div style={{ opacity: cIn, translate: `0px ${(1 - cIn) * 18}px` }}>
          <HookLine key={k} words={c.words} now={now} size={88} accent={accent} weight={600} />
        </div>
      </Box>
      {/* Zusatzbild 1: Hauttoene als abstrakte Skala (keine Figuren) */}
      <Box top={1030}>
        <div style={{ opacity: tOp, padding: "0 60px" }}>
          <div style={{ position: "relative", height: 18, borderRadius: 9, background: "linear-gradient(90deg, #2A1A12, #7A4B2E, #C48A5E, #E9C9A6, #F6E4D0)" }}>
            {T.notches.map((n, i) => {
              const L = interpolate(now, [n.at, n.at + 0.2], [0, 1], clamp);
              return <div key={i} style={{ position: "absolute", top: -9, left: `${12 + i * 38}%`, width: 36, height: 36, borderRadius: 18, boxSizing: "border-box", border: `3px solid ${accent}`, background: L > 0.5 ? accent : colors.bg, scale: 0.85 + 0.15 * L }} />;
            })}
          </div>
          <div style={{ display: "flex", marginTop: 30 }}>
            {T.notches.map((n, i) => <div key={i} data-tb="text" style={{ position: "relative", left: `${12 + i * 38 - 3}%`, width: 0, whiteSpace: "nowrap", fontFamily: fonts.sans, fontWeight: 700, fontSize: 24, letterSpacing: 5, color: colors.text, opacity: 0.85 }}>{n.label}</div>)}
          </div>
        </div>
      </Box>
      {/* Zusatzbild 2: Glaubensbekenntnis im Original (nur im Bild) */}
      <Box top={985}>
        <div data-tb="arabic" dir="rtl" lang="ar" style={{ opacity: sOp, fontFamily: fonts.arabic, fontSize: 62, lineHeight: 1.5, textAlign: "center", color: colors.text }}>{S.arabic}</div>
      </Box>
      <SourceLine text={tl.source} accent={accent} from={-20} />
    </>
  );
};

export const VideoC: React.FC<{ tl: TimelineC }> = ({ tl }) => {
  const f = useCurrentFrame();
  const total = fr(tl.totalSeconds);
  const echoAt = fr(tl.totalSeconds - tl.loop.echoSeconds);
  return (
    <AbsoluteFill>
      <CinemaBackdrop accent={tl.accent} />
      <AbsoluteFill style={{ opacity: interpolate(f, [echoAt, echoAt + 12], [1, 0], clamp) }}><ClipScene tl={tl} /></AbsoluteFill>
      <Sequence from={echoAt} durationInFrames={Math.max(1, total - echoAt)}>
        <EchoIn dur={total - echoAt}><Freeze frame={0}><ClipScene tl={tl} /></Freeze></EchoIn>
      </Sequence>
      <LayoutReporter />
    </AbsoluteFill>
  );
};
const EchoIn: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, Math.min(12, dur - 1)], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};
