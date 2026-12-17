// Redner-Clip ayman-8 "Cheat code 2-4-4-3-4" (schwarzer Look, Lichtschein). Woerter: faster-whisper medium.en.
// Wenig geschnitten: Anfang 0-0,3 (Stille), Pausen > 1 s gekuerzt, Ende nach "...in this dunya bro?" (natuerliches Ende).
// Startzeiten nach Pegel: 0 (0,32), 47 (18,55), 67 (27,9). Max. 2 Zeilen, letzte Woerter lange genug (LESEN-Pruefung).
// Nicht als Text gezeigt (nur im Ton): "every single door in this dunya will open for you" (pauschal, nicht belegbar -> Karim gefragt).
// Ton unklar: 86-91 ("that tows you and your maqiyamah" = wohl "tell you on Yawm al-Qiyamah"), 92 "into" (wohl "enter").
export const clip = {
  version: 2,
  look: "black",
  slug: "ayman-8",
  speaker: "Akhi Ayman",
  source: "Akhi Ayman",
  input: "/root/.claude/uploads/a6e69dfb-aa31-54a4-a0aa-fc543327a6a7/377e5f84-Change_Your_Life_Before_Its_Too_Late_-_Akhi_Ayman.mov",
  segments: [[0.3, 17.62], [18.4, 27.16], [27.76, 40.3]],
  lead: "#22E07A",
  leadDeep: "#22E07A",
  replace: { 8: "2", 9: "4", 10: "4", 11: "3", 12: "4", 15: "2", 17: "Fajr", 18: "4", 20: "Ẓuhr", 21: "4", 23: "ʿAṣr", 24: "3", 26: "Maghrib", 28: "4", 30: "ʿIshāʾ", 36: "code", 52: "tribulations", 58: "Jannah.", 62: "path.", 66: "manhood", 73: "Jannah.", 91: "on Yawm al-Qiyāmah:", 93: "My", 94: "Paradise", 108: "dunya?", 109: "" },
  hook: {
    context: "Ja: 'your cheat code in this life is 2 4 4 3 4' in den ersten 4 s - Zahlenraetsel.",
    lean: "Man will wissen, was 2-4-4-3-4 bedeutet; Aufloesung sofort danach (Rakaat der fuenf Gebete).",
    payoffAt: "ca. 4-12 s: 2 Fajr, 4 Ẓuhr, 4 ʿAṣr, 3 Maghrib, 4 ʿIshāʾ.",
    snapback: "Pruefungen formen dich fuer Jannah -> 'enter My Paradise' (89:30) -> 'Why seek tranquility in this dunya?'",
  },
  scenes: [
    { type: "typo", start: 0, bg: "dark", speaker: "frame", name: true,
      block: { x: 96, y: 1185, lines: [{ w: [1, 2, 3], size: "m" }, { w: [4, 5, 6], size: "m" }] } },
    { type: "typo", start: 8, bg: "dark", speaker: "frame", block: { x: 96, y: 1160, lines: [{ w: [8, 9, 10, 11, 12], size: "xl", lead: true }] } },
    { type: "typo", start: 15, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [15], size: "xl", lead: true }, { w: [17], size: "l" }] } },
    { type: "typo", start: 18, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [18], size: "xl", lead: true }, { w: [20], size: "l" }] } },
    { type: "typo", start: 21, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [21], size: "xl", lead: true }, { w: [23], size: "l" }] } },
    { type: "typo", start: 24, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [24], size: "xl", lead: true }, { w: [26], size: "l" }] } },
    { type: "typo", start: 28, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [28], size: "xl", lead: true }, { w: [30], size: "l" }] } },
    { type: "typo", start: 31, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [31, 32, 33], size: "s" }, { w: [34, 35, 36], size: "m" }] } },
    { type: "typo", start: 47, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [47, 48], size: "m" }, { w: [50, 51, 52], size: "s" }] } },
    { type: "typo", start: 55, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [53, 54, 55, 56, 57], size: "m" }, { w: [58], size: "xl", lead: true }] } },
    { type: "typo", start: 59, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [60, 61, 62, 63, 64, 65], size: "s" }, { w: [66], size: "l" }] } },
    { type: "typo", start: 67, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [67, 68, 69, 70], size: "s" }, { w: [72, 73], size: "m", lead: true }] } },
    { type: "typo", start: 74, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [74, 75, 76, 77, 78, 79], size: "s" }, { w: [91], size: "m" }] } },
    { type: "typo", start: 92, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1130, lines: [{ w: [93, 94], size: "m", lead: true }, { w: [96, 97, 98], size: "s" }] },
      arabic: { at: 93, text: "وَٱدْخُلِى جَنَّتِى", y: 1370, size: 64, label: "al-Fajr 89:30" } },
    { type: "typo", start: 104, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [104, 105], size: "m" }, { w: [106, 107, 108], size: "m" }] } },
  ],
  verses: [
    { ref: "89:30 (al-Fajr), im Zusammenhang 89:27-30", note: "\"And enter My Paradise.\" (Saheeh International). 89:27: \"O reassured soul\" (an-nafs al-mutma'innah) passt zu 'tranquility'. Arabisch woertlich (Uthmani, api.quran.com).",
      tafsir: "Ibn Kathir zu 89:27-30: \"(And enter My Paradise!) This will be said to it at the time of death and on the Day of Judgement.\"" },
  ],
  claims: [
    { text: "Rakaat 2-4-4-3-4 (Fajr, Ẓuhr, ʿAṣr, Maghrib, ʿIshāʾ)", kind: "allgemein bekannt, Konsens", status: "belegt" },
    { text: "\"You stick to this cheat code, every single door in this dunya will open for you\"", kind: "pauschales Versprechen, so nicht belegbar", status: "im Ton drin, nicht als Text gezeigt - Karim gefragt" },
    { text: "\"hear Allah say to you on Yawm al-Qiyamah: enter My paradise\"", kind: "89:27-30, laut Ibn Kathir beim Tod und am Tag des Gerichts", status: "belegt" },
  ],
};
