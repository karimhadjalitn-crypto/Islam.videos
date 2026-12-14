import React from "react";
import { Composition } from "remotion";
import { W, H, FPS } from "./theme";
import { fontsReady } from "./fonts";
import { VideoClip, ClipTL } from "./VideoClip";
import fixture from "../content/ayman-1/timeline.json";
import { VideoV2, TL2 } from "./v2/VideoV2";
import fixture2 from "../content/ayman-2/timeline.json";

void fontsReady;
export const Root: React.FC = () => (
  <>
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
  <Composition
    id="ClipV2"
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={fixture2.durationInFrames}
    defaultProps={{ tl: fixture2 as unknown as TL2 }}
    calculateMetadata={({ props }) => ({ durationInFrames: (props as { tl: TL2 }).tl.durationInFrames })}
    component={({ tl }: { tl: TL2 }) => <VideoV2 tl={tl} />}
  />
  </>
);
