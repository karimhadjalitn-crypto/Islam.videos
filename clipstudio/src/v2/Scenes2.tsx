// Szenen in Stil v2. Jede Szene: eine Idee, 1-2 Bewegungen, harter Schnitt zur naechsten.
import React from "react";
import { K, FONT, ARABIC, Bg, bgColor, fg, MAXW } from "./theme2";
import { TypoBlock, Subs2, Word, Wd2, Line } from "./Type2";
import { Speaker2, Mode } from "./Speaker2";
import { LineIcon } from "./Icons2";
import { r, lin, inOut } from "../lib";

export type Scene2 = {
  type: "typo" | "ledger" | "band" | "plane"; from: number; to: number; bg: Bg; speaker: Mode; name?: boolean;
  block?: { x: number; y: number; lines: Line[] };
  arabic?: { at: number; text: string; y: number; x?: number; size: number; align?: "left" | "right"; translit?: Wd2[] };
  header?: Wd2[]; rows?: { icon: string; w: Wd2[] }[]; chunks?: { w: Wd2[]; keys: number[] }[];
  numeral?: { text: string; at: number }; strikeAt?: number;
};
type P = { t: number; s: Scene2; lead: string; src: string; speakerName: string };
const softOf = (bg: Bg) => (bg === "light" ? "rgba(16,21,34,0.72)" : "rgba(255,255,255,0.78)");

const Arabic: React.FC<{ t: number; a: NonNullable<Scene2["arabic"]>; color: string; soft: string }> = ({ t, a, color, soft }) => {
  const k = r(t, a.at - 0.05, a.at + 0.9, 0, 1, inOut);
  const right = (a.align ?? "right") === "right";
  return (
    <div style={{ position: "absolute", left: a.x ?? 96, width: MAXW, top: a.y, textAlign: right ? "right" : "left" }}>
      <div dir="rtl" lang="ar" style={{ display: "inline-block", fontFamily: ARABIC, fontSize: a.size, lineHeight: 1.7, color, clipPath: `inset(-30% 0 -30% ${(1 - k) * 100}%)` }}>{a.text}</div>
      {a.translit && <div style={{ marginTop: 26, fontFamily: FONT, fontSize: 36 }}>{a.translit.map((w, j) => <React.Fragment key={j}>{j ? " " : null}<Word t={t} w={w} size="s" px={36} color={soft} /></React.Fragment>)}</div>}
    </div>
  );
};

const Typo: React.FC<P> = ({ t, s, lead, src, speakerName }) => {
  const ink = fg(s.bg), soft = softOf(s.bg);
  return (
    <>
      <Speaker2 t={t} mode={s.speaker} from={s.from} to={s.to} src={src} name={s.name ? speakerName : undefined} ink={ink} />
      {s.block && <TypoBlock t={t} {...s.block} ink={ink} lead={s.bg === "light" ? lead : ink} soft={soft} />}
      {s.arabic && <Arabic t={t} a={s.arabic} color={ink} soft={soft} />}
    </>
  );
};

// Liste: Zeile fuer Zeile, mit sich zeichnendem Symbol; die aktuelle Zeile voll, fruehere treten zurueck
const Ledger: React.FC<P> = ({ t, s, lead, src }) => {
  const ink = fg(s.bg), soft = softOf(s.bg);
  const rows = s.rows ?? [];
  const active = rows.reduce((a, row, i) => (t >= row.w[0].at - 0.06 ? i : a), -1);
  return (
    <>
      <Speaker2 t={t} mode={s.speaker} from={s.from} to={s.to} src={src} ink={ink} />
      <div style={{ position: "absolute", left: 572, top: 236, width: 412, fontFamily: FONT, fontSize: 44 }}>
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
      <Speaker2 t={t} mode={s.speaker} from={s.from} to={s.to} src={src} ink={ink} />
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

export const SCENES: Record<Scene2["type"], React.FC<P>> = { typo: Typo, ledger: Ledger, band: Band, plane: Plane };
export { bgColor, K };
