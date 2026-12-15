// Stil v2: harte Schnitte zwischen Szenen, je Szene ein Grund (hell / Leitfarbe / Nachtblau), feines Korn.
// Ende: die letzten 0,5 s blenden in Bild 0 ueber (nahtloser Loop).
import React from "react";
import { AbsoluteFill, Freeze, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES, Scene2, bgColor } from "./Scenes2";
import { bgFill, CORE, CoreCtx, RahmenCtx, RahmenStil } from "./theme2";
import { r, blur } from "../lib";

export type TL2 = { version: 2; durationInFrames: number; totalSeconds: number; lead: string; leadDeep?: string; look?: "dark" | "black"; core?: boolean; rahmen?: RahmenStil; clipFile: string; speaker: string; scenes: Scene2[]; loop: { echoSeconds: number } };

const Frame: React.FC<{ tl: TL2 }> = ({ tl }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const s = tl.scenes.find((x) => t >= x.from && t < x.to) ?? tl.scenes[tl.scenes.length - 1];
  const Comp = SCENES[s.type];
  const push = interpolate(t, [s.from, s.to], [1, 1.025], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); // ruhiger Kamera-Schub
  const black = tl.look === "black";
  const dark = tl.look === "dark" || black;
  // Fokuszug beim Szenenstart (Tiefenunschaerfe statt Ueberblende), Kamera treibt leicht
  const focus = dark && s.from > 0 ? r(t, s.from, s.from + 0.3, 1, 0) : 0;
  const drift = dark ? `${(Math.sin(t * 0.7) * 6).toFixed(2)}px ${(Math.cos(t * 0.53) * 5).toFixed(2)}px` : "0px 0px";
  const lead = s.bg === "light" && tl.leadDeep ? tl.leadDeep : tl.lead;
  return (
    <AbsoluteFill style={{ background: black ? "#000" : dark ? bgFill(s.bg, tl.lead) : bgColor(s.bg, tl.lead) }}>
      {/* Randabfall nur auf dem Grund, unter dem Inhalt (Rednerbild bleibt unveraendert) */}
      {dark && !black && <AbsoluteFill style={{ background: "radial-gradient(130% 90% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0," + (s.bg === "light" ? 0.16 : 0.42) + ") 100%)" }} />}
      <AbsoluteFill style={{ scale: String(push * (1 + focus * 0.035)), translate: drift, transformOrigin: "50% 42%", filter: blur(focus * 14) }}>
        <RahmenCtx.Provider value={tl.rahmen}><CoreCtx.Provider value={!!tl.core}>
          {tl.core ? (
            <AbsoluteFill style={{ transformOrigin: "0 0", translate: `${CORE.x - CORE.srcX * CORE.s}px ${CORE.y - CORE.srcY * CORE.s}px`, scale: String(CORE.s) }}>
              <Comp t={t} s={s} lead={lead} src={tl.clipFile} speakerName={tl.speaker} />
            </AbsoluteFill>
          ) : <Comp t={t} s={s} lead={lead} src={tl.clipFile} speakerName={tl.speaker} />}
        </CoreCtx.Provider></RahmenCtx.Provider>
      </AbsoluteFill>
      <AbsoluteFill style={{ display: black ? "none" : undefined, opacity: s.bg === "light" ? 0.05 : dark ? 0.06 : 0.035, mixBlendMode: s.bg === "light" ? "multiply" : "screen", backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "540px 960px", backgroundPosition: `${(f * 137) % 540}px ${(f * 89) % 960}px` }} />
    </AbsoluteFill>
  );
};

export const VideoV2: React.FC<{ tl: TL2 }> = ({ tl }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = tl.durationInFrames; // nicht runden: sonst bleibt das letzte Bild ausserhalb der Echo-Sequenz (schwarz)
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
