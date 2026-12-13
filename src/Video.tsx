import React from "react";
import { Sequence, interpolate, useCurrentFrame, Easing } from "remotion";
import { CONTENT, colors, fonts, FPS } from "./theme";
import { fontsReady } from "./fonts";
import { Frame } from "./components/Frame";
import { WordReveal, Word } from "./components/WordReveal";
import { Verse } from "./components/VersePanel";
import { SourceLine } from "./components/SourceLine";
import { Counter } from "./components/Counter";
import { Diagram } from "./components/Diagram";
import { EndCard } from "./components/EndCard";
import { Backdrop, SceneIn, Progress, Chip, ThirdRing } from "./components/Motion";
import { Hub, ChainBreak, Orbit } from "./components/Explain";

void fontsReady;

type Sentence = { id: string; from: number; to: number; words: Word[] };
export type Timeline = {
  durationInFrames: number;
  handle: string;
  accent: string;
  sentences: Sentence[];
  verses: Verse[];
  chapter: { id: number; name: string; nameArabic: string; verses: number };
  hadith: { arabic: string; source: string };
};

const fr = (sec: number) => Math.round(sec * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// Position relativ zum Inhaltsbereich (8 px Luft zum linken Rand wegen kursiver Ueberhaenge).
const Box: React.FC<{ top: number; children: React.ReactNode; center?: boolean }> = ({ top, children, center }) => (
  <div style={{ position: "absolute", left: CONTENT.x + 8, top: CONTENT.y + top, width: CONTENT.w - 16, display: center ? "flex" : "block", justifyContent: "center" }}>{children}</div>
);

// Zeitspanne [from,to] in Sekunden; Kinder sehen Frames ab Spannenbeginn.
const Span: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => (
  <Sequence from={fr(from)} durationInFrames={Math.max(1, fr(to) - fr(from))}>{children}</Sequence>
);
const Scene: React.FC<{ from: number; to: number; enter?: boolean; children: React.ReactNode }> = ({ from, to, enter, children }) => (
  <Span from={from} to={to}><SceneIn dur={fr(to) - fr(from)} enter={enter}>{children}</SceneIn></Span>
);
const rel = (words: Word[], from: number): Word[] => words.map((w) => ({ ...w, start: w.start - from, end: w.end - from }));
const pick = (s: Sentence, text: string, nth = 0) => {
  const w = s.words.filter((x) => x.text === text)[nth];
  if (!w) throw new Error(`Wort "${text}" fehlt in ${s.id}`);
  return w;
};
const idx = (s: Sentence, text: string) => s.words.findIndex((x) => x.text === text);

// Vers gross: Arabisch wischt von rechts herein, Uebersetzung folgt Wort fuer Wort.
const VerseBlock: React.FC<{ verse: Verse; at: number; accent: string }> = ({ verse, at, accent: tl_accent }) => {
  const f = useCurrentFrame();
  const glint = interpolate(f, [at + 16, at + 40], [-20, 120], { ...clamp, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const p = interpolate(f, [at, at + 18], [0, 1], { ...clamp, easing: ease });
  const en: Word[] = verse.english.split(/\s+/).map((t, i) => ({ text: t, start: (at + 10) / FPS + i * 0.09, end: 0 }));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 64 }}>
      <div
        data-tb="arabic"
        dir="rtl"
        lang="ar"
        style={{
          fontFamily: fonts.arabic, fontSize: 92, lineHeight: 1.5, textAlign: "center", clipPath: `inset(-40% 0 -40% ${(1 - p) * 100}%)`,
          // Lichtreflex laeuft nach dem Einwischen einmal ueber die Schrift
          backgroundImage: `linear-gradient(100deg, ${colors.text} 0%, ${colors.text} ${glint - 14}%, ${tl_accent} ${glint}%, ${colors.text} ${glint + 14}%, ${colors.text} 100%)`,
          WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", color: "transparent",
        }}
      >
        {verse.arabic}
      </div>
      <WordReveal words={en} accent={colors.text} fontSize={46} align="center" style={{ fontStyle: "italic", fontWeight: 500, opacity: 0.92 }} />
    </div>
  );
};

export const Video: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const S = (id: string) => tl.sentences.find((s) => s.id === id)!;
  const accent = tl.accent;
  const [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12] = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12"].map(S);
  const src = (s: { from: number; to: number }, text: string) => (
    <Span from={s.from} to={s.to}><SourceLine text={text} accent={accent} /></Span>
  );
  const lf = (sec: number, base: number) => fr(sec) - fr(base); // lokaler Frame in einer Szene ab `base`
  const verseAt = (vs: Sentence) => lf(vs.words[2].start, vs.from); // nach "Verse n."

  const hookSplit = idx(s1, "Yet");
  const third = pick(s1, "one-third");

  return (
    <Frame accent={accent}>
      <Backdrop accent={accent} />

      {/* 1 Hook: belegte Ueberraschung, Text ab Frame 0 */}
      <Scene from={s1.from} to={s1.to} enter={false}>
        <Box top={10}><WordReveal words={rel(s1.words.slice(0, hookSplit), s1.from)} accent={accent} fontSize={150} /></Box>
        <Box top={380}><WordReveal words={rel(s1.words.slice(hookSplit), s1.from)} accent={accent} fontSize={60} /></Box>
        <Box top={700} center><ThirdRing at={lf(third.start, s1.from)} accent={accent} size={430} /></Box>
      </Scene>
      {src(s1, tl.hadith.source)}

      {/* 2 Frage + vier Nummern */}
      <Scene from={s2.from} to={s2.to}>
        <Box top={150}><WordReveal words={rel(s2.words, s2.from)} accent={accent} fontSize={88} /></Box>
        <Box top={820} center>
          <div style={{ display: "flex", gap: 36 }}>
            {[1, 2, 3, 4].map((n, i) => (
              <Chip key={n} at={lf(pick(s2, "four").start, s2.from) + i * 4} accent={accent} text={String(n)} size={64} />
            ))}
          </div>
        </Box>
      </Scene>

      {/* 3 Titel */}
      <Scene from={s3.from} to={s3.to}>
        <Box top={120} center>
          <div data-tb="arabic" dir="rtl" lang="ar" style={{ fontFamily: fonts.arabic, fontSize: 150, lineHeight: 1.4, color: accent, textAlign: "center" }}>{tl.chapter.nameArabic}</div>
        </Box>
        <Box top={520}><WordReveal words={rel(s3.words, s3.from)} accent={accent} fontSize={84} align="center" /></Box>
        <Box top={860} center>
          <Counter from={1} to={tl.chapter.id} start={lf(pick(s3, "Chapter").start, s3.from)} duration={20} accent={accent} label="chapter" size={200} />
        </Box>
      </Scene>
      {src(s3, `Quran · Surah al-${tl.chapter.name.replace(/^Al-/, "")} · ${tl.chapter.id}`)}

      {/* 4 Vers 1: Ibn Kathir - Kaertchen fuer "no peer, no assistant, ..." */}
      <Scene from={s4.from} to={s5.to}>
        <Box top={0}><Progress current={1} total={4} accent={accent} /></Box>
        <Box top={120}><VerseBlock verse={tl.verses[0]} at={verseAt(s4)} accent={accent} /></Box>
        <Span from={s5.from - s4.from} to={s5.to - s4.from}>
          <Box top={560}><WordReveal words={rel(s5.words.slice(0, idx(s5, "no")), s5.from)} accent={accent} fontSize={56} /></Box>
          <Box top={780}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
              {["peer,", "assistant,", "rival,", "equal."].map((t) => (
                <Chip key={t} at={lf(pick(s5, t).start, s5.from) - 2} accent={accent} text={`no ${t.replace(/[.,]/g, "")}`} size={48} />
              ))}
            </div>
          </Box>
        </Span>
      </Scene>
      {src(s4, "Quran · 112:1 · Saheeh International")}
      {src(s5, "Tafsir Ibn Kathir (Abridged) · 112:1")}

      {/* 5 Vers 2: mehrere Deutungen von as-Samad (Ikhtilaf sichtbar), Ibn Abbas hervorgehoben */}
      <Scene from={s6.from} to={s7.to}>
        <Box top={0}><Progress current={2} total={4} accent={accent} /></Box>
        <Box top={120}><VerseBlock verse={tl.verses[1]} at={verseAt(s6)} accent={accent} /></Box>
        <Span from={s7.from - s6.from} to={s7.to - s6.from}>
          <Box top={430}><WordReveal words={rel(s7.words.slice(0, idx(s7, "Ibn")), s7.from)} accent={accent} fontSize={54} /></Box>
          <Box top={570}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                ["The One all creation depends upon", "IBN ABBAS"],
                ["The Master whose control is complete", "ABU WA'IL"],
                ["The One with no hollowness", "MUJAHID AND OTHERS"],
                ["The Lord people turn to, none above Him", "AT-TABARI"],
              ].map(([t, n], i) => {
                const ibn = lf(pick(s7, "Ibn").start, s7.from);
                return <Chip key={n} at={lf(pick(s7, "several").start, s7.from) + i * 5} accent={accent} text={t} note={n} size={31} row on={i === 0 ? ibn : undefined} dim={i === 0 ? undefined : ibn} />;
              })}
            </div>
          </Box>
          <Box top={860} center>
            <Hub size={380} accent={accent} center="One" label="ALL CREATION" spokeLabels={["NEEDS", "REQUESTS"]} start={lf(pick(s7, "creation").start, s7.from) - 6} labelAt={[lf(pick(s7, "depends").start, s7.from), lf(pick(s7, "needs.").start, s7.from)]} />
          </Box>
        </Span>
      </Scene>
      {src(s6, "Quran · 112:2 · Saheeh International")}
      {src(s7, "Tafsir at-Tabari & Ibn Kathir (Abridged) · 112:2")}

      {/* 6 Vers 3: drei Verneinungen, gross */}
      <Scene from={s8.from} to={s9.to}>
        <Box top={0}><Progress current={3} total={4} accent={accent} /></Box>
        <Box top={120}><VerseBlock verse={tl.verses[2]} at={verseAt(s8)} accent={accent} /></Box>
        <Span from={s9.from - s8.from} to={s9.to - s8.from}>
          <Box top={540}>
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              {[0, 2, 4].map((i) => (
                <WordReveal key={i} words={rel(s9.words.slice(i, i + 2), s9.from)} accent={accent} fontSize={84} />
              ))}
            </div>
          </Box>
        </Span>
        <Box top={940} center>
          <ChainBreak w={836} h={250} accent={accent} center="One" start={lf(pick(s8, "He").start, s8.from)} breakRight={lf(pick(s8, "begets,").start, s8.from) + 4} breakLeft={lf(pick(s8, "born.").start, s8.from)} labelRight="NO CHILD" labelLeft="NO PARENT" />
        </Box>
      </Scene>
      {src(s8, "Quran · 112:3 · Saheeh International")}
      {src(s9, "Tafsir Ibn Kathir (Abridged) · 112:3")}

      {/* 7 Vers 4: Ibn Kathirs Frage, Gleichheitszeichen wird durchgestrichen */}
      <Scene from={s10.from} to={s11.to}>
        <Box top={0}><Progress current={4} total={4} accent={accent} /></Box>
        <Box top={120}><VerseBlock verse={tl.verses[3]} at={verseAt(s10)} accent={accent} /></Box>
        <Span from={s11.from - s10.from} to={s11.to - s10.from}>
          <Box top={560}><WordReveal words={rel(s11.words, s11.from)} accent={accent} fontSize={58} /></Box>
          <Box top={790} center>
            <Orbit size={420} accent={accent} center="One" label="EVERYTHING HE CREATED" start={lf(pick(s11, "created").start, s11.from) - 4} equalAt={lf(pick(s11, "equal?").start, s11.from)} />
          </Box>
        </Span>
      </Scene>
      {src(s10, "Quran · 112:4 · Saheeh International")}
      {src(s11, "Tafsir Ibn Kathir (Abridged) · 112:4")}

      {/* 8 Pointe */}
      <Scene from={s12.from} to={s12.to}>
        <Box top={20} center>
          <Diagram
            center="One"
            rings={["Eternal Refuge", "Not begotten", "No equal"]}
            revealFrames={[0, 2, 4].map((i) => lf(s12.words[i].start, s12.from))}
            accent={accent}
            size={680}
          />
        </Box>
        <EndCard
          line={rel(s12.words, s12.from)}
          cta="Save this to return to it."
          ctaFrom={lf(pick(s12, "Nothing").start, s12.from)}
          handle={tl.handle}
          accent={accent}
          lineTop={CONTENT.y + 740}
          lineSize={84}
        />
      </Scene>
      {src(s12, "Quran · 112:4 · Saheeh International")}
    </Frame>
  );
};

void interpolate;
void useCurrentFrame;
