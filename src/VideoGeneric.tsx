// Format A: allgemeines, datengetriebenes Video fuer jede Sure (Hook, Titel, je Vers Karte + Erklaerung, Hadith, Schluss mit Loop).
// Alles Inhaltliche kommt aus timeline.json (gebaut von scripts/build-timeline-a.mjs); hier steht nur das Layout.
import React from "react";
import { fonts, colors } from "./theme";
import { Frame } from "./components/Frame";
import { WordReveal, Word } from "./components/WordReveal";
import { Verse } from "./components/VersePanel";
import { SourceLine } from "./components/SourceLine";
import { Counter } from "./components/Counter";
import { Diagram } from "./components/Diagram";
import { Backdrop, Defocus, Progress, Chip } from "./components/Motion";
import { QuestionRing, Card } from "./components/Story";
import { Box, Span, Scene, rel, fr, VerseBlock, HookTitle, HOOK_LINE_TOP, HOOK_LINE_SIZE, Mover, FadeOut, FadeIn } from "./Video";

type RoleSentence = { id: string; role: string; verse?: number; from: number; to: number; words: Word[] };
export type TimelineA = {
  durationInFrames: number;
  accent: string;
  sentences: RoleSentence[];
  verses: Verse[];
  chapter: { id: number; name: string; nameArabic: string; verses: number };
  hadith: { arabic: string; source: string; label: string };
  format: {
    surah: number;
    hook: { splitAt: string; ring?: string };
    title: { counterWord: string; countWord: string };
    explain: { label: string; source: string }[];
    hadith: { quoteFrom: string };
    closing: { center: string; rings: string[]; ringWords: number[] };
  };
  loop: { bridge: string };
};

const lf = (sec: number, base: number) => fr(sec) - fr(base);
const widx = (s: RoleSentence, text: string) => {
  const i = s.words.findIndex((x) => x.text === text);
  if (i < 0) throw new Error(`Wort "${text}" fehlt in ${s.id}`);
  return i;
};

export const VideoGeneric: React.FC<{ tl: TimelineA }> = ({ tl }) => {
  const accent = tl.accent;
  const F = tl.format;
  const role = (r: string) => tl.sentences.filter((s) => s.role === r);
  const [hook] = role("hook");
  const [title] = role("title");
  const verses = role("verse");
  const explains = role("explain");
  const [had] = role("hadith");
  const [close] = role("close");
  const name = tl.chapter.nameArabic;
  const verseAt = (vs: RoleSentence) => lf(vs.words[2].start, vs.from) - 2;

  const focus: [number, number][] = [...verses.map((v, i) => [v.words[2].start, explains[i].to] as [number, number]), [had.from + 0.2, close.words[0].start]];

  const hookSplit = widx(hook, F.hook.splitAt);
  const hq = widx(had, F.hadith.quoteFrom);
  const bridgeN = tl.loop.bridge.split(/\s+/).length;
  const bridge = close.words.length - bridgeN;
  const bridgeAt = close.words[bridge].start - 0.15; // ab hier laeuft das Bild in die Ausgangslage des ersten Bildes
  const src = (s: { from: number; to: number }, text: string) => (
    <Span from={s.from} to={s.to}><SourceLine text={text} accent={accent} /></Span>
  );

  return (
    <Frame accent={accent}>
      <Backdrop accent={accent} focus={focus} />

      {/* 1 Hook */}
      <Scene from={hook.from} to={hook.to} enter={false}>
        <HookTitle name={name} accent={accent} />
        <Box top={HOOK_LINE_TOP}><WordReveal words={rel(hook.words.slice(0, hookSplit), hook.from)} accent={accent} fontSize={HOOK_LINE_SIZE} align="center" /></Box>
        <Box top={715}><WordReveal words={rel(hook.words.slice(hookSplit), hook.from)} accent={accent} fontSize={62} align="center" /></Box>
        {F.hook.ring && <Box top={895} center><QuestionRing at={lf(hook.words[widx(hook, F.hook.ring)].start, hook.from) - 3} size={300} accent={accent} /></Box>}
      </Scene>

      {/* 2 Titel: Kapitelnummer, Verszahl */}
      <Scene from={title.from} to={title.to}>
        <Box top={60} center>
          <div data-tb="text" style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: accent }}>{`SURAH ${tl.chapter.name.toUpperCase()}`}</div>
        </Box>
        <Box top={150} center>
          <Counter from={1} to={tl.chapter.id} start={lf(title.words[widx(title, F.title.counterWord)].start, title.from)} duration={16} accent={accent} label="chapter" size={210} />
        </Box>
        <Box top={440}><WordReveal words={rel(title.words.slice(0, widx(title, F.title.countWord)), title.from)} accent={accent} fontSize={52} align="center" /></Box>
        <Box top={640} center>
          <div style={{ display: "flex", gap: 30 }}>
            {verses.map((_, i) => <Chip key={i} at={lf(title.words[widx(title, F.title.countWord)].start, title.from) + i * 3} accent={accent} text={String(i + 1)} size={72} />)}
          </div>
        </Box>
        <Box top={860}><WordReveal words={rel(title.words.slice(widx(title, F.title.countWord)), title.from)} accent={accent} fontSize={70} align="center" /></Box>
      </Scene>
      {src(title, `Quran · Surah ${tl.chapter.name} · ${tl.chapter.id} · ${tl.chapter.verses} verses`)}

      {/* 3.. Je Vers: Karte gross in der Mitte, dann nach oben + unscharf, Erklaerung darunter */}
      {verses.map((vs, i) => {
        const ex = explains[i];
        const v = tl.verses[vs.verse ?? i];
        return (
          <React.Fragment key={vs.id}>
            <Scene from={vs.from} to={ex.to}>
              <Defocus from={verseAt(vs)}><Box top={0}><Progress current={i + 1} total={verses.length} accent={accent} /></Box></Defocus>
              <Defocus from={lf(ex.from, vs.from)}><Box top={110}><Mover swap={lf(ex.from, vs.from)}><VerseBlock verse={v} at={verseAt(vs)} accent={accent} /></Mover></Box></Defocus>
              <Span from={ex.from - vs.from} to={ex.to - vs.from}>
                <Box top={560}>
                  <Card at={0} accent={accent} label={F.explain[i].label}>
                    <WordReveal words={rel(ex.words, ex.from)} accent={accent} fontSize={50} align="center" style={{ fontWeight: 700 }} />
                  </Card>
                </Box>
              </Span>
            </Scene>
            {src(vs, `Quran · ${tl.format.surah}:${v.n} · Saheeh International`)}
            {src(ex, F.explain[i].source)}
          </React.Fragment>
        );
      })}

      {/* Hadith */}
      <Scene from={had.from} to={had.to}>
        <Box top={0}><WordReveal words={rel(had.words.slice(0, hq), had.from)} accent={accent} fontSize={52} align="center" /></Box>
        <Box top={200}>
          <Card at={lf(had.words[hq].start, had.from) - 4} accent={accent} label={tl.hadith.label}>
            <div data-tb="arabic" dir="rtl" lang="ar" style={{ fontFamily: fonts.arabic, fontSize: 56, lineHeight: 1.55, textAlign: "center", color: colors.text }}>{tl.hadith.arabic}</div>
            <WordReveal words={rel(had.words.slice(hq), had.from)} accent={accent} fontSize={52} align="center" style={{ fontWeight: 700 }} />
          </Card>
        </Box>
      </Scene>
      {src(had, tl.hadith.source)}

      {/* Schluss, dann nahtlos zurueck in die Ausgangslage des ersten Bildes (Loop) */}
      <Scene from={close.from} to={close.to} exit={false}>
        <FadeOut at={lf(bridgeAt, close.from)}>
          <Box top={20} center>
            <Diagram center={F.closing.center} rings={F.closing.rings} revealFrames={F.closing.ringWords.map((i) => lf(close.words[i].start, close.from))} accent={accent} size={620} />
          </Box>
          <Box top={700}><WordReveal words={rel(close.words.slice(0, bridge), close.from)} accent={accent} fontSize={74} align="center" /></Box>
        </FadeOut>
        <FadeIn at={lf(bridgeAt, close.from)}>
          <HookTitle name={name} accent={accent} />
          <Box top={HOOK_LINE_TOP}><WordReveal words={rel(close.words.slice(bridge), close.from)} accent={accent} fontSize={HOOK_LINE_SIZE} align="center" /></Box>
        </FadeIn>
      </Scene>
      <Span from={close.from} to={bridgeAt}><SourceLine text={tl.hadith.source} accent={accent} /></Span>
    </Frame>
  );
};
