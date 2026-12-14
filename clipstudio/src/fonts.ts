import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF";
const face = (family: string, file: string, weight: string, style: "normal" | "italic", unicodeRange?: string) =>
  loadFont({ family, url: staticFile(`fonts/${file}.woff2`), weight, style, unicodeRange });
const pair = (family: string, base: string, w: string, s: "normal" | "italic") => [
  face(family, `${base}-latin-${w}-${s}`, w, s, LATIN),
  face(family, `${base}-latin-ext-${w}-${s}`, w, s, EXT),
];

export const fontsReady = Promise.all([
  face("Amiri Quran", "amiri-quran-arabic-400-normal", "400", "normal"),
  ...["500", "700", "800", "900"].flatMap((w) => pair("Inter", "inter", w, "normal")),
  ...["400", "500", "700", "800"].flatMap((w) => [...pair("Inter Tight", "inter-tight", w, "normal"), ...pair("Inter Tight", "inter-tight", w, "italic")]),
  ...pair("Cormorant Garamond", "cormorant-garamond", "600", "normal"),
  ...["500", "600", "700"].flatMap((w) => pair("Cormorant Garamond", "cormorant-garamond", w, "italic")),
]);
