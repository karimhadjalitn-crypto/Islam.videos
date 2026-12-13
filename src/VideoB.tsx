// Format B: Kurzformat (30-50 s), eine Kernfrage. Hook -> Enthuellung -> Gelehrter -> Sure als Dokument -> Schluss, Loop per Echo.
// Alles Inhaltliche kommt aus timeline.json (scripts/build-timeline-b.mjs); hier steht nur das Bild.
import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts, colors } from "./theme";
import { WordReveal, Word } from "./components/WordReveal";
import { SourceLine } from "./components/SourceLine";
import { SceneIn } from "./components/Motion";
import { LayoutReporter } from "./components/LayoutReporter";
import { CinemaBackdrop, HookLine, Cap, Ornament, VerseDoc, ListRows } from "./components/Cinema";
import { Box, Span, rel, fr } from "./Video";

type RS = { id: string; role: string; from: number; to: number; words: Word[]; focus?: number };
export type TimelineB = {
  durationInFrames: number; totalSeconds: number; accent: string;
  sentences: RS[];
  verses: { n: number; arabic: string; english: string; ref: string }[];
  chapter: { id: number; name: string; nameArabic: string; verses: number };
  steps: { at: number; verse: number }[];
  list: { label: string; at: number }[];
  format: { surah: number; scholar?: { name: string; source: string }; sources?: { insight?: string; list?: string }; cta?: string };
  loop: { mode: string; echoSeconds: number };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lf = (sec: number, base: number) => fr(sec) - fr(base);
const sec = (t: number, now: number) => (t > 0 ? now : now); // Platzhalter, damit TS die Hilfsfunktion nicht entfernt

// Laufende Zeit (Sekunden, absolut) innerhalb einer Sequence, die bei `from` beginnt.
const useNow = (from: number) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return from + f / fps; };

const HookScene: React.FC<{ s: RS; first: boolean; accent: string; frozen?: boolean }> = ({ s, first, accent, frozen }) => {
  const live = useNow(s.from);
  const now = frozen ? 0 : live;
  const big = !first && s.words[0].key && s.words.length > 3;
  return (
    <>
      <Box top={120}><Ornament at={-30} accent={accent} width={420} /></Box>
      {big ? (
        <>
          <Box top={230}><HookLine words={s.words.slice(0, 1)} now={now} size={210} accent={accent} /></Box>
          <Box top={600}><HookLine words={s.words.slice(1)} now={now} size={104} accent={accent} /></Box>
        </>
      ) : (
        <Box top={250}><HookLine words={s.words} now={now} size={128} accent={accent} /></Box>
      )}
    </>
  );
};

export const VideoB: React.FC<{ tl: TimelineB }> = ({ tl }) => {
  const accent = tl.accent;
  const { fps } = useVideoConfig();
  const F = tl.format;
  const total = tl.totalSeconds;
  const echoAt = total - tl.loop.echoSeconds;
  const first = tl.sentences[0];
  const hooks = tl.sentences.filter((s) => s.role === "hook");
  const reveal = tl.sentences.find((s) => s.role === "reveal")!;
  const scholar = tl.sentences.find((s) => s.role === "scholar");
  const docS = tl.sentences.filter((s) => ["verses", "insight", "list"].includes(s.role));
  const close = tl.sentences.at(-1)!;
  const docFrom = docS[0]?.from ?? 0;
  const docTo = docS.at(-1)?.to ?? 0;
  const src = (a: number, b: number, text: string, from = 0) => (
    <Span from={a} to={b}><SourceLine text={text} accent={accent} from={from} /></Span>
  );
  const echoFade = (c: React.ReactNode) => <EchoFade at={lf(echoAt, close.from)}>{c}</EchoFade>;

  return (
    <AbsoluteFill>
      <CinemaBackdrop accent={accent} />

      {/* Hook: komplett lesbar ab Frame 0, die Quelle steht sofort daneben */}
      {hooks.map((s, i) => (
        <Sequence key={s.id} from={fr(s.from)} durationInFrames={Math.max(1, fr(s.to) - fr(s.from))}>
          <SceneIn dur={fr(s.to) - fr(s.from)} enter={i > 0}><HookScene s={s} first={i === 0} accent={accent} /></SceneIn>
        </Sequence>
      ))}
      {src(first.from, hooks.at(-1)!.to, `Quran · Surah ${tl.chapter.name} · ${F.surah}:1–${tl.chapter.verses}`, -20)}

      {/* Enthuellung: Name der Sure, Riser davor, Boom darauf */}
      <Sequence from={fr(reveal.from)} durationInFrames={fr(reveal.to) - fr(reveal.from)}>
        <SceneIn dur={fr(reveal.to) - fr(reveal.from)}>
          <Box top={60} center><div data-tb="text" style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 34, letterSpacing: 12, color: accent }}>{`SURAH ${tl.chapter.name.toUpperCase()}`}</div></Box>
          <Box top={220} center><div data-tb="arabic" dir="rtl" lang="ar" style={{ fontFamily: fonts.arabic, fontSize: 170, lineHeight: 1.2, color: colors.text }}>{tl.chapter.nameArabic}</div></Box>
          <Box top={640}><Ornament at={lf(reveal.words[0].start, reveal.from) + 4} accent={accent} width={520} /></Box>
          <Box top={690} center><div data-tb="text" style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 38, letterSpacing: 9, color: colors.text }}>{`${tl.chapter.id} · ${tl.chapter.verses} VERSES`}</div></Box>
          <Box top={810}><WordReveal words={rel(reveal.words, reveal.from)} accent={accent} fontSize={68} align="center" /></Box>
        </SceneIn>
      </Sequence>
      {src(reveal.from, reveal.to, `Quran · Surah ${tl.chapter.name} · ${tl.chapter.id} · ${tl.chapter.verses} verses`)}

      {/* Gelehrter: grosses Zitatzeichen, Name, Zitat */}
      {scholar && F.scholar && (
        <>
          <Sequence from={fr(scholar.from)} durationInFrames={fr(scholar.to) - fr(scholar.from)}>
            <SceneIn dur={fr(scholar.to) - fr(scholar.from)}>
              <Box top={20} center><div style={{ fontFamily: fonts.serif, fontStyle: "italic", fontSize: 360, lineHeight: 0.9, height: 230, color: accent, opacity: 0.9 }}>{"“"}</div></Box>
              <Box top={300} center><div data-tb="text" style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 34, letterSpacing: 9, color: accent }}>{F.scholar.name}</div></Box>
              <Box top={400}>
                <WordReveal words={rel(scholar.words.slice(scholar.words.findIndex((w) => /said:?$/.test(w.text)) + 1), scholar.from)} accent={accent} fontSize={78} align="center" />
              </Box>
            </SceneIn>
          </Sequence>
          {src(scholar.from, scholar.to, F.scholar.source)}
        </>
      )}

      {/* Die Sure als Dokument: Verse leuchten, wenn sie gesprochen werden; darunter Untertitel bzw. die Liste */}
      <Sequence from={fr(docFrom)} durationInFrames={fr(docTo) - fr(docFrom)}>
        <SceneIn dur={fr(docTo) - fr(docFrom)}>
          <DocView tl={tl} docS={docS} accent={accent} from={docFrom} />
        </SceneIn>
      </Sequence>
      {docS.map((s) => src(s.from, s.to, s.role === "insight" ? F.sources?.insight ?? "" : s.role === "list" ? F.sources?.list ?? "" : `Quran · ${F.surah}:1–2 · Saheeh International`))}

      {/* Schluss: Zahlen, Frage, Aufforderung; am Ende blendet die erste Hook-Zeile ein (Loop) */}
      <Sequence from={fr(close.from)} durationInFrames={fr(total) - fr(close.from)}>
        {echoFade(
          <SceneIn dur={fr(total) - fr(close.from)} exit={false}>
            <div style={{ position: "absolute", left: 0, top: 0 }} />
            <Box top={90}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "0 20px" }}>
                {tl.list.map((it, i) => (
                  <CloseNum key={i} n={i + 1} at={lf(close.words[0].start, close.from) + i * 4} accent={accent} label={it.label} />
                ))}
              </div>
            </Box>
            <Box top={470}><WordReveal words={rel(close.words, close.from)} accent={accent} fontSize={100} align="center" /></Box>
            {F.cta && (
              <Box top={1060} center>
                <Cap dur={9999} fadeOut={false}>
                  <CtaLine at={lf(close.words.at(-1)!.start, close.from) - 3} text={F.cta} accent={accent} />
                </Cap>
              </Box>
            )}
          </SceneIn>,
        )}
      </Sequence>
      {src(close.from, echoAt, F.sources?.list ?? "")}

      {/* Echo: erstes Hook-Bild, Zustand t=0, blendet in den letzten 0,5 s ein */}
      <Sequence from={fr(echoAt)} durationInFrames={Math.max(1, fr(total) - fr(echoAt))}>
        <EchoIn dur={fr(total) - fr(echoAt)}>
          <HookScene s={first} first accent={accent} frozen />
          <SourceLine text={`Quran · Surah ${tl.chapter.name} · ${F.surah}:1–${tl.chapter.verses}`} accent={accent} from={-20} />
        </EchoIn>
      </Sequence>
      <LayoutReporter />
    </AbsoluteFill>
  );
};

const DocView: React.FC<{ tl: TimelineB; docS: RS[]; accent: string; from: number }> = ({ tl, docS, accent, from }) => {
  const now = useNow(from);
  const list = docS.find((s) => s.role === "list");
  return (
    <>
      <Box top={40}><VerseDoc verses={tl.verses} steps={tl.steps} now={now} accent={accent} /></Box>
      {docS.map((s) => {
        const dur = lf(s.to, s.from);
        if (s.role === "list")
          return (
            <Sequence key={s.id} from={lf(s.from, from)} durationInFrames={dur}>
              <Box top={650}><ListRows items={tl.list.map((it) => ({ label: it.label, at: lf(it.at, s.from) }))} accent={accent} /></Box>
            </Sequence>
          );
        return (
          <Sequence key={s.id} from={lf(s.from, from)} durationInFrames={dur}>
            <Cap dur={dur}>
              <Box top={s.role === "verses" ? 720 : 740}>
                <WordReveal words={rel(s.words, s.from)} accent={accent} fontSize={s.role === "verses" ? 92 : 72} align="center" />
              </Box>
            </Cap>
          </Sequence>
        );
      })}
      {void list}
    </>
  );
};

const CloseNum: React.FC<{ n: number; at: number; accent: string; label: string }> = ({ n, at, accent, label }) => {
  const f = useCurrentFrame();
  const e = interpolate(f, [at, at + 10], [0, 1], clamp);
  return (
    <div style={{ opacity: e, scale: 0.85 + 0.15 * e, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div data-tb="text" style={{ width: 130, height: 130, borderRadius: 65, boxSizing: "border-box", border: `2px solid ${accent}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.serif, fontStyle: "italic", fontWeight: 600, fontSize: 84, color: accent }}>{n}</div>
      <div data-tb="text" style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: colors.text, opacity: 0.8 }}>{label}</div>
    </div>
  );
};

const CtaLine: React.FC<{ at: number; text: string; accent: string }> = ({ at, text, accent }) => {
  const f = useCurrentFrame();
  return <div data-tb="text" style={{ opacity: interpolate(f, [at, at + 10], [0, 1], clamp), fontFamily: fonts.sans, fontWeight: 700, fontSize: 30, letterSpacing: 7, color: accent }}>{text}</div>;
};

// Schluss-Inhalt blendet aus, sobald das Echo einblendet.
const EchoFade: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [at, at + 12], [1, 0], clamp) }}>{children}</AbsoluteFill>;
};
const EchoIn: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, Math.min(12, dur - 1)], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};
void sec;
