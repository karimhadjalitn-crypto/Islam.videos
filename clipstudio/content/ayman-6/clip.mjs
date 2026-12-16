// Redner-Clip ayman-6 (schwarzer Look, Redner-Fenster mit Lichtschein). Woerter: faster-whisper medium.en.
// Regeln: wenig rausschneiden (nur lange Pausen > 0,9 s gekuerzt) | hoechstens 2 Zeilen Text pro Block (Karim, 2026-12-16).
// Startzeiten nach Pegel korrigiert: 0 (0,32), 6 (2,95), 10 (5,5), 15 (7,85), 26 (13,0), 40 (18,05), 53 (22,55), 91 (37,35), 107 (43,25).
// Ende: Karim sagt, am Ende muss ein kleiner Teil raus -> Schluss nach "five daily prayers" (48,95); weg: "you know ..." (abgebrochener Satz).
// Unsicher im Ton, nicht als Text gezeigt: 25 "bro", 107 "mother" (Pegel dort fast still), 54 "of" (in "What of a religion").
export const clip = {
  version: 2,
  look: "black",
  slug: "ayman-6",
  speaker: "Akhi Ayman",
  source: "Akhi Ayman",
  input: "/root/.claude/uploads/a6e69dfb-aa31-54a4-a0aa-fc543327a6a7/16ccf941-Change_Your_Life_Before_Its_Too_Late_-_Akhi_Ayman.mov",
  // Gekuerzte Pausen: 1,95-2,8 | 4,55-5,35 | 7,08-7,7 | 11,68-12,86 | 16,7-17,9 | 21,58-22,4 | 36,24-37,22 | 42,7-43,2
  segments: [[0.3, 1.95], [2.8, 4.55], [5.35, 7.08], [7.7, 11.68], [12.86, 16.7], [17.9, 21.58], [22.4, 36.24], [37.22, 42.7], [43.2, 48.95]],
  lead: "#22E07A",
  leadDeep: "#22E07A",
  replace: { 5: "akhī?", 16: "insān", 19: "jinn", 24: "purpose", 29: "Allah", 30: "subḥānahu", 32: "taʿālā", 33: "", 42: "Allah", 43: "subḥānahu", 45: "taʿālā", 46: "", 56: "religion!", 68: "die", 72: "cheat", 84: "religion", 90: "code", 94: "code?", 111: "up!", 124: "prayers." },
  hook: {
    context: "Ja: 'Are we not forgetting ourselves? We've forgotten our identity' in den ersten 4 s.",
    lean: "Frage an den Zuschauer direkt (vergessen wir uns selbst?) -> man will wissen, welche Identitaet.",
    payoffAt: "ca. 6-15 s: Insan und Jinn wurden fuer einen Zweck erschaffen, Allah zu dienen (51:56).",
    snapback: "Wechsel ab ca. 18 s: der Islam als 'cheat code' fuer jeden Schritt, nicht GTA -> 'get your deeds up', fuenf Gebete.",
  },
  scenes: [
    { type: "typo", start: 0, bg: "dark", speaker: "frame", name: true,
      block: { x: 96, y: 1185, lines: [{ w: [0, 1, 2], size: "m" }, { w: [3, 4], size: "m" }] } },
    { type: "typo", start: 6, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [6, 7], size: "m" }, { w: [8, 9], size: "l", lead: true }] } },
    { type: "typo", start: 10, bg: "dark", speaker: "frame", block: { x: 96, y: 1160, lines: [{ w: [10, 11, 12, 13, 14], size: "m" }] } },
    { type: "typo", start: 15, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [16, 17, 18, 19], size: "m" }, { w: [20, 21], size: "l" }] } },
    { type: "typo", start: 22, bg: "dark", speaker: "frame", block: { x: 96, y: 1160, lines: [{ w: [22, 23, 24], size: "l", lead: true }] } },
    { type: "typo", start: 26, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1130, lines: [{ w: [27, 28, 29], size: "m", lead: true }] },
      arabic: { at: 28, text: "وَمَا خَلَقْتُ ٱلْجِنَّ وَٱلْإِنسَ إِلَّا لِيَعْبُدُونِ", y: 1340, size: 60, label: "adh-Dhāriyāt 51:56" } },
    { type: "typo", start: 34, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [34, 35, 36, 37, 38], size: "m" }, { w: [39], size: "xl" }] } },
    { type: "typo", start: 40, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [40, 41, 42], size: "l" }, { w: [47, 48, 49, 50, 51, 52], size: "s" }] } },
    { type: "typo", start: 53, bg: "dark", speaker: "frame", block: { x: 96, y: 1160, lines: [{ w: [53, 55, 56], size: "l" }] } },
    { type: "typo", start: 57, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [57, 58, 59], size: "m" }, { w: [60, 61, 62], size: "l" }] } },
    { type: "typo", start: 63, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [63, 64, 65], size: "m" }, { w: [66, 67, 68], size: "l" }] } },
    { type: "typo", start: 69, bg: "dark", speaker: "frame", icons: [{ name: "controller", w: [72, 73] }] },
    { type: "typo", start: 81, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [82, 83, 84], size: "m" }, { w: [89, 90], size: "l", lead: true }] } },
    { type: "typo", start: 91, bg: "dark", speaker: "frame", block: { x: 96, y: 1160, lines: [{ w: [92, 93, 94], size: "m" }] } },
    { type: "typo", start: 96, bg: "dark", speaker: "frame", block: { x: 96, y: 1140, lines: [{ w: [96, 97, 98], size: "m" }, { w: [99], size: "xxl" }] } },
    { type: "typo", start: 100, bg: "dark", speaker: "frame", icons: [{ name: "cash", w: [105, 106] }] },
    { type: "typo", start: 108, bg: "dark", speaker: "frame", block: { x: 96, y: 1160, lines: [{ w: [108, 109], size: "m" }, { w: [110, 111], size: "l", lead: true }] } },
    { type: "typo", start: 119, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [119, 120, 121], size: "m" }, { w: [122, 123, 124], size: "m", lead: true }] } },
  ],
  verses: [
    { ref: "51:56 (adh-Dhāriyāt)", note: "Der Redner gibt den Vers sinngemaess wieder (\"The insan and the jinn were created for one purpose ... to worship Allah\"). Arabisch: Uthmani-Text von api.quran.com. Saheeh International: \"And I did not create the jinn and mankind except to worship Me.\"",
      tafsir: "Ibn Kathir (engl. Ausgabe, quran.com, zu 51:56): \"meaning, `I, Allah, only created them so that I order them to worship Me, not that I need them.'\"" },
  ],
  claims: [
    { text: "\"The insan and the jinn were created for one purpose ... to worship Allah\"", kind: "sinngemaess 51:56", status: "belegt" },
    { text: "\"it has a cheat code for every single step in your life, there's no other religion that gives you that\"", kind: "Bild/Ermahnung des Redners (Islam regelt jeden Lebensbereich), wertende Aussage, kein Zitat", status: "markiert" },
  ],
};
