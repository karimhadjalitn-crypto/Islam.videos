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
import { Backdrop, Defocus, SceneIn, Progress, Chip, ThirdRing } from "./components/Motion";
import { EchoGhost, Ripple, QuestionRing, Card, } from "./components/Story";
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

// Vers in hervorgehobener Karte: Arabisch wischt schnell herein, Uebersetzung dick und Wort fuer Wort.
const VerseBlock: React.FC<{ verse: Verse; at: number; accent: string }> = ({ verse, at, accent }) => {
  const f = useCurrentFrame();
  const glint = interpolate(f, [at + 10, at + 28], [-20, 120], { ...clamp, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const p = interpolate(f, [at, at + 10], [0, 1], { ...clamp, easing: ease });
  const en: Word[] = verse.english.split(/\s+/).map((t, i) => ({ text: t, start: (at + 6) / FPS + i * 0.06, end: 0 }));
  return (
    <Card at={at} accent={accent} pad="22px 30px 28px" maxW={780} gap={62}>
      <div
        data-tb="arabic"
        dir="rtl"
        lang="ar"
        style={{
          fontFamily: fonts.arabic, fontSize: 96, lineHeight: 1.5, textAlign: "center", clipPath: `inset(-40% 0 -40% ${(1 - p) * 100}%)`, filter: `drop-shadow(0 0 14px ${accent}66)`,
          backgroundImage: `linear-gradient(100deg, ${colors.text} 0%, ${colors.text} ${glint - 14}%, ${accent} ${glint}%, ${colors.text} ${glint + 14}%, ${colors.text} 100%)`,
          WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", color: "transparent",
        }}
      >
        {verse.arabic}
      </div>
      <WordReveal words={en} accent={colors.text} fontSize={50} align="center" style={{ fontStyle: "italic", fontWeight: 700 }} />
    </Card>
  );
};

// Vers liest sich gross in der Mitte; sobald die Erklaerung kommt, ruecken die Karte nach oben und der Vers wird unscharf.
const Mover: React.FC<{ swap: number; dy?: number; children: React.ReactNode }> = ({ swap, dy = 330, children }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [swap - 2, swap + 10], [1, 0], { ...clamp, easing: ease });
  return <div style={{ translate: `0px ${k * dy}px`, scale: 1 + 0.06 * k }}>{children}</div>;
};

export const Video: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const S = (id: string) => tl.sentences.find((s) => s.id === id)!;
  const accent = tl.accent;
  const [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13] = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12", "s13"].map(S);
  const src = (s: { from: number; to: number }, text: string) => (
    <Span from={s.from} to={s.to}><SourceLine text={text} accent={accent} /></Span>
  );
  const lf = (sec: number, base: number) => fr(sec) - fr(base);
  const verseAt = (vs: Sentence) => lf(vs.words[2].start, vs.from) - 2; // Karte erscheint kurz vor dem Vers-Text
  // Fokus-Spannen (Sekunden): hier ist der Hintergrund unscharf
  const focus: [number, number][] = [[s4.words[2].start, s5.to], [s6.words[2].start, s7.to], [s8.words[2].start, s9.to], [s10.words[2].start, s11.to], [s12.from + 0.2, s12.to]];

  const overEnd = 3; // "Over and over,"
  const third = pick(s12, "one-third");
  const hq = idx(s12, "answer?") + 1;

  return (
    <Frame accent={accent}>
      <Backdrop accent={accent} focus={focus} />

      {/* 1 Hook (Geschichte): zentriert, Echo "Over and over", Wellen */}
      <Scene from={s1.from} to={s1.to} enter={false}>
        <Box top={60}>
          <div style={{ position: "relative" }}>
            <EchoGhost text="Over and over," at={0} size={150} accent={accent} />
            <WordReveal words={rel(s1.words.slice(0, overEnd), s1.from)} accent={accent} fontSize={150} align="center" />
          </div>
        </Box>
        <Box top={500}><WordReveal words={rel(s1.words.slice(overEnd), s1.from)} accent={accent} fontSize={62} align="center" /></Box>
        <Box top={900} center><Ripple size={270} accent={accent} from={4} /></Box>
      </Scene>
      {src(s1, tl.hadith.source)}

      {/* 2 Offene Frage */}
      <Scene from={s2.from} to={s2.to}>
        <Box top={120}><WordReveal words={rel(s2.words.slice(0, 5), s2.from)} accent={accent} fontSize={112} align="center" /></Box>
        <Box top={600} center><QuestionRing at={lf(pick(s2, "answer?").start, s2.from) - 2} size={340} accent={accent} /></Box>
        <Box top={1010}><WordReveal words={rel(s2.words.slice(5), s2.from)} accent={accent} fontSize={58} align="center" /></Box>
      </Scene>

      {/* 3 Titel */}
      <Scene from={s3.from} to={s3.to}>
        <Box top={110} center>
          <div data-tb="arabic" dir="rtl" lang="ar" style={{ fontFamily: fonts.arabic, fontSize: 150, lineHeight: 1.4, color: accent, textAlign: "center" }}>{tl.chapter.nameArabic}</div>
        </Box>
        <Box top={490}><WordReveal words={rel(s3.words.slice(0, 2), s3.from)} accent={accent} fontSize={92} align="center" /></Box>
        <Box top={670} center>
          <Counter from={1} to={tl.chapter.id} start={4} duration={14} accent={accent} label="chapter" size={190} />
        </Box>
        <Box top={960} center>
          <div style={{ display: "flex", gap: 30 }}>
            {[1, 2, 3, 4].map((n, i) => <Chip key={n} at={lf(pick(s3, "Four").start, s3.from) + i * 3} accent={accent} text={String(n)} size={60} />)}
          </div>
        </Box>
        <Box top={1120}><WordReveal words={rel(s3.words.slice(2), s3.from)} accent={accent} fontSize={50} align="center" /></Box>
      </Scene>
      {src(s3, `Quran · Surah al-${tl.chapter.name.replace(/^Al-/, "")} · ${tl.chapter.id}`)}

      {/* 4 Vers 1 */}
      <Scene from={s4.from} to={s5.to}>
        <Defocus from={verseAt(s4)}><Box top={0}><Progress current={1} total={4} accent={accent} /></Box></Defocus>
        <Defocus from={lf(s5.from, s4.from)}><Box top={110}><Mover swap={lf(s5.from, s4.from)}><VerseBlock verse={tl.verses[0]} at={verseAt(s4)} accent={accent} /></Mover></Box></Defocus>
        <Span from={s5.from - s4.from} to={s5.to - s4.from}>
          <Box top={560}>
            <Card at={0} accent={accent} label="TAFSIR IBN KATHIR">
              <WordReveal words={rel(s5.words.slice(0, idx(s5, "no")), s5.from)} accent={accent} fontSize={50} align="center" style={{ fontWeight: 700 }} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, width: "100%" }}>
                {["peer,", "assistant,", "rival,", "equal."].map((t) => (
                  <Chip key={t} at={lf(pick(s5, t).start, s5.from) - 2} accent={accent} text={`no ${t.replace(/[.,]/g, "")}`} size={46} />
                ))}
              </div>
            </Card>
          </Box>
        </Span>
      </Scene>
      {src(s4, "Quran · 112:1 · Saheeh International")}
      {src(s5, "Tafsir Ibn Kathir (Abridged) · 112:1")}

      {/* 5 Vers 2: mehrere Deutungen */}
      <Scene from={s6.from} to={s7.to}>
        <Defocus from={verseAt(s6)}><Box top={0}><Progress current={2} total={4} accent={accent} /></Box></Defocus>
        <Defocus from={lf(s7.from, s6.from)}><Box top={110}><Mover swap={lf(s7.from, s6.from)}><VerseBlock verse={tl.verses[1]} at={verseAt(s6)} accent={accent} /></Mover></Box></Defocus>
        <Span from={s7.from - s6.from} to={s7.to - s6.from}>
          <Box top={450}><WordReveal words={rel(s7.words.slice(0, idx(s7, "Ibn")), s7.from)} accent={accent} fontSize={54} align="center" /></Box>
          <Box top={560}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                ["The One all creation depends upon", "IBN ABBAS"],
                ["The Master whose control is complete", "ABU WA'IL"],
                ["The One with no hollowness", "MUJAHID AND OTHERS"],
                ["The Lord people turn to, none above Him", "AT-TABARI"],
              ].map(([t, n], i) => {
                const ibn = lf(pick(s7, "Ibn").start, s7.from);
                return <Chip key={n} at={lf(pick(s7, "differed").start, s7.from) + i * 4} accent={accent} text={t} note={n} size={31} row on={i === 0 ? ibn : undefined} dim={i === 0 ? undefined : ibn} />;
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

      {/* 6 Vers 3: Kette */}
      <Scene from={s8.from} to={s9.to}>
        <Defocus from={verseAt(s8)}><Box top={0}><Progress current={3} total={4} accent={accent} /></Box></Defocus>
        <Defocus from={lf(s9.from, s8.from)}><Box top={110}><Mover swap={lf(s9.from, s8.from)}><VerseBlock verse={tl.verses[2]} at={verseAt(s8)} accent={accent} /></Mover></Box></Defocus>
        <Span from={s9.from - s8.from} to={s9.to - s8.from}>
          <Box top={520}>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {[0, 2, 4].map((i) => (
                <WordReveal key={i} words={rel(s9.words.slice(i, i + 2), s9.from)} accent={accent} fontSize={88} align="center" style={{ fontWeight: 700 }} />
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

      {/* 7 Vers 4 */}
      <Scene from={s10.from} to={s11.to}>
        <Defocus from={verseAt(s10)}><Box top={0}><Progress current={4} total={4} accent={accent} /></Box></Defocus>
        <Defocus from={lf(s11.from, s10.from)}><Box top={90}><Mover swap={lf(s11.from, s10.from)}><VerseBlock verse={tl.verses[3]} at={verseAt(s10)} accent={accent} /></Mover></Box></Defocus>
        <Span from={s11.from - s10.from} to={s11.to - s10.from}>
          <Box top={500}>
            <Card at={0} accent={accent} label="IBN KATHIR ASKS" pad="18px 30px 22px">
              <WordReveal words={rel(s11.words.slice(3), s11.from)} accent={accent} fontSize={50} align="center" style={{ fontWeight: 700 }} />
            </Card>
          </Box>
          <Box top={815} center>
            <Orbit size={385} accent={accent} center="One" label="EVERYTHING HE CREATED" start={lf(pick(s11, "created").start, s11.from) - 4} equalAt={lf(pick(s11, "equal?").start, s11.from)} />
          </Box>
        </Span>
      </Scene>
      {src(s10, "Quran · 112:4 · Saheeh International")}
      {src(s11, "Tafsir Ibn Kathir (Abridged) · 112:4")}

      {/* 8 Aufloesung: Hadith, Ring "ein Drittel" */}
      <Scene from={s12.from} to={s12.to}>
        <Box top={0}><WordReveal words={rel(s12.words.slice(0, hq), s12.from)} accent={accent} fontSize={54} align="center" /></Box>
        <Box top={170}>
          <Card at={lf(s12.words[hq].start, s12.from) - 4} accent={accent} label="SAHIH AL-BUKHARI · 5013">
            <div data-tb="arabic" dir="rtl" lang="ar" style={{ fontFamily: fonts.arabic, fontSize: 56, lineHeight: 1.55, textAlign: "center", color: colors.text }}>{tl.hadith.arabic}</div>
            <WordReveal words={rel(s12.words.slice(hq), s12.from)} accent={accent} fontSize={54} align="center" style={{ fontWeight: 700 }} />
          </Card>
        </Box>
        <Box top={900} center><ThirdRing at={lf(third.start, s12.from) - 4} accent={accent} size={290} /></Box>
      </Scene>
      {src(s12, tl.hadith.source)}

      {/* 9 Pointe + Loop */}
      <Scene from={s13.from} to={s13.to}>
        <Box top={0} center>
          <Diagram center="One" rings={["Eternal Refuge", "Not begotten", "No equal"]} revealFrames={[0, 2, 4].map((i) => lf(s13.words[i].start, s13.from))} accent={accent} size={640} />
        </Box>
        <EndCard
          line={rel(s13.words.slice(0, 8), s13.from)}
          loopLine={rel(s13.words.slice(8), s13.from)}
          loopAt={lf(s13.words[8].start, s13.from)}
          cta="Save this to return to it."
          ctaFrom={lf(pick(s13, "Nothing").start, s13.from)}
          handle={tl.handle}
          accent={accent}
          lineTop={CONTENT.y + 700}
          lineSize={74}
          loopTop={CONTENT.y + 960}
        />
      </Scene>
      {src(s13, "Quran · 112:4 · Saheeh International")}
    </Frame>
  );
};
