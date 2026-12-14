// Szenentypen fuer Redner-Clips. Jede Szene bekommt die absolute Zeit t (Sekunden) und ihre Daten aus timeline.json.
import React from "react";
import { C, F, SAFE } from "./theme";
import { r, pop, blur, ease, back, inOut, lin, hash } from "./lib";

export type Wd = { text: string; at: number; key?: boolean };
export type Shot = { type: string; from: number; to: number; first?: boolean; last?: boolean; [k: string]: unknown };

const Abs: React.FC<{ y: number; h?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, h, children, style }) => (
  <div style={{ position: "absolute", left: SAFE.x, width: SAFE.w, top: y, height: h, display: "flex", flexDirection: "column", alignItems: "center", ...style }}>{children}</div>
);

// Woerter einer Zeile, jedes springt zu seiner Zeit herein
export const Row: React.FC<{ t: number; words: Wd[]; size: number; serif?: boolean; color?: string; keyColor?: string; slam?: boolean; upper?: boolean; weight?: number; gap?: number; lh?: number; accent: string }> = ({ t, words, size, serif, color = C.text, keyColor, slam, upper = true, weight, gap = 0.26, lh = 1.02, accent }) => (
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: `${gap}em`, fontSize: size, lineHeight: lh, fontFamily: serif ? F.serif : F.display, fontWeight: weight ?? (serif ? 700 : 900), fontStyle: serif ? "italic" : "normal", letterSpacing: serif ? 0 : size * 0.01, textAlign: "center" }}>
    {words.map((w, i) => (
      <span key={i} style={{ display: "inline-block", color: w.key ? keyColor ?? accent : color, ...pop(t, w.at, { slam }) }}>{upper ? w.text.toUpperCase() : w.text}</span>
    ))}
  </div>
);

export const ShotFrame: React.FC<{ t: number; s: Shot; zoom?: number; children: React.ReactNode }> = ({ t, s, zoom = 0.05, children }) => {
  const ein = s.first ? 1 : r(t, s.from, s.from + 0.35);
  const eout = s.last ? 0 : r(t, s.to - 0.28, s.to, 0, 1, inOut);
  const sc = (0.92 + 0.08 * ein) * (1 + 0.14 * eout) * (1 + zoom * r(t, s.from, s.to, 0, 1, lin));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: ein * (1 - eout), scale: String(sc), filter: blur(eout * 16 + (1 - ein) * 12), transformOrigin: "50% 45%" }}>
      {children}
    </div>
  );
};

const Underline: React.FC<{ t: number; at: number; accent: string; w?: number }> = ({ t, at, accent, w = 360 }) => (
  <div style={{ width: w, height: 7, borderRadius: 4, background: accent, transformOrigin: "50% 50%", scale: `${r(t, at + 0.12, at + 0.5)} 1`, boxShadow: "none" }} />
);

// 1) Hook: Redner gross oben, darunter gestapelte Woerter
export const Hook: React.FC<{ t: number; s: Shot; accent: string }> = ({ t, s, accent }) => {
  const lines = s.lines as { words: Wd[]; size: number; key?: boolean }[];
  return (
    <ShotFrame t={t} s={s} zoom={0.04}>
      <Abs y={790}>
        {lines.map((l, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Row t={t} words={l.words} size={l.size} serif={l.key} color={l.key ? accent : C.text} accent={accent} slam={l.key} upper={!l.key} />
            {l.key && <Underline t={t} at={l.words[0].at} accent={accent} />}
          </div>
        ))}
      </Abs>
    </ShotFrame>
  );
};

// 2) Grosses Schluesselwort mit "Wettlauf"-Balken (jeder will hoeher sein)
export const Better: React.FC<{ t: number; s: Shot; accent: string }> = ({ t, s, accent }) => {
  const big = s.big as Wd;
  const H0 = [300, 420, 250];
  return (
    <ShotFrame t={t} s={s}>
      <Abs y={430}><Row t={t} words={s.top as Wd[]} size={62} accent={accent} /></Abs>
      <Abs y={505}>
        <div style={{ fontFamily: F.serif, fontStyle: "italic", fontWeight: 700, fontSize: 270, lineHeight: 1, color: accent, ...pop(t, big.at, { slam: true }) }}>{big.text.replace(/[.,]$/, "")}</div>
      </Abs>
      <Abs y={800}><Row t={t} words={s.bottom as Wd[]} size={62} accent={accent} /></Abs>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1000, height: 440, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 44 }}>
        {H0.map((h0, i) => {
          const g = r(t, big.at + 0.05 + i * 0.09, big.at + 0.6 + i * 0.09, 0, 1, back);
          const race = g * Math.sin((t - big.at) * 7 + i * 2.1) * 46;
          const h = Math.max(4, g * h0 + race);
          const top = i === 1;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <svg width={60} height={36} style={{ opacity: g }}><path d="M6 32 L30 8 L54 32" fill="none" stroke={top ? accent : C.indigo} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={top ? 1 : 0.6} /></svg>
              <div style={{ width: 150, height: h, borderRadius: "22px 22px 6px 6px", background: top ? `linear-gradient(180deg, ${C.mint}, ${accent})` : `linear-gradient(180deg, ${C.indigo}AA, ${C.indigo}22)`, boxShadow: top ? `0 20px 40px ${accent}44` : "none" }} />
            </div>
          );
        })}
      </div>
    </ShotFrame>
  );
};

// 3) "Look around you": Woerter, dann ein geneigtes Kachel-Raster, Kacheln drehen sich zu ihren Woertern herein
type Tile = { at: number; label: string; swatch?: [string, string]; ink?: string; icon?: string };
const Globe: React.FC<{ t: number; accent: string }> = ({ t, accent: _a }) => { const accent = C.mint; return (
  <svg width={190} height={190} viewBox="-100 -100 200 200">
    <circle r={86} fill="none" stroke={accent} strokeWidth={5} />
    {[0, 1, 2].map((i) => { const k = ((t * 0.35 + i / 3) % 1); return <ellipse key={i} rx={Math.abs(Math.cos(k * Math.PI)) * 86} ry={86} fill="none" stroke={accent} strokeWidth={3} opacity={0.75} />; })}
    {[-45, 0, 45].map((y) => <line key={y} x1={-Math.sqrt(86 * 86 - y * y)} x2={Math.sqrt(86 * 86 - y * y)} y1={y} y2={y} stroke={accent} strokeWidth={3} opacity={0.6} />)}
  </svg>
); };
export const Bento: React.FC<{ t: number; s: Shot; accent: string }> = ({ t, s, accent }) => {
  const intro = s.intro as Wd[];
  const tiles = s.tiles as Tile[];
  const T0 = s.tilesAt as number;
  const head = r(t, T0 - 0.25, T0 + 0.45, 0, 1, inOut);
  const land = r(t, T0 - 0.1, T0 + 0.9, 0, 1, ease);
  const active = tiles.reduce((a, x, i) => (t >= x.at - 0.05 ? i : a), -1);
  // Kamera: auf die zuletzt erschienene Kachel schwenken
  const pos = (i: number) => [(i % 2 === 0 ? -1 : 1) * 196, (i < 2 ? -1 : 1) * 196];
  let px = 0, py = 0;
  tiles.forEach((x, i) => { const k = r(t, x.at - 0.1, x.at + 0.6, 0, 1, inOut); const [a, b] = pos(i); const [pa, pb] = i ? pos(i - 1) : [0, 0]; px += (a - (i ? pa : 0)) * k * 0.32; py += (b - (i ? pb : 0)) * k * 0.32; });
  const rx = 58 - 34 * land;
  const ry = -12 + 20 * r(t, T0, s.to, 0, 1, lin);
  return (
    <ShotFrame t={t} s={s} zoom={0.03}>
      {/* Intro-Woerter, die danach zur Ueberschrift schrumpfen */}
      <div style={{ position: "absolute", left: 0, width: 1080, top: 560 - 300 * head, display: "flex", flexDirection: "column", alignItems: "center", scale: String(1 - 0.58 * head), transformOrigin: "50% 0%" }}>
        {intro.map((w, i) => (
          <div key={i} style={{ fontFamily: F.display, fontWeight: 900, fontSize: 168, lineHeight: 1, letterSpacing: 2, color: i === intro.length - 1 ? accent : C.text, ...pop(t, w.at, { slam: true, scale: 1.8 }) }}>{w.text.replace(/[.,]$/, "").toUpperCase()}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, perspective: 1700, opacity: r(t, T0 - 0.2, T0 + 0.3) }}>
        <div style={{ position: "absolute", left: 540 - 380, top: 905 - 380, width: 760, height: 760, transformStyle: "preserve-3d", transform: `translate(${-px}px, ${-py}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(-5deg)` }}>
          {[0, 1, 2, 3].map((i) => {
            const x = tiles[i];
            const [a, b] = pos(i);
            const k = x ? r(t, x.at - 0.06, x.at + 0.45, 0, 1, back) : 0;
            const on = i === active;
            return (
              <div key={i} style={{ position: "absolute", left: 380 + a - 180, top: 380 + b - 180, width: 360, height: 360 }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 38, border: "2px dashed rgba(14,26,36,0.16)" }} />
                {x && (
                  <div style={{ position: "absolute", inset: 0, borderRadius: 38, overflow: "hidden", opacity: r(t, x.at - 0.06, x.at + 0.1, 0, 1, lin), transform: `rotateY(${(1 - k) * 95}deg) scale(${0.8 + 0.2 * k})`, background: x.swatch ? `linear-gradient(145deg, ${x.swatch[0]}, ${x.swatch[1]})` : `linear-gradient(145deg, #27307A, ${C.indigo})`, boxShadow: on ? `0 0 0 5px ${C.mint}, 0 24px 60px ${accent}55` : "0 20px 50px rgba(14,26,36,0.25)" }}>
                    <div style={{ position: "absolute", left: 28, top: 24, fontFamily: F.display, fontWeight: 700, fontSize: 24, color: x.ink ?? C.text, opacity: 0.6 }}>{String(i + 1).padStart(2, "0")}</div>
                    {x.icon === "globe" && <div style={{ position: "absolute", left: 85, top: 62 }}><Globe t={t} accent={accent} /></div>}
                    <div style={{ position: "absolute", left: 28, right: 20, bottom: 26, fontFamily: F.display, fontWeight: 900, fontSize: 34, lineHeight: 1.05, letterSpacing: 1.5, color: x.ink ?? C.text }}>{x.label}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </ShotFrame>
  );
};

// 4) Vereint: Kreise drehen sich zur Mitte, verschmelzen, ein goldener Ring mit dem Wort, darunter das Glaubensbekenntnis
export const United: React.FC<{ t: number; s: Shot; accent: string }> = ({ t, s, accent }) => {
  const key = s.key as Wd;
  const colors = s.colors as string[];
  const A = s.arabicAt as number;
  const conv = r(t, s.from + 0.6, key.at, 0, 1, inOut);
  const merged = r(t, key.at - 0.05, key.at + 0.25, 0, 1, lin);
  const ring = r(t, key.at, key.at + 0.6, 0, 1, ease);
  const CX = 540, CY = 860;
  return (
    <ShotFrame t={t} s={s} zoom={0.04}>
      <Abs y={280}><Row t={t} words={s.head as Wd[]} size={66} accent={accent} /></Abs>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {colors.map((c, i) => {
          const ang = (i / colors.length) * Math.PI * 2 + Math.PI / 4 + conv * Math.PI * 1.2;
          const d = 230 * (1 - conv);
          const appear = r(t, s.from + 0.1 + i * 0.08, s.from + 0.5 + i * 0.08, 0, 1, back);
          return <circle key={i} cx={CX + Math.cos(ang) * d} cy={CY + Math.sin(ang) * d} r={(110 + 40 * conv) * appear} fill={c} opacity={0.92 * (1 - merged)} />;
        })}
        {[0, 1].map((k) => { const w = r(t, key.at + k * 0.18, key.at + 1.1 + k * 0.18, 0, 1, lin); return w > 0 && w < 1 ? <circle key={k} cx={CX} cy={CY} r={250 + 380 * w} fill="none" stroke={C.indigo} strokeWidth={6 * (1 - w)} opacity={1 - w} /> : null; })}
        <circle cx={CX} cy={CY} r={250} fill="none" stroke={accent} strokeWidth={5} strokeDasharray={1571} strokeDashoffset={1571 * (1 - ring)} transform={`rotate(-90 ${CX} ${CY})`} />
        {Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2 + t * 0.15; return <line key={i} x1={CX + Math.cos(a) * 278} y1={CY + Math.sin(a) * 278} x2={CX + Math.cos(a) * (300 + 16 * (i % 2))} y2={CY + Math.sin(a) * (300 + 16 * (i % 2))} stroke={C.indigo} strokeWidth={3} opacity={0.5 * ring} />; })}
      </svg>
      <div style={{ position: "absolute", left: 0, width: 1080, top: CY - 95, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: F.serif, fontStyle: "italic", fontWeight: 700, fontSize: 168, lineHeight: 1, color: accent, ...pop(t, key.at, { slam: true }) }}>{key.text.replace(/[.,]$/, "")}</div>
      </div>
      <div dir="rtl" lang="ar" style={{ position: "absolute", left: SAFE.x, width: SAFE.w, top: 1150, textAlign: "center", fontFamily: F.arabic, fontSize: 74, lineHeight: 1.6, color: C.text, clipPath: `inset(-40% 0 -40% ${(1 - r(t, A - 0.05, A + 1.2, 0, 1, inOut)) * 100}%)` }}>{s.arabic as string}</div>
    </ShotFrame>
  );
};

// 5) Redner wieder gross; Begriffe fliegen als Kapseln herein, das grosse Wort wird durchgestrichen
export const Chips: React.FC<{ t: number; s: Shot; accent: string }> = ({ t, s, accent }) => {
  const chips = s.chips as { at: number; label: string }[];
  const big = s.big as Wd;
  const S = s.strikeAt as number;
  const out = r(t, S, S + 0.5, 0, 1, inOut);
  const dirs = [[-700, 0], [700, 0], [0, 400]];
  const shake = t > S && t < S + 0.4 ? (hash(Math.floor(t * 30)) - 0.5) * 18 * (1 - (t - S) / 0.4) : 0;
  return (
    <ShotFrame t={t} s={s} zoom={0.03}>
      <div style={{ translate: `${shake}px 0px`, position: "absolute", inset: 0 }}>
        {chips.map((c, i) => {
          const k = r(t, c.at - 0.08, c.at + 0.35, 0, 1, back);
          const [dx, dy] = dirs[i % 3];
          return (
            <div key={i} style={{ position: "absolute", left: 0, width: 1080, top: 764 + i * 88, display: "flex", justifyContent: "center", opacity: Math.min(1, k * 3) * (1 - out), translate: `${(1 - k) * dx + out * (i % 2 ? 900 : -900)}px ${(1 - k) * dy}px`, rotate: `${out * (i % 2 ? 14 : -14)}deg`, filter: blur(out * 10) }}>
              <div style={{ padding: "12px 34px", borderRadius: 999, border: `3px solid ${accent}`, background: `${C.mint}33`, fontFamily: F.display, fontWeight: 900, fontSize: 40, letterSpacing: 4, color: C.text }}>{c.label}</div>
            </div>
          );
        })}
        <Abs y={1055}><Row t={t} words={s.lead as Wd[]} size={50} accent={accent} /></Abs>
        <div style={{ position: "absolute", left: 0, width: 1080, top: 1105, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", ...pop(t, big.at, { slam: true }) }}>
            <div style={{ fontFamily: F.serif, fontStyle: "italic", fontWeight: 700, fontSize: 200, lineHeight: 1.05, color: accent, opacity: 1 - 0.45 * out }}>{big.text.replace(/[.,]$/, "")}</div>
            <div style={{ position: "absolute", left: -20, right: -20, top: "52%", height: 12, borderRadius: 6, background: C.text, rotate: "-5deg", transformOrigin: "0% 50%", scale: `${r(t, S, S + 0.25, 0, 1, ease)} 1`, boxShadow: "none" }} />
          </div>
        </div>
        <Abs y={1345}><Row t={t} words={s.tail as Wd[]} size={40} weight={800} accent={accent} /></Abs>
      </div>
    </ShotFrame>
  );
};

// 6) Aufbau und Einschlag: Redner kippt weg, Woerter knallen herein, Wellen, Bildschirm bebt
export const Impact: React.FC<{ t: number; s: Shot; accent: string }> = ({ t, s, accent }) => {
  const hits = s.hits as Wd[];
  const lead = s.lead as Wd[];
  let shake = 0;
  hits.forEach((h, i) => { if (i > 0 && t > h.at) shake += 22 * Math.exp(-(t - h.at) * 7) / i; });
  const sx = (hash(Math.floor(t * 30)) - 0.5) * shake, sy = (hash(Math.floor(t * 30) + 7) - 0.5) * shake;
  const flash = hits[1] ? Math.max(0, 0.12 * (1 - (t - hits[1].at) / 0.3)) * (t >= hits[1].at ? 1 : 0) : 0;
  const big = hits[0];
  const slams = hits.slice(1);
  const leadOut = r(t, big.at - 0.1, big.at + 0.25, 0, 1, inOut);
  return (
    <ShotFrame t={t} s={s} zoom={0.06}>
      <div style={{ position: "absolute", inset: 0, translate: `${sx}px ${sy}px` }}>
        <div style={{ opacity: 1 - leadOut, translate: `0px ${-leadOut * 60}px`, position: "absolute", inset: 0 }}>
          <Abs y={290}><Row t={t} words={lead} size={58} accent={accent} /></Abs>
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {slams.flatMap((h, i) => [0, 1].map((k) => { const w = r(t, h.at + k * 0.12, h.at + 0.9 + k * 0.12, 0, 1, ease); return w > 0 && w < 1 ? <circle key={`${i}${k}`} cx={540} cy={930} r={120 + 620 * w} fill="none" stroke={k ? C.indigo : accent} strokeWidth={8 * (1 - w)} opacity={0.9 * (1 - w)} /> : null; }))}
        </svg>
        <Abs y={430}>
          <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 120, letterSpacing: 6, color: C.text, ...pop(t, big.at, { slam: true, scale: 1.8 }) }}>{big.text.toUpperCase()}</div>
        </Abs>
        <Abs y={590}>
          {slams.map((h, i) => (
            <div key={i} style={{ fontFamily: F.display, fontWeight: 900, fontSize: 236, lineHeight: 0.98, letterSpacing: 4, color: i === 0 ? accent : i === 1 ? C.indigo : C.text, ...pop(t, h.at, { slam: true, scale: 3 }) }}>{h.text.replace(/[.,]$/, "").toUpperCase()}</div>
          ))}
        </Abs>
      </div>
      <div style={{ position: "absolute", inset: 0, background: C.mint, opacity: flash }} />
    </ShotFrame>
  );
};

// Kleine Untertitelzeile (fuer Szenen, deren grosse Woerter nicht der volle Wortlaut sind)
export const Subs: React.FC<{ t: number; subs: { from: number; to: number; words: Wd[] }[]; accent: string }> = ({ t, subs, accent }) => {
  const c = subs.find((x) => t >= x.from && t < x.to);
  if (!c) return null;
  const e = r(t, c.from, c.from + 0.15) * (1 - r(t, c.to - 0.12, c.to));
  return (
    <div style={{ position: "absolute", left: SAFE.x, width: SAFE.w, top: 1372, display: "flex", justifyContent: "center", opacity: e }}>
      <div style={{ padding: "10px 22px", borderRadius: 14, background: "rgba(255,255,255,0.72)", fontFamily: F.display, fontWeight: 700, fontSize: 36, lineHeight: 1.25, textAlign: "center", color: C.text }}>
        {c.words.map((w, i) => <span key={i} style={{ color: t >= w.at ? (w.key ? accent : C.text) : "rgba(14,26,36,0.38)" }}>{w.text}{i < c.words.length - 1 ? " " : ""}</span>)}
      </div>
    </div>
  );
};
void ease;
