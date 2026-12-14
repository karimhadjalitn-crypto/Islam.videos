// Redner-Clip: durchgehendes Rednerbild (wechselt Groesse/versteckt sich) + Szenen mit kinetischer Typografie und Motion-Grafik.
import React from "react";
import { AbsoluteFill, Freeze, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "./Backdrop";
import { Speaker, SpeakerState } from "./Speaker";
import { Hook, Better, Bento, United, Chips, Impact, Subs, Shot, Wd } from "./Shots";
import { SAFE, C, F } from "./theme";

export type ClipTL = {
  durationInFrames: number; totalSeconds: number; accent: string; clipFile: string; speaker: string; source: string;
  shots: Shot[]; subs: { from: number; to: number; words: Wd[] }[];
  speakerKeys: { t: number; s: SpeakerState; dur?: number; tilt?: number }[];
  loop: { echoSeconds: number };
};

const SHOTS: Record<string, React.FC<{ t: number; s: Shot; accent: string }>> = { hook: Hook, better: Better, bento: Bento, united: United, chips: Chips, impact: Impact };

const Scene: React.FC<{ tl: ClipTL }> = ({ tl }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const accent = tl.accent;
  const cur = tl.shots.find((s) => t >= s.from && t < s.to) ?? tl.shots.at(-1)!;
  return (
    <AbsoluteFill>
      <Backdrop accent={accent} energy={cur.type === "impact" || cur.type === "united" ? 1 : 0} />
      <Speaker t={t} keys={tl.speakerKeys} src={tl.clipFile} name={tl.speaker} accent={accent} />
      {tl.shots.map((s, i) => {
        if (t < s.from - 0.01 || t > s.to + 0.01) return null;
        const Comp = SHOTS[s.type];
        return <Comp key={i} t={t} s={s} accent={accent} />;
      })}
      {cur.subs ? <Subs t={t} subs={tl.subs} accent={accent} /> : null}
      <div style={{ position: "absolute", left: SAFE.x, top: SAFE.y + SAFE.h - 34, fontFamily: F.display, fontWeight: 500, fontSize: 24, letterSpacing: 1.5, color: C.text, opacity: 0.7, display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 9, height: 9, background: C.indigo, display: "inline-block" }} />{tl.source}
      </div>
    </AbsoluteFill>
  );
};

export const VideoClip: React.FC<{ tl: ClipTL }> = ({ tl }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.round(tl.totalSeconds * fps);
  const echoAt = Math.round((tl.totalSeconds - tl.loop.echoSeconds) * fps);
  const k = interpolate(f, [echoAt, echoAt + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <AbsoluteFill style={{ opacity: 1 - k }}><Scene tl={tl} /></AbsoluteFill>
      <Sequence from={echoAt} durationInFrames={Math.max(1, total - echoAt)}>
        <AbsoluteFill style={{ opacity: k }}><Freeze frame={0}><Scene tl={tl} /></Freeze></AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
