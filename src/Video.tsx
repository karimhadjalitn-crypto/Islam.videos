import React from "react";
import { Sequence, interpolate, useCurrentFrame } from "remotion";
import { CONTENT, colors, fonts, FPS } from "./theme";
import { fontsReady } from "./fonts";
import { Frame } from "./components/Frame";
import { WordReveal, Word } from "./components/WordReveal";
import { VersePanel, Verse } from "./components/VersePanel";
import { SourceLine } from "./components/SourceLine";
import { Counter } from "./components/Counter";
import { Diagram } from "./components/Diagram";
import { EndCard } from "./components/EndCard";

void fontsReady;

export type Timeline = {
  durationInFrames: number;
  handle: string;
  accent: string;
  sentences: { id: string; from: number; to: number; words: Word[] }[];
  verses: Verse[];
  hadith: { arabic: string; source: string };
};

const fr = (sec: number) => Math.round(sec * FPS);
const Box: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: "absolute", left: CONTENT.x + 8, top: CONTENT.y + top, width: CONTENT.w - 8 }}>{children}</div>
);

// Eine Zeitspanne [from,to] (Sekunden) als Sequence; Wortzeiten werden auf den Sequenzbeginn bezogen.
const Span: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => (
  <Sequence from={fr(from)} durationInFrames={Math.max(1, fr(to) - fr(from))}>{children}</Sequence>
);
const rel = (words: Word[], from: number): Word[] => words.map((w) => ({ ...w, start: w.start - from, end: w.end - from }));

export const Video: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const frame = useCurrentFrame();
  const S = (id: string) => tl.sentences.find((s) => s.id === id)!;
  const accent = tl.accent;
  const [s1, s2, s3, s4, s5, s6, s7, s9, s10, s11, s12] = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s9", "s10", "s11", "s12"].map(S);
  const panelFrom = s3.from;
  const panelTo = s11.from;
  const active = [s3, s5, s7, s9].map((s) => fr(s.words[0].start) - fr(panelFrom));
  const src = (s: { from: number; to: number }, text: string) => (
    <Span from={s.from} to={s.to}><SourceLine text={text} accent={accent} /></Span>
  );
  const explain = (s: typeof s4) => (
    <Span from={s.from} to={s.to}>
      <Box top={1000}><WordReveal words={rel(s.words, s.from)} accent={accent} fontSize={48} /></Box>
    </Span>
  );
  const four = s2.words.find((w) => w.text === "four")!;
  const nothing = s12.words.find((w) => w.text === "Nothing")!;
  const fadeIn = (from: number) => interpolate(frame, [fr(from), fr(from) + 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Frame accent={accent}>
      <Span from={s1.from} to={s1.to}>
        <Box top={330}><WordReveal words={rel(s1.words, s1.from)} accent={accent} fontSize={100} /></Box>
      </Span>

      <Span from={s2.from} to={s2.to}>
        <Box top={120}><WordReveal words={rel(s2.words, s2.from)} accent={accent} fontSize={84} /></Box>
        <Box top={700}><Counter from={1} to={4} start={fr(four.start) - fr(s2.from)} duration={24} accent={accent} label="verses" /></Box>
      </Span>
      {src(s2, "Quran · Surah al-Ikhlas · 112:1–4")}

      <Span from={panelFrom} to={panelTo}>
        <Box top={40}><VersePanel verses={tl.verses} activeFrames={active} accent={accent} /></Box>
      </Span>
      {explain(s4)}
      {explain(s6)}
      {explain(s10)}
      {src(s3, "Quran · 112:1 · Saheeh International")}
      {src(s4, "Tafsir Ibn Kathir (Abridged) · 112:1")}
      {src(s5, "Quran · 112:2 · Saheeh International")}
      {src(s6, "Tafsir at-Tabari & Ibn Kathir (Abridged) · 112:2")}
      {src(s7, "Quran · 112:3 · Saheeh International")}
      {src(s9, "Quran · 112:4 · Saheeh International")}
      {src(s10, "Tafsir Ibn Kathir (Abridged) · 112:4")}

      <Span from={s11.from} to={s11.to}>
        <Box top={40}>
          <div
            data-tb="arabic"
            dir="rtl"
            lang="ar"
            style={{ fontFamily: fonts.arabic, fontSize: 64, lineHeight: 1.7, color: colors.text, textAlign: "right", opacity: fadeIn(s11.from) }}
          >
            {tl.hadith.arabic}
          </div>
        </Box>
        <Box top={520}><WordReveal words={rel(s11.words, s11.from)} accent={accent} fontSize={50} /></Box>
      </Span>
      {src(s11, tl.hadith.source)}

      <Span from={s12.from} to={s12.to}>
        <Box top={20}>
          <div style={{ display: "flex", justifyContent: "center" }}>
          <Diagram
            center="One"
            rings={["Eternal Refuge", "Not begotten", "No equal"]}
            revealFrames={[0, 2, 4].map((i) => fr(s12.words[i].start) - fr(s12.from))}
            accent={accent}
            size={680}
          />
          </div>
        </Box>
        <EndCard
          line={rel(s12.words, s12.from)}
          cta="Save this to return to it."
          ctaFrom={fr(nothing.start) - fr(s12.from)}
          handle={tl.handle}
          accent={accent}
          lineTop={CONTENT.y + 740}
          lineSize={80}
        />
      </Span>
      {src(s12, "Quran · 112:4 · Saheeh International")}
    </Frame>
  );
};
