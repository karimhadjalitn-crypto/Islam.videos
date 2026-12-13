import React from "react";
import { Composition, AbsoluteFill } from "remotion";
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
  "Test-EndCard": <EndCard line={"Say: He is Allah, the One.".split(" ").map((t, i) => ({ text: t, start: i * 0.2, end: i * 0.2 + 0.2, key: i > 3 }))} cta="Save this for later." ctaFrom={0} handle={config.channel.handle} accent={accent} />,
};

export const Root: React.FC = () => (
  <>
    {Object.entries(stills).map(([id, node]) => (
      <Composition key={id} id={id} width={W} height={H} fps={FPS} durationInFrames={240} component={() => <Test id={id}>{node}</Test>} />
    ))}
  </>
);

void AbsoluteFill;
void FPS;
