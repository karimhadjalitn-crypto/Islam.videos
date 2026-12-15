// VORSCHAU (nur Standbilder): ayman-4 im neuen schwarzen Look (Karim, 2026-12-15). Kein Video, nicht ausgeliefert.
import { clip as base } from "../ayman-4/clip.mjs";
export const clip = {
  ...base, slug: "ayman-4b", look: "black", lead: "#FF2B2B", leadDeep: "#FF2B2B",
  scenes: [
    { type: "typo", start: 0, bg: "dark", speaker: "frame", name: true,
      block: { x: 96, y: 980, lines: [{ w: [0], size: "xl", lead: true }, { w: [1, 2, 3], size: "m" }] } },
    { type: "typo", start: 4, bg: "dark", speaker: "frame",
      block: { x: 96, y: 920, lines: [{ w: [4, 5, 6], size: "s" }, { w: [7, 8], size: "m" }, { w: [9, 10, 11], size: "s" }, { w: [12], size: "xxl", lead: true }] } },
    { type: "typo", start: 13, bg: "dark", speaker: "frame",
      icons: [{ name: "vape", w: [13] }, { name: "leaf", w: [16] }, { name: "bed", w: [20] }, { name: "flame", w: [32], lead: true }] },
    { type: "typo", start: 109, bg: "dark", speaker: "frame", block: { x: 96, y: 940, lines: [{ w: [109, 110, 111, 112, 113, 114], size: "m" }, { w: [115, 116], size: "xl" }] } },
    { type: "typo", start: 117, bg: "dark", speaker: "frame", block: { x: 96, y: 940, lines: [{ w: [117, 118, 119, 120, 121], size: "m" }, { w: [122], size: "xl" }] } },
    { type: "typo", start: 123, bg: "dark", speaker: "frame", block: { x: 96, y: 940, lines: [{ w: [123, 124, 125], size: "m" }] } },
    { type: "typo", start: 126, bg: "dark", speaker: "frame", icons: [{ name: "crown", w: [128], lead: true }] },
    { type: "typo", start: 133, bg: "dark", speaker: "frame",
      block: { x: 96, y: 900, lines: [{ w: [133, 134, 135], size: "m" }, { w: [136, 137, 138], size: "m" }] },
      arabic: { at: 133, text: "فَقَالَ أَنَا۠ رَبُّكُمُ ٱلْأَعْلَىٰ", y: 1200, size: 96, label: "Firʿawn · an-Nāziʿāt 79:24" } },
    { type: "typo", start: 140, bg: "dark", speaker: "frame", block: { x: 96, y: 940, lines: [{ w: [140, 141, 143], size: "m" }, { w: [144, 145, 146, 147, 148], size: "s" }, { w: [149], size: "xl", lead: true }] } },
  ],
};
