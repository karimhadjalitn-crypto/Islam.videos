// Stil v2: harte Schnitte zwischen Szenen, je Szene ein Grund (hell / Leitfarbe / Nachtblau), feines Korn.
// Ende: die letzten 0,5 s blenden in Bild 0 ueber (nahtloser Loop).
import React from "react";
import { AbsoluteFill, Freeze, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES, Scene2, bgColor } from "./Scenes2";

export type TL2 = { version: 2; durationInFrames: number; totalSeconds: number; lead: string; clipFile: string; speaker: string; scenes: Scene2[]; loop: { echoSeconds: number } };

const Frame: React.FC<{ tl: TL2 }> = ({ tl }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const s = tl.scenes.find((x) => t >= x.from && t < x.to) ?? tl.scenes[tl.scenes.length - 1];
  const Comp = SCENES[s.type];
  const push = interpolate(t, [s.from, s.to], [1, 1.025], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); // ruhiger Kamera-Schub
  return (
    <AbsoluteFill style={{ backgroundColor: bgColor(s.bg, tl.lead) }}>
      <AbsoluteFill style={{ scale: String(push), transformOrigin: "50% 42%" }}>
        <Comp t={t} s={s} lead={tl.lead} src={tl.clipFile} speakerName={tl.speaker} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: s.bg === "light" ? 0.05 : 0.035, mixBlendMode: s.bg === "light" ? "multiply" : "screen", backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "540px 960px", backgroundPosition: `${(f * 137) % 540}px ${(f * 89) % 960}px` }} />
    </AbsoluteFill>
  );
};

export const VideoV2: React.FC<{ tl: TL2 }> = ({ tl }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.round(tl.totalSeconds * fps);
  const echoAt = Math.round((tl.totalSeconds - tl.loop.echoSeconds) * fps);
  const k = interpolate(f, [echoAt, echoAt + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - k }}><Frame tl={tl} /></AbsoluteFill>
      <Sequence from={echoAt} durationInFrames={Math.max(1, total - echoAt)}>
        <AbsoluteFill style={{ opacity: k }}><Freeze frame={0}><Frame tl={tl} /></Freeze></AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
