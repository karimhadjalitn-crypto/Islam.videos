// Redner-Clip ayman-5 (schwarzer Look, Kern-Layout, Redner-Fenster mit Lichtschein). Woerter aus words.json (faster-whisper medium.en; small.en in words-small.json).
// Karim (2026-12-16): ab jetzt nicht zu viel rausschneiden, nur wenn noetig. Darum: ganzer Inhalt drin, nur lange Pausen (>0,9 s) gekuerzt.
// Startzeiten nach Pegel korrigiert: 90 "but" (40,45), 124 "in" (51,35), 137 "because" (55,85).
// Unsicher im Ton (zwei Whisper-Modelle hoeren Verschiedenes): 26-27 ("no bro"/"Manobo"), 144 ("money"? "man"/"mind"), 145-147 ("how he"/"How do you").
// Diese Woerter werden nicht als Text gezeigt.
export const clip = {
  version: 2,
  look: "black",
  slug: "ayman-5",
  speaker: "Akhi Ayman",
  source: "Akhi Ayman",
  input: "/root/.claude/uploads/a6e69dfb-aa31-54a4-a0aa-fc543327a6a7/8813d46b-Change_Your_Life_Before_Its_Too_Late_-_Akhi_Ayman.mov",
  // Gekuerzte Pausen: 4,40-5,50 | 6,45-6,95 | 23,98-24,45 | 32,05-33,80 | 39,10-40,30 | 49,70-51,20 | 54,30-55,65
  segments: [[0, 4.4], [5.5, 6.45], [6.95, 23.98], [24.45, 32.05], [33.8, 39.1], [40.3, 49.7], [51.2, 54.3], [55.65, 58.05]],
  lead: "#22E07A", // Gruen (Spenden, Freund Allahs), nur selten
  leadDeep: "#22E07A",
  replace: { 2: "millionaires", 10: "Wallāhi.", 31: "Wal-ḥamdulillāh.", 62: "masjid", 83: "family", 88: "millionaire.", 104: "dunya", 110: "dunya.", 133: "subḥānahu", 135: "taʿālā", 136: "", 148: "spends", 149: "it." },
  hook: {
    context: "Ja: 'I know millionaires ... and they shop in Primark' steht in den ersten 4 s, das Thema (Reichtum vs. Aussehen) ist sofort klar.",
    lean: "Widerspruch Millionaer / Primark macht neugierig, warum.",
    payoffAt: "ca. 14-34 s: er gibt als Erster fuer Allah, die Masjid und seine Familie.",
    snapback: "Wechsel zu uns (ab ca. 37 s): wir schauen herab ('look what he's wearing') -> in Wahrheit koennte er ein Freund Allahs sein.",
  },
  scenes: [
    { type: "typo", start: 0, bg: "dark", speaker: "frame", name: true,
      block: { x: 96, y: 1185, lines: [{ w: [0, 1], size: "m" }, { w: [2], size: "xl", lead: true }] } },
    { type: "typo", start: 5, bg: "dark", speaker: "frame", icons: [{ name: "bag", w: [9] }] },
    { type: "typo", start: 10, bg: "dark", speaker: "frame", block: { x: 96, y: 1160, lines: [{ w: [10], size: "xl" }] } },
    { type: "typo", start: 11, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1130, lines: [{ w: [11, 12, 13, 14, 15, 16], size: "s" }, { w: [19, 20, 21, 22, 23], size: "m" }, { w: [24], size: "xl" }] } },
    { type: "typo", start: 28, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [28], size: "m" }, { w: [29, 30], size: "xl" }] } },
    { type: "typo", start: 31, bg: "dark", speaker: "frame", block: { x: 96, y: 1170, lines: [{ w: [31], size: "l" }] } },
    { type: "typo", start: 36, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1130, lines: [{ w: [39, 40], size: "m" }, { w: [41, 42, 43, 44, 45], size: "l" }, { w: [46, 47, 48, 49, 50], size: "s" }, { w: [51], size: "xl", lead: true }] } },
    { type: "typo", start: 52, bg: "dark", speaker: "frame", icons: [{ name: "masjid", w: [62] }] },
    // Icon-Szenen laufen bis zur naechsten Szene: Moschee/Haus muessen sichtbar bleiben, darum startet die Folgeszene spaeter.
    { type: "typo", start: 68, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1150, lines: [{ w: [68, 69, 70, 71, 72], size: "m" }, { w: [73], size: "xl", lead: true }] } },
    { type: "typo", start: 74, bg: "dark", speaker: "frame", icons: [{ name: "house", w: [83] }] },
    { type: "typo", start: 88, bg: "dark", speaker: "frame", icons: [{ name: "cash", w: [88] }] },
    { type: "typo", start: 90, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [90, 91], size: "s" }, { w: [94, 95, 96], size: "l" }] } },
    { type: "typo", start: 97, bg: "dark", speaker: "frame", block: { x: 96, y: 1140, lines: [{ w: [98, 99, 100, 101], size: "m" }, { w: [102, 103, 104], size: "xl" }] } },
    { type: "typo", start: 105, bg: "dark", speaker: "frame", block: { x: 96, y: 1140, lines: [{ w: [106, 107, 108], size: "m" }, { w: [109, 110], size: "xl" }] } },
    { type: "typo", start: 111, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1130, lines: [{ w: [111, 112, 113], size: "l" }, { w: [120, 121, 122, 123], size: "m" }] } },
    { type: "typo", start: 124, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1120, lines: [{ w: [124, 125], size: "s" }, { w: [126, 127, 128], size: "m" }, { w: [129, 130, 131, 132], size: "xl", lead: true }, { w: [133, 134, 135], size: "s" }] } },
    { type: "typo", start: 137, bg: "dark", speaker: "frame", block: { x: 96, y: 1160, lines: [{ w: [137, 138, 139, 140, 141], size: "m" }] } },
    { type: "typo", start: 145, bg: "dark", speaker: "frame", icons: [{ name: "cash", w: [148, 149] }] },
  ],
  verses: [],
  claims: [
    { text: "\"I know millionaires ... they shop in Primark\"", kind: "Erzaehlung des Redners (eigene Erfahrung)", status: "markiert" },
    { text: "\"in reality this could be a friend of Allah\"", kind: "vorsichtig formuliert (\"could be\"), keine Behauptung ueber eine bestimmte Person", status: "markiert" },
  ],
};
