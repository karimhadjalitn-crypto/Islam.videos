// Szenen in Stil v2. Jede Szene: eine Idee, 1-2 Bewegungen, harter Schnitt zur naechsten.
import React from "react";
import { K, FONT, ARABIC, SERIF, Bg, bgColor, fg, MAXW, CoreCtx, RahmenCtx, fitPx, clean } from "./theme2";
import { TypoBlock, Subs2, Word, Wd2, Line } from "./Type2";
import { Speaker2, Mode } from "./Speaker2";
import { LineIcon } from "./Icons2";
import { r, lin, inOut, back, blur } from "../lib";

export type Scene2 = {
  type: "typo" | "ledger" | "band" | "plane" | "rank"; from: number; to: number; bg: Bg; speaker: Mode; name?: boolean;
  grade?: "dark" | "light"; fx?: boolean;
  anchor?: { before: Wd2; w: Wd2[]; sub: Wd2[] };
  block?: { x: number; y: number; lines: Line[] };
  arabic?: { at: number; text: string; y: number; x?: number; size: number; align?: "left" | "right"; translit?: Wd2[]; label?: string; fast?: boolean };
  header?: Wd2[]; rows?: { icon: string; w: Wd2[] }[]; chunks?: { w: Wd2[]; keys: number[] }[];
  numeral?: { text: string; at: number }; strikeAt?: number;
  icons?: { name: string; w: Wd2[]; lead?: boolean }[];
};
type P = { t: number; s: Scene2; lead: string; src: string; speakerName: string };
const softOf = (bg: Bg) => (bg === "light" ? "rgba(16,21,34,0.72)" : "rgba(255,255,255,0.78)");

const Arabic: React.FC<{ t: number; a: NonNullable<Scene2["arabic"]>; color: string; soft: string }> = ({ t, a, color, soft }) => {
  const k = r(t, a.at - 0.05, a.at + (a.fast ? 0.5 : 0.9), 0, 1, inOut); // fast: kurze Szene, schneller einblenden
  const right = (a.align ?? "right") === "right";
  return (
    <div style={{ position: "absolute", left: a.x ?? 96, width: MAXW, top: a.y, textAlign: right ? "right" : "left" }}>
      <div dir="rtl" lang="ar" style={{ display: "inline-block", maxWidth: MAXW, fontFamily: ARABIC, fontSize: a.size, lineHeight: 1.7, color, clipPath: `inset(-30% 0 -30% ${(1 - k) * 100}%)` }}>{a.text}</div>
      {a.label && <div style={{ marginTop: 18, fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 40, letterSpacing: 0.3, color: soft, opacity: r(t, a.at + 0.4, a.at + 0.9, 0, 1, lin), translate: `0 ${r(t, a.at + 0.4, a.at + 0.9, 12, 0)}px` }}>{a.label}</div>}
      {a.translit && <div style={{ marginTop: 26, fontFamily: FONT, fontSize: 36 }}>{a.translit.map((w, j) => <React.Fragment key={j}>{j ? " " : null}<Word t={t} w={w} size="s" px={36} color={soft} /></React.Fragment>)}</div>}
    </div>
  );
};

// Bild-Einblendung (schwarzer Look): Gegenstand als weisse Linien-Zeichnung unter dem Redner, das genannte Wort gross darunter.
// Immer nur eines zur Zeit (das naechste ersetzt das vorige hart); Zeichnung zeichnet sich in ca. 0,4 s.
const IconShow: React.FC<{ t: number; icons: NonNullable<Scene2["icons"]>; ink: string; lead: string }> = ({ t, icons, ink, lead }) => {
  const lz = React.useContext(RahmenCtx) === "leuchten";
  const i = icons.reduce((a, ic, k) => (t >= ic.w[0].at - 0.06 ? k : a), -1);
  if (i < 0) return null;
  const ic = icons[i], at = ic.w[0].at;
  const k = r(t, at - 0.06, at + 0.45, 0, 1, inOut), pop = r(t, at - 0.06, at + 0.3, 0.9, 1, back);
  const col = ic.lead ? lead : ink;
  const px = Math.min(150, fitPx(ic.w.map((w) => clean(w.text)).join(" "), "l"));
  return (
    <div style={{ position: "absolute", left: 96, width: MAXW, top: lz ? 1140 : 905, textAlign: "center", scale: String(pop) }}>
      <div style={{ display: "flex", justifyContent: "center" }}><LineIcon name={ic.name} k={k} size={lz ? 280 : 330} color={col} width={4.5} /></div>
      <div style={{ marginTop: 6, fontFamily: FONT, fontWeight: 800, fontStyle: "italic", fontSize: px, letterSpacing: -5, lineHeight: 1, color: col }}>
        {ic.w.map((w, j) => <React.Fragment key={j}>{j ? " " : null}<Word t={t} w={w} size="l" px={px} color={col} bounce /></React.Fragment>)}
      </div>
    </div>
  );
};

const Typo: React.FC<P> = ({ t, s, lead, src, speakerName }) => {
  const ink = fg(s.bg), soft = softOf(s.bg);
  return (
    <>
      {s.icons && <IconShow t={t} icons={s.icons} ink={ink} lead={lead} />}
      <Speaker2 t={t} mode={s.speaker} from={s.from} to={s.to} src={src} name={s.name ? speakerName : undefined} ink={ink} grade={s.grade} />
      {s.block && <TypoBlock t={t} {...s.block} ink={ink} lead={s.bg === "light" || s.fx ? lead : ink} soft={soft} glow={s.fx && s.bg === "dark"} bounce={s.fx} />}
      {s.arabic && <Arabic t={t} a={s.arabic} color={ink} soft={soft} />}
    </>
  );
};

// Liste: Zeile fuer Zeile, mit sich zeichnendem Symbol; die aktuelle Zeile voll, fruehere treten zurueck
const Ledger: React.FC<P> = ({ t, s, lead, src }) => {
  const core = React.useContext(CoreCtx);
  const ink = fg(s.bg), soft = softOf(s.bg);
  const rows = s.rows ?? [];
  const active = rows.reduce((a, row, i) => (t >= row.w[0].at - 0.06 ? i : a), -1);
  return (
    <>
      <Speaker2 t={t} mode={s.speaker} from={s.from} to={s.to} src={src} ink={ink} grade={s.grade} />
      <div style={core ? { position: "absolute", left: 96, top: 522, width: MAXW, textAlign: "center", fontFamily: FONT, fontSize: 44 } : { position: "absolute", left: 572, top: 236, width: 412, fontFamily: FONT, fontSize: 44 }}>
        {(s.header ?? []).map((w, j) => <React.Fragment key={j}>{j ? " " : null}<Word t={t} w={w} size="s" px={44} color={soft} /></React.Fragment>)}
      </div>
      {rows.map((row, i) => {
        const at = row.w[0].at;
        const y = 590 + i * 205;
        const k = r(t, at - 0.06, at + 0.7, 0, 1, inOut);
        const dim = i < active ? r(t, rows[active].w[0].at - 0.06, rows[active].w[0].at + 0.3, 1, 0.3, lin) : 1;
        if (t < at - 0.1) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 96, top: y, width: MAXW, height: 180, opacity: dim }}>
            <div style={{ position: "absolute", left: 0, top: 18 }}><LineIcon name={row.icon} k={k} size={126} color={i === active ? lead : ink} /></div>
            <div style={{ position: "absolute", left: 170, top: 50, width: 718, whiteSpace: "nowrap", fontFamily: FONT, fontSize: 64 }}>{row.w.map((w, j) => <React.Fragment key={j}>{j ? " " : null}<Word t={t} w={w} size="m" px={64} color={ink} /></React.Fragment>)}</div>
            <div style={{ position: "absolute", left: 0, top: 176, height: 2, width: MAXW, background: ink, opacity: 0.16, scale: `${r(t, at, at + 0.6, 0, 1)} 1`, transformOrigin: "0 50%" }} />
          </div>
        );
      })}
    </>
  );
};

// Redner als Band ueber die volle Breite, darunter Wort-fuer-Wort-Untertitel; eine grosse Umriss-Zahl als Akzent
const Band: React.FC<P> = ({ t, s, src }) => {
  const ink = fg(s.bg);
  const n = s.numeral;
  const chunks = s.chunks ?? [];
  const fadeAt = n ? chunks.find((c) => c.w[0].at > n.at + 0.6)?.w[0].at ?? s.to : 0;
  const nk = n ? r(t, n.at - 0.05, n.at + 0.45, 0, 1) : 0;
  return (
    <>
      <Speaker2 t={t} mode={s.speaker} from={s.from} to={s.to} src={src} ink={ink} grade={s.grade} />
      {n && nk > 0 && (
        <div style={{ position: "absolute", left: 0, width: 1080, top: 1030, textAlign: "center", opacity: r(t, fadeAt - 0.1, fadeAt + 0.35, 1, 0.1, lin), clipPath: `inset(${(1 - nk) * 100}% -10% -10% -10%)` }}>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontStyle: "italic", fontSize: 470, lineHeight: 0.9, letterSpacing: -18, color: "transparent", WebkitTextStroke: `3px ${ink}` }}>{n.text}</span>
        </div>
      )}
      <Subs2 t={t} chunks={chunks} y={926} color={ink} to={s.to} />
    </>
  );
};

// Kamerafahrt ueber eine geneigte Flaeche mit den Zeilen von vorher, die nacheinander durchgestrichen werden
const Plane: React.FC<P> = ({ t, s, lead, src, speakerName }) => {
  const ink = fg(s.bg);
  const rows = s.rows ?? [];
  const cam = r(t, s.from, s.to, 0, 1, inOut);
  const on = r(t, s.from, s.from + 0.35, 0, 1, lin);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, perspective: 1300, perspectiveOrigin: "50% 40%", opacity: on }}>
        <div style={{ position: "absolute", left: 200, top: 900, width: 680, height: 900, transformStyle: "preserve-3d", transformOrigin: "50% 0%", transform: `rotateX(${50 + 10 * cam}deg) translateY(${-40 * cam}px) translateZ(${-160 * cam}px)` }}>
          {rows.map((row, i) => {
            const st = r(t, (s.strikeAt ?? s.to) + i * 0.22, (s.strikeAt ?? s.to) + i * 0.22 + 0.4, 0, 1, inOut);
            return (
              <div key={i} style={{ position: "absolute", left: 0, top: i * 185, width: 740, height: 160, opacity: 0.62 }}>
                <div style={{ position: "absolute", left: 0, top: 14 }}><LineIcon name={row.icon} k={1} size={104} color={ink} /></div>
                <div style={{ position: "absolute", left: 140, top: 34 }}>
                  <span style={{ position: "relative", display: "inline-block" }}>
                    {row.w.map((w, j) => <span key={j} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 54, letterSpacing: -1.2, color: ink, whiteSpace: "pre" }}>{(j ? " " : "") + w.text.replace(/[.,]$/, "")}</span>)}
                    <span style={{ position: "absolute", left: -8, right: -8, top: "54%", height: 7, background: ink, scale: `${st} 1`, transformOrigin: "0 50%" }} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Typo t={t} s={{ ...s, speaker: "hidden" }} lead={lead} src={src} speakerName={speakerName} />
    </>
  );
};

// Rangliste: was man vor Allah stellt. Jede neue Sache schiebt sich oben hinein und drueckt die anderen nach unten;
// "Allah" steht unten auf dem letzten Platz (Platznummern als kleine Serifen-Beschriftung).
const Rank: React.FC<P> = ({ t, s, lead }) => {
  const ink = fg(s.bg), soft = softOf(s.bg);
  const rows = s.rows ?? [];
  const Y0 = 560, H = 142;
  const ats = rows.map((row) => row.w[0].at - 0.06);
  const shown = rows.filter((_, i) => t >= ats[i]).length;
  const a = s.anchor;
  const aAt = a ? a.w[0].at - 0.06 : 1e9;
  const aSlot = rows.length;
  return (
    <>
      <div style={{ position: "absolute", left: 96, top: 330, width: MAXW, fontFamily: FONT, fontSize: 58 }}>
        {(s.header ?? []).map((w, j) => <React.Fragment key={j}>{j ? " " : null}<Word t={t} w={w} size="s" px={58} color={soft} /></React.Fragment>)}
      </div>
      {Array.from({ length: Math.max(shown, t >= aAt ? aSlot + 1 : 0) }, (_, i) => (
        <div key={`n${i}`} style={{ position: "absolute", left: 96, top: Y0 + i * H + 26, fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 44, color: soft, opacity: 0.85 }}>{String(i + 1).padStart(2, "0")}</div>
      ))}
      {rows.map((row, i) => {
        if (t < ats[i] - 0.02) return null;
        const pos = ats.reduce((p, aj, j) => (j > i ? p + r(t, aj, aj + 0.45, 0, 1, back) : p), 0);
        const k = r(t, ats[i], ats[i] + 0.45, 0, 1, back);
        const newest = i === shown - 1 && t < aAt;
        const op = r(t, ats[i], ats[i] + 0.12, 0, 1, lin) * (newest ? 1 : 0.5);
        return (
          <div key={i} style={{ position: "absolute", left: 200, top: Y0 + pos * H, width: 784, height: H, opacity: op, translate: `0 ${(1 - k) * -46}px`, scale: String(0.92 + 0.08 * k), transformOrigin: "0 50%", filter: blur((1 - Math.min(1, k)) * 10) }}>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 84, letterSpacing: -2.6, lineHeight: 1.2, color: ink, whiteSpace: "nowrap" }}>{row.w.map((w) => w.text.replace(/[.,?]$/, "")).join(" ")}</div>
            <div style={{ position: "absolute", left: -104, right: 0, top: H - 8, height: 2, background: ink, opacity: 0.12 }} />
          </div>
        );
      })}
      {a && t >= a.before.at - 0.08 && (() => {
        const k = r(t, aAt, aAt + 0.5, 0, 1, back);
        const kb = r(t, a.before.at - 0.06, a.before.at + 0.3, 0, 1);
        const g = r(t, aAt + 0.3, aAt + 1.0, 0, 1, lin);
        const cl = (x: string) => x.replace(/[.,?]$/, "");
        return (
          <div style={{ position: "absolute", left: 200, top: Y0 + aSlot * H + 6, width: 784, display: "flex", alignItems: "baseline", gap: 20 }}>
            <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 46, color: soft, opacity: kb, translate: `0 ${(1 - kb) * 14}px` }}>{cl(a.before.text)}</span>
            <span style={{ fontFamily: FONT, fontWeight: 800, fontStyle: "italic", fontSize: 112, letterSpacing: -4, color: lead, opacity: r(t, aAt, aAt + 0.1, 0, 1, lin), translate: `0 ${(1 - k) * 40}px`, textShadow: g > 0.01 ? `0 0 ${(30 * g).toFixed(1)}px ${lead}99, 0 0 ${(90 * g).toFixed(1)}px ${lead}55` : undefined }}>{a.w.map((w) => cl(w.text)).join(" ")}</span>
          </div>
        );
      })()}
      {a && a.sub.length > 0 && (
        <div style={{ position: "absolute", left: 200, top: Y0 + aSlot * H + 136, fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 40, color: soft }}>
          {a.sub.map((w, j) => <span key={j} style={{ opacity: r(t, w.at - 0.05, w.at + 0.2, 0, 1, lin) }}>{(j ? " " : "") + w.text.replace(/[.,?]$/, "")}</span>)}
        </div>
      )}
    </>
  );
};

export const SCENES: Record<Scene2["type"], React.FC<P>> = { typo: Typo, ledger: Ledger, band: Band, plane: Plane, rank: Rank };
export { bgColor, K };
