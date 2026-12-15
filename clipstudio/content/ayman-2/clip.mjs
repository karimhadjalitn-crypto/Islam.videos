// Redner-Clip ayman-2 (Stil v2). Woerter/Zeiten aus words.json (faster-whisper medium.en); alles andere hier von Hand.
// Zahlen in den Szenen sind Wort-Indizes im Transkript (Quellzeit). Woerter ausserhalb der Segmente fallen weg.
export const clip = {
  version: 2,
  core: false, // altes Layout (vor der Zentral-Regel vom 2026-12-15), damit der gelieferte Clip reproduzierbar bleibt
  slug: "ayman-2",
  speaker: "Akhi Ayman",
  source: "Akhi Ayman",
  input: "/root/.claude/uploads/a6e69dfb-aa31-54a4-a0aa-fc543327a6a7/d7477b36-Change_Your_Life_Before_Its_Too_Late_-_Akhi_Ayman.mov",
  // Quellzeiten in s. Weggelassen: 14,5-16,85 ("People are be just just", Stotterer) und 28,0-37,1
  // ("Don't tell me about following the companions ... chef up your own mum": Slang fuer Erstechen, schlecht verstaendlich; Entscheidung Karim).
  segments: [[0, 14.5], [16.85, 28.0], [37.1, 42.0]],
  lead: "#2340D8", // Leitfarbe dieses Videos: Kobaltblau
  replace: { 7: "lā ilāha", 8: "illā", 9: "Allāh" },
  scenes: [
    {
      type: "typo", start: 0, bg: "light", speaker: "frame", name: true,
      block: { x: 96, y: 800, lines: [{ w: [0, 1], size: "s" }, { w: [2], size: "xl", lead: true }, { w: [3, 4, 5, 6], size: "s" }] },
      arabic: { at: 7, text: "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ", y: 1165, size: 120, translit: [7, 8, 9] },
    },
    { type: "typo", start: 10, bg: "lead", block: { x: 96, y: 700, lines: [{ w: [10, 11, 12], size: "m" }, { w: [13], size: "xxl" }, { w: [14], size: "m", indent: 520 }] } },
    {
      type: "ledger", start: 15, bg: "light", speaker: "small", header: [15, 16, 17, 18, 19],
      rows: [{ w: [20], icon: "bottle" }, { w: [24, 25], icon: "car" }, { w: [28, 29, 30], icon: "pill" }, { w: [33, 34], icon: "syringe" }],
    },
    { type: "band", start: 40, bg: "dark", speaker: "band", chunks: [[40, 41, 42], [43, 44, 45], [46, 47, 48, 49], [50, 51, 52, 53], [54, 55, 56]], keys: [52, 53], numeral: { at: 47, text: "16" } },
    { type: "typo", start: 57, bg: "light", speaker: "tv", block: { x: 96, y: 1010, lines: [{ w: [57, 58, 59, 60, 61], size: "s" }, { w: [62], size: "xl", lead: true }, { w: [63, 64, 65, 66, 67], size: "s", indent: 300 }] } },
    { type: "typo", start: 87, bg: "lead", block: { x: 96, y: 720, lines: [{ w: [87, 88, 89], size: "m" }, { w: [90], size: "xxl" }, { w: [91], size: "m", indent: 560 }] } },
    {
      type: "plane", start: 92, bg: "lead", rowsFrom: 2, strikeAt: 95,
      block: { x: 96, y: 330, lines: [{ w: [92, 93, 94, 95], size: "m" }, { w: [96, 97, 98], size: "s" }, { w: [99], size: "xl" }] },
      arabic: { at: 99, text: "أُمَّة", x: 96, y: 560, size: 140, align: "right" },
    },
  ],
  claims: [
    { text: "Menschen sterben fuer nichts anderes als lā ilāha illā Allāh.", kind: "Aussage des Redners (allgemein, keine Zitatangabe)", status: "markiert" },
    { text: "\"Vor zwei Tagen\" habe ein 16-Jaehriger in UK seine Mutter getoetet.", kind: "Aussage des Redners zum Zeitpunkt des Vortrags; Fall nicht ueberprueft, \"vor zwei Tagen\" bezieht sich auf das Vortragsdatum", status: "markiert (Karim hat entschieden, den Satz drinzulassen)" },
  ],
};
