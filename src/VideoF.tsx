// Figuren-Video (Karim 2026-12-15): weisse, leicht gluehende Strichmaennchen ohne Gesicht auf schwarzem Grund, Frauen schwarz bedeckt.
// Zeitplan wie Format B (scripts/build-timeline-b.mjs) plus tl.figure (Posen-Schluessel, Szenen-Art je Satz).
// Gelerntes aus dem Clip-Studio: dunkler Grund mit Verlauf, Leuchten auf Schluesselwoertern, Serif-Kursiv fuer Quellen,
// Fokus-Zug am Szenenanfang, Hook ab Frame 0 lesbar, ein Gedanke pro Bild, Echo-Loop (Endbild = erstes Bild).
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { fonts } from "./theme";
import { Figure, GlowDefs } from "./figure/Figure";
import { Key, poseAt, POSES, Pose } from "./figure/pose";
import { LayoutReporter } from "./components/LayoutReporter";

type Wd = { text: string; start: number; end: number; key?: boolean };
type RS = { id: string; role: string; from: number; to: number; words: Wd[] };
export type TimelineF = {
  durationInFrames: number; totalSeconds: number; accent: string;
  sentences: RS[];
  verses: { n: number; arabic: string; english: string; ref: string }[];
  format: { surah: number; sources?: Record<string, string> };
  loop: { mode: string; echoSeconds: number };
  figure: { keys: Key[]; scenes: Record<string, string>; bounce?: boolean };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const blur = (px: number) => (px > 0.05 ? `blur(${px.toFixed(2)}px)` : undefined); // nie blur(0px) stehen lassen
const TEXT = "#E9E5DC";
const MUTED = "#8E8A82";
const GOLD = "#D8C08A";
// Zentraler Kern (Karim 2026-12-15): TikTok blendet oben, unten und rechts eigene Elemente ein; alles Wichtige bleibt in diesem Kasten
// (x 140-880, y 330-1400, Mitte x 510, nicht zu weit links), die Animationen sind dafuer kleiner. check-video prueft denselben Kasten.
export const CORE = { x: 140, w: 740, cx: 510, top: 410 };
const GROUND = 1210;
const FS = 1.0; // Massstab der Hauptfigur
const glowText = (k: number) => (k > 0.01 ? `0 0 ${(18 * k).toFixed(1)}px rgba(255,255,255,${(0.55 * k).toFixed(2)}), 0 0 ${(4 * k).toFixed(1)}px rgba(255,255,255,${(0.6 * k).toFixed(2)})` : undefined);

// Woerter erscheinen zu ihrer Sprechzeit; `all` zeigt alle sofort (Hook ab Frame 0).
// Jede Phrase (bis Punkt/Fragezeichen) steht in einer eigenen, zentrierten Zeile; so bleibt der schrittweise Aufbau mittig.
const phrases = (words: Wd[]) => {
  const out: Wd[][] = [[]];
  for (const w of words) { out.at(-1)!.push(w); if (/[.?!]$/.test(w.text)) out.push([]); }
  return out.filter((p) => p.length);
};
const back = Easing.out(Easing.back(1.7));
const Words: React.FC<{ words: Wd[]; t: number; size: number; serif?: boolean; all?: boolean; color?: string; align?: "center" | "left"; weight?: number; lh?: number; split?: boolean; bounce?: boolean }> = ({ words, t, size, serif, all, color = TEXT, align = "center", weight = 700, lh = 1.18, split = true, bounce }) => (
  <div data-tb="text" style={{ fontFamily: serif ? fonts.serif : fonts.sans, fontWeight: serif ? 500 : weight, fontSize: size, lineHeight: lh, color, textAlign: align, letterSpacing: serif ? 0 : -0.5 }}>
    {(split ? phrases(words) : [words]).map((ph, j) => <div key={j}>{ph.map((w, i) => {
      const a = all ? 1 : interpolate(t, [w.start - 0.06, w.start + 0.14], [0, 1], { ...clamp, easing: ease });
      // Bounce: Einlauf mit leichtem Ueberschwingen (back easing), nicht beim Hook ab Frame 0 (all)
      const b = !bounce || all ? a : interpolate(t, [w.start - 0.06, w.start + 0.3], [0, 1], { ...clamp, easing: back });
      const k = w.key ? interpolate(t, [w.start, w.start + 0.35], [0, 1], clamp) : 0;
      return (
        <span key={i} style={{ display: "inline-block", marginRight: size * 0.26, opacity: a, translate: `0 ${((1 - b) * 22).toFixed(1)}px`, filter: blur((1 - a) * 6), color: w.key && k > 0 ? "#FFFFFF" : undefined, textShadow: glowText(k) }}>
          {w.text}
        </span>
      );
    })}</div>)}
  </div>
);

const At: React.FC<{ top: number; children: React.ReactNode; left?: number; width?: number }> = ({ top, children, left = CORE.x, width = CORE.w }) => (
  <div style={{ position: "absolute", top, left, width }}>{children}</div>
);

const Label: React.FC<{ text: string; a: number; size?: number }> = ({ text, a, size = 34 }) => (
  <div data-tb="source" style={{ fontFamily: fonts.serif, fontStyle: "italic", fontWeight: 500, fontSize: size, color: GOLD, textAlign: "center", opacity: a, letterSpacing: 0.5 }}>{text}</div>
);

// Fokus-Zug beim Szenenanfang (0,3 s): leicht unscharf und 3 % groesser, dann ruhig.
const Focus: React.FC<{ t: number; from: number; children: React.ReactNode }> = ({ t, from, children }) => {
  const k = interpolate(t, [from, from + 0.3], [1, 0], { ...clamp, easing: ease });
  return <AbsoluteFill style={{ filter: blur(k * 12), scale: (1 + k * 0.03).toFixed(4), opacity: interpolate(t, [from, from + 0.12], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};

const centerX = (p: Pose) => {
  const xs = [p.T0, p.N0, p.K0, p.H, p.S, p.C, p.A0, p.E0].map((q) => q[0]);
  return (Math.min(...xs) + Math.max(...xs)) / 2;
};

// Hauptfigur mit Kamera, die ruhig nachzieht (Mittelwert der letzten 0,6 s), Gebetsteppich als feste Bezugslinie.
const Stage: React.FC<{ keys: Key[]; t: number; opacity?: number; glow?: number; trails?: boolean }> = ({ keys, t, opacity = 1, glow = 0, trails }) => {
  const pose = poseAt(keys, t);
  let cx = 0;
  for (let i = 0; i < 8; i++) cx += centerX(poseAt(keys, Math.max(0, t - i * 0.08)));
  cx /= 8;
  const x0 = CORE.cx - cx * FS;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <GlowDefs id="fg" />
      <line x1={0} y1={GROUND + 2} x2={1080} y2={GROUND + 2} stroke="#FFFFFF" strokeOpacity={0.07 * opacity} strokeWidth={2} />
      <rect x={x0 - 90 * FS} y={GROUND - 1} width={420 * FS} height={9} rx={4} fill="none" stroke="#FFFFFF" strokeOpacity={0.22 * opacity} strokeWidth={2} />
      {trails && [3, 2, 1].map((i) => (
        <Figure key={i} id="fg" pose={poseAt(keys, Math.max(0, t - i * 0.07))} x={x0} y={GROUND} scale={FS} opacity={opacity * (0.32 - i * 0.08)} />
      ))}
      <Figure id="fg" pose={pose} x={x0} y={GROUND} scale={FS} opacity={opacity} glow={glow} />
    </svg>
  );
};

// Reihen im Sujud: Maenner vorn (rechts, naeher an der Qibla), Frauen in eigener Reihe dahinter (links), bedeckt.
const Rows: React.FC<{ t: number; from: number }> = ({ t, from }) => {
  const S = POSES.sujud;
  const figs: React.ReactNode[] = [];
  for (const d of [2, 1, 0]) {
    const sc = 0.9 - d * 0.15, gy = GROUND - d * 110, o = 1 - d * 0.32;
    const appear = (i: number) => interpolate(t, [from + 0.05 + i * 0.09, from + 0.45 + i * 0.09], [0, 1], { ...clamp, easing: ease });
    figs.push(<Figure key={`m${d}`} id="rw" uid={`rw-m${d}`} pose={S} x={500 + d * 40} y={gy} scale={sc} opacity={o * appear(d)} />);
    figs.push(<Figure key={`f${d}`} id="rw" uid={`rw-f${d}`} pose={S} x={160 + d * 40} y={gy} scale={sc} female opacity={o * appear(d + 3)} />);
  }
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <GlowDefs id="rw" strength={0.8} />
      {[0, 1, 2].map((d) => <line key={d} x1={0} y1={GROUND + 2 - d * 110} x2={1080} y2={GROUND + 2 - d * 110} stroke="#FFFFFF" strokeOpacity={0.07 - d * 0.02} strokeWidth={2} />)}
      {figs}
    </svg>
  );
};

const Backdrop: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 58%, #0F141D 0%, #070A0F 55%, #000000 100%)" }} />
    <Img src={staticFile("grain.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, opacity: 0.05, mixBlendMode: "screen" }} />
  </AbsoluteFill>
);

const after = (s: RS, word: RegExp) => s.words.slice(s.words.findIndex((w) => word.test(w.text)) + 1);
const before = (s: RS, word: RegExp) => s.words.slice(0, s.words.findIndex((w) => word.test(w.text)) + 1);

export const VideoF: React.FC<{ tl: TimelineF }> = ({ tl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const total = tl.totalSeconds;
  const echoAt = total - tl.loop.echoSeconds;
  const S = tl.sentences;
  const cur = S.find((s) => t >= s.from && t < s.to) ?? S.at(-1)!;
  const kind = tl.figure.scenes[cur.id] ?? cur.role;
  const src = tl.format.sources ?? {};
  const keys = tl.figure.keys;
  const bounce = tl.figure.bounce === true;
  const by = Object.fromEntries(S.map((s) => [s.id, s]));
  const fade = (from: number, d = 0.35) => interpolate(t, [from, from + d], [0, 1], { ...clamp, easing: ease });

  // Leuchten der Figur: bei der Landung im Sujud (s3 "ground.") und beim "ask." im Schluss.
  const land = by.s3 ? by.s3.words.at(-1)!.start + 0.35 : 1e9;
  const ask = S.at(-1)!.words.at(-1)!.start;
  const glow = Math.max(
    interpolate(t, [land - 0.2, land + 0.3, land + 1.4], [0, 1, 0.35], clamp),
    interpolate(t, [ask - 0.1, ask + 0.5], [0, 0.9], clamp),
  );

  const view = (s: RS, tt: number, frozen = false): React.ReactNode => {
    const k = tl.figure.scenes[s.id] ?? s.role;
    const dimFig = k === "hadith" || k === "verse" ? 0.32 : 1;
    const figure = k === "rows" ? <Rows t={tt} from={s.from} /> : <Stage keys={keys} t={tt} opacity={dimFig} glow={frozen ? 0 : glow * (dimFig < 1 ? 0.4 : 1)} trails={s.id === "s2"} />;
    let text: React.ReactNode = null;
    if (k === "hadith") {
      text = (
        <>
          <At top={CORE.top}><Label text={src.hadith ?? ""} a={fade(s.from + 0.1)} /></At>
          <At top={CORE.top + 66}><Words words={before(s, /^said:?$/)} t={tt} size={36} color={MUTED} weight={500} split={false} bounce={bounce} /></At>
          <At top={CORE.top + 140}><Words words={after(s, /^said:?$/)} t={tt} size={58} serif lh={1.12} split={false} bounce={bounce} /></At>
        </>
      );
    } else if (k === "verse") {
      const v = tl.verses[0];
      const hl = interpolate(tt, [s.words.find((w) => w.text === "But")?.start ?? s.from, (s.words.find((w) => w.text === "But")?.start ?? s.from) + 0.5], [0, 1], clamp);
      const ar = v.arabic.split(" ");
      const spokenFrom = ar.findIndex((w) => w.startsWith("وَٱسْجُدْ"));
      const en = v.english.split(/(?=But prostrate)/);
      text = (
        <>
          <At top={CORE.top}><Words words={before(s, /^Quran:?$/)} t={tt} size={36} color={MUTED} weight={500} bounce={bounce} /></At>
          <At top={CORE.top + 80}>
            <div data-tb="arabic" dir="rtl" lang="ar" style={{ fontFamily: fonts.arabic, fontSize: 66, lineHeight: 1.7, textAlign: "center", color: TEXT, opacity: fade(s.from + 0.05, 0.5) }}>
              {ar.map((w, i) => (
                <span key={i} style={{ color: i >= spokenFrom && hl > 0 ? "#FFFFFF" : i >= spokenFrom ? TEXT : MUTED, textShadow: i >= spokenFrom ? glowText(hl) : undefined }}>{w + (i < ar.length - 1 ? " " : "")}</span>
              ))}
            </div>
            <div style={{ height: 26 }} />
            <div data-tb="text" style={{ fontFamily: fonts.serif, fontWeight: 500, fontSize: 42, lineHeight: 1.25, textAlign: "center", opacity: fade(s.from + 0.15, 0.5) }}>
              <span style={{ color: MUTED }}>{en[0]}</span>
              <span style={{ color: hl > 0 ? "#FFFFFF" : TEXT, textShadow: glowText(hl) }}>{en[1] ?? ""}</span>
            </div>
            <div style={{ height: 34 }} />
            <Label text={src.verse ?? ""} a={fade(s.from + 0.3)} />
          </At>
        </>
      );
    } else {
      // Jede religioese Szene zeigt ihre Quelle (Pruefregel); der Hook ab Frame 0.
      const label = s.id === S[0].id ? src.hook : k === "reveal" ? src.reveal : k === "rows" ? src.insight : s.role === "close" ? src.close : undefined;
      const labelAt = s.from + 0.25;
      text = (
        <>
          <At top={CORE.top}><Words words={s.words} t={tt} size={s.role === "hook" ? 66 : 62} all={s.id === S[0].id} bounce={bounce} /></At>
          {label && <At top={GROUND + 34}><Label text={label} a={s.id === S[0].id ? 1 : fade(labelAt)} size={30} /></At>}
        </>
      );
    }
    return (
      <>
        {figure}
        <Focus t={frozen ? 1e9 : tt} from={s.id === S[0].id ? -1 : s.from}>{text}</Focus>
      </>
    );
  };

  // Szenenwechsel: Text neu (Fokus-Zug); die Figur laeuft durch, ausser beim Wechsel in und aus der Reihen-Szene.
  const stageCut = kind === "rows" || (S.indexOf(cur) > 0 && (tl.figure.scenes[S[S.indexOf(cur) - 1].id] === "rows"));
  const cutK = stageCut ? interpolate(t, [cur.from, cur.from + 0.3], [1, 0], { ...clamp, easing: ease }) : 0;
  const out = interpolate(t, [echoAt - 0.15, echoAt + 0.2], [0, 1], clamp);
  const echo = interpolate(t, [echoAt + 0.05, total], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Backdrop />
      <AbsoluteFill style={{ filter: blur(cutK * 10), opacity: 1 - out }}>{view(cur, t)}</AbsoluteFill>
      {echo > 0 && <AbsoluteFill style={{ opacity: echo }}>{view(S[0], 0, true)}</AbsoluteFill>}
      <LayoutReporter />
    </AbsoluteFill>
  );
};
