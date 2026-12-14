// Heller, ruhiger Grund: kuehles Off-White, perspektivisches Raster, zwei weich wandernde Farbflaechen (Petrol, Indigo), feines Korn.
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, W, H } from "./theme";

export const Backdrop: React.FC<{ accent: string; energy?: number }> = ({ energy = 0 }) => {
  const f = useCurrentFrame();
  const { durationInFrames: N } = useVideoConfig();
  const p = f / N;
  const ph = p * Math.PI * 2;
  const VX = W / 2, VY = 1020;
  const rows = Array.from({ length: 14 }, (_, i) => {
    const k = ((i + p * 4) % 14) / 14;
    const y = VY + Math.pow(k, 2.2) * (H - VY + 200);
    return <line key={`h${i}`} x1={0} x2={W} y1={y} y2={y} stroke={C.text} strokeWidth={1.5} opacity={0.02 + 0.06 * k} />;
  });
  const cols = Array.from({ length: 19 }, (_, i) => {
    const x = (i - 9) * 260;
    return <line key={`v${i}`} x1={VX + x * 0.04} y1={VY} x2={VX + x * 2.2} y2={H + 200} stroke={C.text} strokeWidth={1.5} opacity={0.05} />;
  });
  const a = energy > 0.5 ? "40" : "2A";
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #F6F7F9 0%, #EBEFF3 55%, #DFE5EC 100%)" }} />
      <div style={{ position: "absolute", width: 1300, height: 1300, borderRadius: 650, left: -420 + Math.sin(ph) * 140, top: 120 + Math.cos(ph) * 160, background: `radial-gradient(closest-side, ${C.teal}${a} 0%, transparent 100%)` }} />
      <div style={{ position: "absolute", width: 1300, height: 1300, borderRadius: 650, left: 260 - Math.sin(ph) * 140, top: 760 + Math.sin(ph * 2) * 140, background: `radial-gradient(closest-side, ${C.indigo}${a} 0%, transparent 100%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{rows}{cols}</svg>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(closest-side at 50% 46%, transparent 65%, rgba(14,26,36,0.10) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.05, mixBlendMode: "multiply", backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "540px 960px", backgroundPosition: `${(f * 137) % 540}px ${(f * 89) % 960}px` }} />
    </AbsoluteFill>
  );
};
