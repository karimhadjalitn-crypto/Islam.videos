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
import { Backdrop, Defocus, SceneIn, Progress, Chip, ThirdRing } from "./components/Motion";
import { QuestionRing, Card } from "./components/Story";
import { Hub, ChainBreak, Orbit } from "./components/Explain";

void fontsReady;

export type Sentence = { id: string; from: number; to: number; words: Word[] };
export type Timeline = {
  durationInFrames: number;
  handle: string;
  accent: string;
  sentences: Sentence[];
  verses: Verse[];
  chapter: { id: number; name: string; nameArabic: string; verses: number };
  hadith: { arabic: string; source: string };
};

export const fr = (sec: number) => Math.round(sec * FPS);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);

// Position relativ zum Inhaltsbereich (8 px Luft zum linken Rand wegen kursiver Ueberhaenge).
export const Box: React.FC<{ top: number; children: React.ReactNode; center?: boolean }> = ({ top, children, center }) => (
  <div style={{ position: "absolute", left: CONTENT.x + 8, top: CONTENT.y + top, width: CONTENT.w - 16, display: center ? "flex" : "block", justifyContent: "center" }}>{children}</div>
);

// Zeitspanne [from,to] in Sekunden; Kinder sehen Frames ab Spannenbeginn.
export const Span: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => (
  <Sequence from={fr(from)} durationInFrames={Math.max(1, fr(to) - fr(from))}>{children}</Sequence>
);
export const Scene: React.FC<{ from: number; to: number; enter?: boolean; exit?: boolean; children: React.ReactNode }> = ({ from, to, enter, exit, children }) => (
  <Span from={from} to={to}><SceneIn dur={fr(to) - fr(from)} enter={enter} exit={exit}>{children}</SceneIn></Span>
);
export const rel = (words: Word[], from: number): Word[] => words.map((w) => ({ ...w, start: w.start - from, end: w.end - from }));
export const pick = (s: Sentence, text: string, nth = 0) => {
  const w = s.words.filter((x) => x.text === text)[nth];
  if (!w) throw new Error(`Wort "${text}" fehlt in ${s.id}`);
  return w;
};
export const idx = (s: Sentence, text: string) => s.words.findIndex((x) => x.text === text);

// Vers in hervorgehobener Karte: Arabisch wischt schnell herein (danach kein Beschnitt mehr), Uebersetzung dick, Wort fuer Wort.
export const VerseBlock: React.FC<{ verse: Verse; at: number; accent: string }> = ({ verse, at, accent }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 10], [0, 1], { ...clamp, easing: ease });
  // Anfuehrungszeichen der Uebersetzung laufen ueber mehrere Verse; einzeln gezeigt wirken sie wie Fehler: weglassen (Hinweis im Pruefbericht).
  const en: Word[] = verse.english.replace(/["“”]/g, "").replace(/,\s*$/, ".").split(/\s+/).map((t, i) => ({ text: t, start: (at + 6) / FPS + i * 0.06, end: 0 }));
  return (
    <Card at={at} accent={accent} pad="22px 30px 28px" maxW={800} gap={62}>
      <div
        data-tb="arabic"
        dir="rtl"
        lang="ar"
        style={{
          fontFamily: fonts.arabic, fontSize: [...verse.arabic].length > 26 ? 80 : 96, lineHeight: 1.5, textAlign: "center", color: colors.text,
          textShadow: `0 0 22px ${accent}88`,
          // Wisch-Einblendung von rechts; nach dem Wischen kein clipPath, damit nichts abgeschnitten wird (Feedback v3)
          clipPath: p < 1 ? `inset(-60% -10% -60% ${(1 - p) * 110 - 10}%)` : "none",
        }}
      >
        {verse.arabic}
      </div>
      <WordReveal words={en} accent={colors.text} fontSize={50} align="center" style={{ fontStyle: "italic", fontWeight: 700 }} />
    </Card>
  );
};

// Arabischer Surennname oben im Hook. Steht im ersten und im letzten Bild identisch: Naht des Loops.
const HOOK_TITLE_TOP = 100;
export const HookTitle: React.FC<{ name: string; accent: string; opacity?: number }> = ({ name, accent, opacity = 1 }) => (
  <Box top={HOOK_TITLE_TOP} center>
    <div data-tb="arabic" dir="rtl" lang="ar" style={{ fontFamily: fonts.arabic, fontSize: 140, lineHeight: 1.4, color: accent, textAlign: "center", opacity }}>{name}</div>
  </Box>
);
export const HOOK_LINE_TOP = 395;
export const HOOK_LINE_SIZE = 86;

// Vers liest sich gross in der Mitte; sobald die Erklaerung kommt, ruecken die Karte nach oben und der Vers wird unscharf.
export const Mover: React.FC<{ swap: number; dy?: number; children: React.ReactNode }> = ({ swap, dy = 330, children }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [swap - 2, swap + 10], [1, 0], { ...clamp, easing: ease });
  return <div style={{ translate: `0px ${k * dy}px`, scale: 1 + 0.06 * k }}>{children}</div>;
};

// Ausblenden ab Frame `at` (lokal), fuer den Uebergang in die Loop-Naht.
export const FadeOut: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at, at + 8], [0, 1], clamp);
  return <div style={{ position: "absolute", inset: 0, opacity: 1 - k, filter: k > 0.01 ? `blur(${k * 10}px)` : "none" }}>{children}</div>;
};
export const FadeIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", inset: 0, opacity: interpolate(f, [at, at + 8], [0, 1], clamp) }}>{children}</div>;
};

export const Video: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const S = (id: string) => tl.sentences.find((s) => s.id === id)!;
  const accent = tl.accent;
  const [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12] = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12"].map(S);
  const src = (s: { from: number; to: number }, text: string) => (
    <Span from={s.from} to={s.to}><SourceLine text={text} accent={accent} /></Span>
  );
  const lf = (sec: number, base: number) => fr(sec) - fr(base);
  const verseAt = (vs: Sentence) => lf(vs.words[2].start, vs.from) - 2;
  const focus: [number, number][] = [[s3.words[2].start, s4.to], [s5.words[2].start, s6.to], [s7.words[2].start, s8.to], [s9.words[2].start, s10.to], [s11.from + 0.2, pick(s12, "Four").start]];

  const hookSplit = idx(s1, "But");
  const third = pick(s11, "one-third");
  const hq = idx(s11, "By");
  const bridge = idx(s12, "And");
  const bridgeAt = s12.words[bridge].start - 0.15; // ab hier laeuft das Bild in die Ausgangslage des ersten Bildes
  const name = tl.chapter.nameArabic;

  return (
    <Frame accent={accent}>
      <Backdrop accent={accent} focus={focus} />

      {/* 1 Hook: "Almost every Muslim knows this Surah by heart. But almost no one knows what it's worth." */}
      <Scene from={s1.from} to={s1.to} enter={false}>
        <HookTitle name={name} accent={accent} />
        <Box top={HOOK_LINE_TOP}><WordReveal words={rel(s1.words.slice(0, hookSplit), s1.from)} accent={accent} fontSize={HOOK_LINE_SIZE} align="center" /></Box>
        <Box top={715}><WordReveal words={rel(s1.words.slice(hookSplit), s1.from)} accent={accent} fontSize={62} align="center" /></Box>
        <Box top={895} center><QuestionRing at={lf(pick(s1, "worth.").start, s1.from) - 3} size={300} accent={accent} /></Box>
      </Scene>

      {/* 2 Titel: Kapitel 112, vier Verse */}
      <Scene from={s2.from} to={s2.to}>
        <Box top={60} center>
          <div data-tb="text" style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: accent }}>SURAH AL-IKHLAS</div>
        </Box>
        <Box top={150} center>
          <Counter from={1} to={tl.chapter.id} start={lf(pick(s2, "Chapter").start, s2.from)} duration={16} accent={accent} label="chapter" size={210} />
        </Box>
        <Box top={440}><WordReveal words={rel(s2.words.slice(0, idx(s2, "Four")), s2.from)} accent={accent} fontSize={52} align="center" /></Box>
        <Box top={640} center>
          <div style={{ display: "flex", gap: 30 }}>
            {[1, 2, 3, 4].map((n, i) => <Chip key={n} at={lf(pick(s2, "Four").start, s2.from) + i * 3} accent={accent} text={String(n)} size={72} />)}
          </div>
        </Box>
        <Box top={860}><WordReveal words={rel(s2.words.slice(idx(s2, "Four")), s2.from)} accent={accent} fontSize={70} align="center" /></Box>
      </Scene>
      {src(s2, `Quran · Surah al-${tl.chapter.name.replace(/^Al-/, "")} · ${tl.chapter.id} · ${tl.chapter.verses} verses`)}

      {/* 3 Vers 1 */}
      <Scene from={s3.from} to={s4.to}>
        <Defocus from={verseAt(s3)}><Box top={0}><Progress current={1} total={4} accent={accent} /></Box></Defocus>
        <Defocus from={lf(s4.from, s3.from)}><Box top={110}><Mover swap={lf(s4.from, s3.from)}><VerseBlock verse={tl.verses[0]} at={verseAt(s3)} accent={accent} /></Mover></Box></Defocus>
        <Span from={s4.from - s3.from} to={s4.to - s3.from}>
          <Box top={560}>
            <Card at={0} accent={accent} label="TAFSIR IBN KATHIR">
              <WordReveal words={rel(s4.words.slice(0, idx(s4, "no")), s4.from)} accent={accent} fontSize={50} align="center" style={{ fontWeight: 700 }} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, width: "100%" }}>
                {["peer,", "assistant,", "rival,", "equal."].map((t) => (
                  <Chip key={t} at={lf(pick(s4, t).start, s4.from) - 2} accent={accent} text={`no ${t.replace(/[.,]/g, "")}`} size={46} />
                ))}
              </div>
            </Card>
          </Box>
        </Span>
      </Scene>
      {src(s3, "Quran · 112:1 · Saheeh International")}
      {src(s4, "Tafsir Ibn Kathir (Abridged) · 112:1")}

      {/* 4 Vers 2: mehrere Deutungen */}
      <Scene from={s5.from} to={s6.to}>
        <Defocus from={verseAt(s5)}><Box top={0}><Progress current={2} total={4} accent={accent} /></Box></Defocus>
        <Defocus from={lf(s6.from, s5.from)}><Box top={110}><Mover swap={lf(s6.from, s5.from)}><VerseBlock verse={tl.verses[1]} at={verseAt(s5)} accent={accent} /></Mover></Box></Defocus>
        <Span from={s6.from - s5.from} to={s6.to - s5.from}>
          <Box top={450}><WordReveal words={rel(s6.words.slice(0, idx(s6, "Ibn")), s6.from)} accent={accent} fontSize={50} align="center" /></Box>
          <Box top={575}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                ["The One all creation depends upon", "IBN ABBAS"],
                ["The Master whose control is complete", "ABU WA'IL"],
                ["The One with no hollowness", "MUJAHID AND OTHERS"],
                ["The Lord people turn to, none above Him", "AT-TABARI"],
              ].map(([t, n], i) => {
                const ibn = lf(pick(s6, "Ibn").start, s6.from);
                return <Chip key={n} at={lf(pick(s6, "several").start, s6.from) + i * 4} accent={accent} text={t} note={n} size={31} row on={i === 0 ? ibn : undefined} dim={i === 0 ? undefined : ibn} />;
              })}
            </div>
          </Box>
          <Box top={870} center>
            <Hub size={370} accent={accent} center="One" label="ALL CREATION" spokeLabels={["NEEDS", "REQUESTS"]} start={lf(pick(s6, "creation").start, s6.from) - 6} labelAt={[lf(pick(s6, "depends").start, s6.from), lf(pick(s6, "needs.").start, s6.from)]} />
          </Box>
        </Span>
      </Scene>
      {src(s5, "Quran · 112:2 · Saheeh International")}
      {src(s6, "Tafsir at-Tabari & Ibn Kathir (Abridged) · 112:2")}

      {/* 5 Vers 3: Kette */}
      <Scene from={s7.from} to={s8.to}>
        <Defocus from={verseAt(s7)}><Box top={0}><Progress current={3} total={4} accent={accent} /></Box></Defocus>
        <Defocus from={lf(s8.from, s7.from)}><Box top={110}><Mover swap={lf(s8.from, s7.from)}><VerseBlock verse={tl.verses[2]} at={verseAt(s7)} accent={accent} /></Mover></Box></Defocus>
        <Span from={s8.from - s7.from} to={s8.to - s7.from}>
          <Box top={530}>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {[0, 2, 4].map((i) => (
                <WordReveal key={i} words={rel(s8.words.slice(i, i + 2), s8.from)} accent={accent} fontSize={88} align="center" style={{ fontWeight: 700 }} />
              ))}
            </div>
          </Box>
        </Span>
        <Box top={940} center>
          <ChainBreak w={836} h={250} accent={accent} center="One" start={lf(pick(s7, "He").start, s7.from)} breakRight={lf(pick(s7, "begets,").start, s7.from) + 4} breakLeft={lf(pick(s7, "born.").start, s7.from)} labelRight="NO CHILD" labelLeft="NO PARENT" />
        </Box>
      </Scene>
      {src(s7, "Quran · 112:3 · Saheeh International")}
      {src(s8, "Tafsir Ibn Kathir (Abridged) · 112:3")}

      {/* 6 Vers 4 */}
      <Scene from={s9.from} to={s10.to}>
        <Defocus from={verseAt(s9)}><Box top={0}><Progress current={4} total={4} accent={accent} /></Box></Defocus>
        <Defocus from={lf(s10.from, s9.from)}><Box top={90}><Mover swap={lf(s10.from, s9.from)}><VerseBlock verse={tl.verses[3]} at={verseAt(s9)} accent={accent} /></Mover></Box></Defocus>
        <Span from={s10.from - s9.from} to={s10.to - s9.from}>
          <Box top={500}>
            <Card at={0} accent={accent} label="IBN KATHIR ASKS" pad="18px 30px 22px">
              <WordReveal words={rel(s10.words.slice(3), s10.from)} accent={accent} fontSize={50} align="center" style={{ fontWeight: 700 }} />
            </Card>
          </Box>
          <Box top={815} center>
            <Orbit size={385} accent={accent} center="One" label="EVERYTHING HE CREATED" start={lf(pick(s10, "created").start, s10.from) - 4} equalAt={lf(pick(s10, "equal?").start, s10.from)} />
          </Box>
        </Span>
      </Scene>
      {src(s9, "Quran · 112:4 · Saheeh International")}
      {src(s10, "Tafsir Ibn Kathir (Abridged) · 112:4")}

      {/* 7 Aufloesung: Hadith; der "?"-Ring aus dem Hook wird zu "1/3" */}
      <Scene from={s11.from} to={s11.to}>
        <Box top={0}><WordReveal words={rel(s11.words.slice(0, hq), s11.from)} accent={accent} fontSize={52} align="center" /></Box>
        <Box top={200}>
          <Card at={lf(s11.words[hq].start, s11.from) - 4} accent={accent} label="SAHIH AL-BUKHARI · 5013">
            <div data-tb="arabic" dir="rtl" lang="ar" style={{ fontFamily: fonts.arabic, fontSize: 56, lineHeight: 1.55, textAlign: "center", color: colors.text }}>{tl.hadith.arabic}</div>
            <WordReveal words={rel(s11.words.slice(hq), s11.from)} accent={accent} fontSize={52} align="center" style={{ fontWeight: 700 }} />
          </Card>
        </Box>
        <Box top={900} center><ThirdRing at={lf(third.start, s11.from) - 4} accent={accent} size={290} /></Box>
      </Scene>
      {src(s11, tl.hadith.source)}

      {/* 8 Pointe, dann nahtlos zurueck in die Ausgangslage des ersten Bildes (Loop) */}
      <Scene from={s12.from} to={s12.to} exit={false}>
        <FadeOut at={lf(bridgeAt, s12.from)}>
          <Box top={20} center>
            <Diagram center="One" rings={["Eternal Refuge", "Not begotten", "No equal"]} revealFrames={[0, 2, 4].map((i) => lf(s12.words[i].start, s12.from))} accent={accent} size={620} />
          </Box>
          <Box top={700}><WordReveal words={rel(s12.words.slice(0, bridge), s12.from)} accent={accent} fontSize={74} align="center" /></Box>
        </FadeOut>
        <FadeIn at={lf(bridgeAt, s12.from)}>
          <HookTitle name={name} accent={accent} />
          <Box top={HOOK_LINE_TOP}><WordReveal words={rel(s12.words.slice(bridge), s12.from)} accent={accent} fontSize={HOOK_LINE_SIZE} align="center" /></Box>
        </FadeIn>
      </Scene>
      <Span from={s12.from} to={bridgeAt}><SourceLine text="Quran 112:4 · Sahih al-Bukhari 5013" accent={accent} /></Span>
    </Frame>
  );
};
