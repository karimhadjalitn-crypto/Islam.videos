import React from "react";
// Stil v2: eine Leitfarbe pro Video (aus dem Zeitplan) + Off-White, Tinte, Nachtblau. Eine Grotesk-Familie (Inter Tight).
export const K = { light: "#F1F0EB", ink: "#101522", dark: "#0B111C", white: "#FFFFFF", paper: "#E9E7E1", night: "#0A0E16", snow: "#EEF0F3" };
export const SERIF = '"Cormorant Garamond", serif'; // nur fuer kleine Beschriftungen (kursiv)
export const FONT = '"Inter Tight", sans-serif';
export const ARABIC = '"Amiri Quran", serif';
export type Bg = "light" | "lead" | "dark";
export const bgColor = (bg: Bg, lead: string) => (bg === "light" ? K.light : bg === "dark" ? K.dark : lead);
export const fg = (bg: Bg) => (bg === "light" ? K.ink : K.white);
// Grund als Verlauf statt Flachfarbe (dunkel: tiefes Blauschwarz mit hellerer Mitte; hell: nie reines Weiss, Randabfall)
export const bgFill = (bg: Bg, lead: string) =>
  bg === "light" ? "radial-gradient(120% 80% at 50% 38%, #F3F1EC 0%, #E6E3DC 55%, #CFCBC2 100%)"
  : bg === "dark" ? "radial-gradient(110% 75% at 50% 36%, #172133 0%, #0C111B 52%, #05070C 100%)"
  : lead;
// Schriftgroessen: s = Fuellwoerter, m = Satzteile, l/xl/xxl = Schluesselwoerter (fett-kursiv)
export const SIZE = {
  s: { px: 50, weight: 500, italic: false, ls: -0.5 },
  m: { px: 96, weight: 700, italic: false, ls: -2.5 },
  l: { px: 170, weight: 800, italic: true, ls: -5 },
  xl: { px: 230, weight: 800, italic: true, ls: -8 },
  xxl: { px: 300, weight: 800, italic: true, ls: -11 },
} as const;
export type SizeKey = keyof typeof SIZE;
// Zentral-Regel (Karim, 2026-12-15): TikTok legt oben, unten und rechts eigene Oberflaeche ueber das Bild. Alles Inhaltliche liegt im Kern
// x 140-850, y 270-1380 (aus Karims TikTok-Screenshot: Handy zeigt x 96-984 des Videos, rechts Icons ab x 864, unten Beschreibung ab y 1420, oben Leiste bis y 206); der Inhalt wird als Ganzes dorthin gesetzt (nur Position und Groesse, kein neuer Rand, keine Farbaenderung).
export const CORE = { x: 140, y: 270, s: 0.8, srcX: 96, srcY: 210 };
export const CoreCtx = React.createContext(false);
// Rahmen ums Rednerbild (Vorschau-Varianten): "line" duenne Linie, "gap" Linie mit Abstand, "thick" dicke Linie
export type RahmenStil = "line" | "gap" | "thick" | "ecken" | "glow" | "foto" | "rund" | "rundglow" | "leuchten";
export const RahmenCtx = React.createContext<RahmenStil | undefined>(undefined);
export const MAXW = 888; // nutzbare Breite (x 96 bis 984)
// Grosse Woerter passend machen (Naeherung: mittlere Zeichenbreite 0,56 em bei 800 kursiv)
export const fitPx = (text: string, size: SizeKey, maxW = MAXW) => {
  const S = SIZE[size];
  if (size === "s" || size === "m") return S.px;
  return Math.min(S.px, Math.floor(maxW / (Math.max(3, text.length) * 0.56)));
};
export const clean = (t: string) => t.replace(/[.,;:!]+$/, "");
