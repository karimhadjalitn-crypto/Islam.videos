import React from "react";
import { AbsoluteFill } from "remotion";
import { colors, CONTENT } from "../theme";
import { LayoutReporter } from "./LayoutReporter";

// Fester Rahmen: dunkler Grund, ein weicher Akzent-Schimmer nur im Inhaltsbereich (nicht in den Sicherheitszonen).
export const Frame: React.FC<{ accent: string; children?: React.ReactNode }> = ({ accent, children }) => (
  <AbsoluteFill style={{ backgroundColor: colors.bg, fontVariantNumeric: "lining-nums" }}>
    <div
      style={{
        position: "absolute",
        left: CONTENT.x,
        top: CONTENT.y,
        width: CONTENT.w,
        height: CONTENT.h,
        background: `radial-gradient(closest-side, ${accent}1F 0%, transparent 100%)`,
      }}
    />
    {children}
    <LayoutReporter />
  </AbsoluteFill>
);
