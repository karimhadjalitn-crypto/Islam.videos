export const W = 1080;
export const H = 1920;
export const FPS = 30;

// Sicherheitszonen fuer TikTok/Reels: oben Statusleiste/Reiter, unten Bildunterschrift/Kanalname, rechts Buttons.
export const SAFE = { top: 220, bottom: 440, left: 72, right: 156 };
export const CONTENT = {
  x: SAFE.left,
  y: SAFE.top,
  w: W - SAFE.left - SAFE.right,
  h: H - SAFE.top - SAFE.bottom,
};

export const colors = {
  bg: "#0B0B0D",
  text: "#F3EEE3",
};

export const fonts = {
  serif: '"Cormorant Garamond", serif',
  sans: "Inter, sans-serif",
  arabic: '"Amiri Quran", serif',
};

// Nur die Akzentfarbe wechselt je Video.
export const accents = { gold: "#C9A24B", red: "#C8302B", green: "#3FA37A" };
export type Accent = string;
