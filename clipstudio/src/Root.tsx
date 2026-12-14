import React from "react";
import { Composition } from "remotion";
import { W, H, FPS } from "./theme";
import { fontsReady } from "./fonts";
import { VideoClip, ClipTL } from "./VideoClip";
import fixture from "../content/ayman-1/timeline.json";

void fontsReady;
export const Root: React.FC = () => (
  <Composition
    id="Clip"
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={fixture.durationInFrames}
    defaultProps={{ tl: fixture as unknown as ClipTL }}
    calculateMetadata={({ props }) => ({ durationInFrames: (props as { tl: ClipTL }).tl.durationInFrames })}
    component={({ tl }: { tl: ClipTL }) => <VideoClip tl={tl} />}
  />
);
