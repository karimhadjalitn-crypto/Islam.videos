import React from "react";
import { Composition, AbsoluteFill, Sequence } from "remotion";
import { W, H, FPS, CONTENT, accents } from "./theme";
import { fontsReady } from "./fonts";
import { Frame } from "./components/Frame";
import { WordReveal, Word } from "./components/WordReveal";
import { VersePanel } from "./components/VersePanel";
import { SourceLine } from "./components/SourceLine";
import { Counter } from "./components/Counter";
import { Diagram } from "./components/Diagram";
import { EndCard } from "./components/EndCard";
import testdata from "./testdata.json";
import config from "../config/config.json";
import { Video } from "./Video";
import ikhlas from "../content/ikhlas/timeline.json";
import fixtureA from "../content/al-ikhlas-a/timeline.json";
import { VideoGeneric, TimelineA } from "./VideoGeneric";
import { VideoB, TimelineB } from "./VideoB";
import fixtureB from "../content/al-asr/timeline.json";
import { PoseSheet, PoseDebug } from "./figure/PoseSheet";
import { VideoF, TimelineF } from "./VideoF";
import fixtureF from "../content/sujud/timeline.json";

void fontsReady;
const accent = accents.gold;
const words: Word[] = "Four verses answer one question: who is your Lord?".split(" ").map((t, i) => ({ text: t, start: i * 0.2, end: i * 0.2 + 0.2, key: t === "one" || t === "Lord?" }));

const Box: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 0 }) => (
  <div style={{ position: "absolute", left: CONTENT.x, top: CONTENT.y + top, width: CONTENT.w }}>{children}</div>
);

const Test: React.FC<{ id: string; children: React.ReactNode }> = ({ children }) => <Frame accent={accent}>{children}</Frame>;

const stills: Record<string, React.ReactNode> = {
  "Test-WordReveal": <Box top={300}><WordReveal words={words} accent={accent} /></Box>,
  "Test-VersePanel": <Box top={40}><VersePanel verses={testdata.verses} activeFrames={[0, 60, 120, 180]} accent={accent} /></Box>,
  "Test-SourceLine": <SourceLine text="Surah al-Ikhlas · 112:1–4 · Saheeh International" accent={accent} />,
  "Test-Counter": <Box top={400}><Counter from={1} to={4} start={0} duration={30} accent={accent} label="verses" /></Box>,
  "Test-Diagram": <Box top={160}><Diagram center="One" rings={["Eternal Refuge", "Not begotten", "No equal"]} revealFrames={[0, 20, 40]} accent={accent} size={CONTENT.w} /></Box>,
  "Test-EndCard": <EndCard line={"Say: He is Allah, the One.".split(" ").map((t, i) => ({ text: t, start: i * 0.2, end: i * 0.2 + 0.2, key: i > 3 }))} loopLine={"Now hear how it began.".split(" ").map((t, i) => ({ text: t, start: 0.5 + i * 0.2, end: 0.7 + i * 0.2 }))} loopAt={10} lineTop={CONTENT.y + 300} loopTop={CONTENT.y + 600} cta="Save this for later." ctaFrom={0} handle={config.channel.handle} accent={accent} />,
};


// Fixtures fuer die Tests der technischen Pruefung (Fix-Good soll bestehen, Fix-Bad absichtlich durchfallen).
const quick = (t: string, key = false): Word[] => t.split(" ").map((x, i) => ({ text: x, start: i * 0.1, end: i * 0.1 + 0.1, key: key && i === 0 }));
const FixGood: React.FC = () => (
  <Frame accent={accent}>
    <Sequence from={0} durationInFrames={60}>
      <Box top={40}><VersePanel verses={testdata.verses.slice(0, 2)} activeFrames={[0, 30]} accent={accent} /></Box>
      <SourceLine text="Surah al-Ikhlas · 112:1–2 · Saheeh International" accent={accent} />
    </Sequence>
    <Sequence from={60} durationInFrames={60}>
      <Box top={300}><WordReveal words={quick("A calm sentence without religious content.")} accent={accent} /></Box>
    </Sequence>
  </Frame>
);
const FixBad: React.FC = () => (
  <Frame accent={accent}>
    <Sequence from={0} durationInFrames={60}>
      <Box top={40}><VersePanel verses={testdata.verses.slice(0, 2)} activeFrames={[0, 30]} accent={accent} /></Box>
    </Sequence>
    <Sequence from={60} durationInFrames={60}>
      <Box top={300}><WordReveal words={quick("First line sits here.")} accent={accent} /></Box>
      <Box top={320}><WordReveal words={quick("Second line overlaps it.")} accent={accent} /></Box>
      <Box top={-150}><WordReveal words={quick("Third line in the top margin.")} accent={accent} fontSize={60} /></Box>
    </Sequence>
  </Frame>
);

export const Root: React.FC = () => (
  <>
    <Composition id="Video-ikhlas" width={W} height={H} fps={FPS} durationInFrames={ikhlas.durationInFrames} component={() => <Video tl={ikhlas as never} />} />
    {/* Format A: beliebiges Thema; Zeitplan kommt per --props (scripts/make-video.mjs), Standard ist das Testbeispiel */}
    <Composition
      id="Video-topic"
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={fixtureA.durationInFrames}
      defaultProps={{ tl: fixtureA as unknown as TimelineA }}
      calculateMetadata={({ props }) => ({ durationInFrames: (props as { tl: TimelineA }).tl.durationInFrames })}
      component={({ tl }: { tl: TimelineA }) => <VideoGeneric tl={tl} />}
    />
    {/* Format B: Kurzformat; Zeitplan per --props, Standard ist das Testbeispiel (al-Asr) */}
    <Composition
      id="Video-topic-b"
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={fixtureB.durationInFrames}
      defaultProps={{ tl: fixtureB as unknown as TimelineB }}
      calculateMetadata={({ props }) => ({ durationInFrames: (props as { tl: TimelineB }).tl.durationInFrames })}
      component={({ tl }: { tl: TimelineB }) => <VideoB tl={tl} />}
    />
    {/* Figuren-Video (Strichmaennchen): Zeitplan per --props, Standard ist das Sujud-Video */}
    <Composition
      id="Video-figur"
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={fixtureF.durationInFrames}
      defaultProps={{ tl: fixtureF as unknown as TimelineF }}
      calculateMetadata={({ props }) => ({ durationInFrames: (props as { tl: TimelineF }).tl.durationInFrames })}
      component={({ tl }: { tl: TimelineF }) => <VideoF tl={tl} />}
    />
    <Composition id="Figur-Debug" width={W} height={H} fps={FPS} durationInFrames={1} component={PoseDebug} />
    <Composition id="Figur-Posen" width={W} height={H} fps={FPS} durationInFrames={1} component={PoseSheet} />
    <Composition id="Fix-Good" width={W} height={H} fps={FPS} durationInFrames={120} component={FixGood} />
    <Composition id="Fix-Bad" width={W} height={H} fps={FPS} durationInFrames={120} component={FixBad} />
    {Object.entries(stills).map(([id, node]) => (
      <Composition key={id} id={id} width={W} height={H} fps={FPS} durationInFrames={240} component={() => <Test id={id}>{node}</Test>} />
    ))}
  </>
);

void AbsoluteFill;
void FPS;
