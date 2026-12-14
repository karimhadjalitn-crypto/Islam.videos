// Stil v2: eine Leitfarbe pro Video (aus dem Zeitplan) + Off-White, Tinte, Nachtblau. Eine Grotesk-Familie (Inter Tight).
export const K = { light: "#F1F0EB", ink: "#101522", dark: "#0B111C", white: "#FFFFFF" };
export const FONT = '"Inter Tight", sans-serif';
export const ARABIC = '"Amiri Quran", serif';
export type Bg = "light" | "lead" | "dark";
export const bgColor = (bg: Bg, lead: string) => (bg === "light" ? K.light : bg === "dark" ? K.dark : lead);
export const fg = (bg: Bg) => (bg === "light" ? K.ink : K.white);
// Schriftgroessen: s = Fuellwoerter, m = Satzteile, l/xl/xxl = Schluesselwoerter (fett-kursiv)
export const SIZE = {
  s: { px: 50, weight: 500, italic: false, ls: -0.5 },
  m: { px: 96, weight: 700, italic: false, ls: -2.5 },
  l: { px: 170, weight: 800, italic: true, ls: -5 },
  xl: { px: 230, weight: 800, italic: true, ls: -8 },
  xxl: { px: 300, weight: 800, italic: true, ls: -11 },
} as const;
export type SizeKey = keyof typeof SIZE;
export const MAXW = 888; // nutzbare Breite (x 96 bis 984)
// Grosse Woerter passend machen (Naeherung: mittlere Zeichenbreite 0,56 em bei 800 kursiv)
export const fitPx = (text: string, size: SizeKey, maxW = MAXW) => {
  const S = SIZE[size];
  if (size === "s" || size === "m") return S.px;
  return Math.min(S.px, Math.floor(maxW / (Math.max(3, text.length) * 0.56)));
};
export const clean = (t: string) => t.replace(/[.,;:!]+$/, "");
