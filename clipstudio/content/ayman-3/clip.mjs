// Redner-Clip ayman-3 (Stil v2, dunkler Look). Woerter/Zeiten aus words.json (faster-whisper medium.en); alles andere hier von Hand.
// Zahlen in den Szenen sind Wort-Indizes im Transkript (Quellzeit). Woerter ausserhalb der Segmente fallen weg.
export const clip = {
  version: 2,
  core: false, // altes Layout (vor der Zentral-Regel vom 2026-12-15), damit der gelieferte Clip reproduzierbar bleibt
  look: "dark", // ab ayman-3: dunkler Grund (Verlauf), Grade fuers Rednerbild, Leuchten, Fokuszug, Ueberschwingen
  slug: "ayman-3",
  speaker: "Akhi Ayman",
  source: "Akhi Ayman",
  input: "/root/.claude/uploads/a6e69dfb-aa31-54a4-a0aa-fc543327a6a7/401ce7f2-Change_Your_Life_Before_Its_Too_Late_-_Akhi_Ayman.mov",
  // Quellzeiten in s. Weggelassen: 6,3-17,5 ("They will reply to you and I, inshaAllah ta'ala", Pause, erste Fassung von
  // "I used to be amongst those that didn't pray", die gleich danach sauberer wiederholt wird) und lange Pausen.
  // Wort 34 ("I") beginnt laut Pegel erst bei 18,02 s (Whisper: 17,58; davor digitale Stille), Startzeit in words.json korrigiert.
  // Karim (2026-12-15): Schnitt nach "They will reply" wirkte abgehackt -> Frage geht jetzt direkt in die Antwort ueber.
  segments: [[0, 6.3], [17.85, 19.95], [20.75, 25.75], [26.85, 28.45], [29.85, 32.15], [32.8, 36.75], [37.6, 42.85], [43.5, 48.3], [49.9, 56.9]],
  lead: "#3FE0AE", // Leitfarbe: Mint (wie das Profilbild), fuer Jannah / Gebet / Allah / Verbuendete
  leadDeep: "#0B7A5C", // Mint auf hellem Grund (Kontrast)
  // Medium.en hoerte "gan"/"poise"; Nachpruefung des Ausschnitts mit medium.en ergibt "gang"/"boys".
  replace: { 50: "gang", 54: "boys", 70: "subḥānahu", 72: "taʿālā", 73: "", 79: "subḥānahu", 81: "taʿālā", 82: "", 87: "Qurʾān" },
  hook: {
    context: "Ja, über Jannah/Jahannam (Wort steht in den ersten 3 s), aber das Thema 'Gebet' kommt erst nach 6 s.",
    lean: "Frage 'Why are you in Jahannam?' (Sekunde 3-6), Neugier auf die Antwort.",
    payoffAt: "ca. 6-8 s (\"I used to be amongst those that didn't pray\").",
    snapback: "'We've taken someone else's allies' / 'we worship that more than Allah' (letztes Drittel): von Gebet zu Ego, Stolz, Hochmut.",
  },
  scenes: [
    { type: "typo", start: 0, bg: "dark", speaker: "frame", name: true,
      block: { x: 96, y: 820, lines: [{ w: [0, 1, 2], size: "s" }, { w: [3], size: "xl", lead: true }, { w: [4, 5, 6, 7], size: "s" }] } },
    { type: "typo", start: 8, bg: "dark", block: { x: 96, y: 760, lines: [{ w: [8, 9, 10], size: "s" }, { w: [11], size: "xl" }] } },
    { type: "typo", start: 12, bg: "light",
      block: { x: 96, y: 520, lines: [{ w: [12, 13, 14, 15], size: "m" }, { w: [16], size: "xl" }] },
      arabic: { at: 12, text: "مَا سَلَكَكُمْ فِى سَقَرَ", y: 1080, size: 104, label: "al-Muddaththir 74:42" } },
    { type: "typo", start: 34, bg: "dark",
      block: { x: 96, y: 520, lines: [{ w: [34, 35, 36, 37, 38, 39, 40], size: "s" }, { w: [41], size: "m" }, { w: [42], size: "xxl", lead: true }] },
      arabic: { at: 41, text: "قَالُوا۟ لَمْ نَكُ مِنَ ٱلْمُصَلِّينَ", y: 1150, size: 92, label: "al-Muddaththir 74:43" } },
    { type: "typo", start: 43, bg: "dark", speaker: "frame", block: { x: 96, y: 820, lines: [{ w: [43], size: "s" }, { w: [44], size: "xl" }, { w: [45], size: "s" }] } },
    { type: "rank", start: 46, bg: "dark", header: [46, 47, 48],
      rows: [{ w: [49, 50] }, { w: [51, 52] }, { w: [53, 54] }, { w: [58, 59] }, { w: [63, 64] }],
      anchor: { before: 68, w: [69], sub: [70, 71, 72] } },
    { type: "typo", start: 74, bg: "light", speaker: "frame", block: { x: 96, y: 820, lines: [{ w: [74, 75, 76], size: "m" }, { w: [77], size: "xxl" }] } },
    { type: "band", start: 78, bg: "dark", speaker: "band", chunks: [[78, 79, 80, 81], [83, 84, 85, 86, 87]], keys: [87] },
    { type: "typo", start: 88, bg: "light",
      block: { x: 96, y: 440, lines: [{ w: [88, 89, 90], size: "s" }, { w: [91, 92, 93, 94], size: "s" }, { w: [95], size: "m" }, { w: [96], size: "xl", lead: true }] },
      arabic: { at: 89, text: "وَٱلْمُؤْمِنُونَ وَٱلْمُؤْمِنَـٰتُ بَعْضُهُمْ أَوْلِيَآءُ بَعْضٍ", y: 1120, size: 80, label: "at-Tawbah 9:71" } },
    { type: "typo", start: 97, bg: "dark", speaker: "small", block: { x: 96, y: 760, lines: [{ w: [97, 98], size: "s" }, { w: [99, 100], size: "m" }, { w: [101], size: "xl" }, { w: [102], size: "s" }] } },
    { type: "typo", start: 103, bg: "dark", block: { x: 96, y: 430, lines: [{ w: [103], size: "s" }, { w: [104], size: "xl" }, { w: [105], size: "s" }, { w: [106], size: "xl" }, { w: [107], size: "s" }, { w: [108], size: "xl" }] } },
    { type: "typo", start: 109, bg: "dark", block: { x: 96, y: 640, lines: [{ w: [109, 110], size: "m" }, { w: [111, 112, 113], size: "s" }, { w: [114], size: "xxl", lead: true }] } },
  ],
  verses: [
    { ref: "74:40-43 (al-Muddaththir)", note: "Sinngemaess wiedergegeben: die Leute des Paradieses fragen die Verbrecher \"Was hat euch nach Saqar gebracht?\" - \"Wir gehoerten nicht zu den Betenden.\" Saqar ist ein Name der Hoelle; der Redner sagt \"Jahannam\". Arabisch im Video: 74:42 und 74:43 (Uthmani-Text von api.quran.com).", tafsir: "Ibn Kathir (engl. Ausgabe, quran.com, zu 74:40-43): \"meaning, while they are in lofty rooms they will ask the criminals, who will be in the lowest levels (of Hell), saying to them, ('What has caused you to enter Hell' They will say: 'We were not of those who used to offer the Salah, nor did we feed the poor.')\"" },
    { ref: "9:71 (at-Tawbah)", note: "\"Die glaeubigen Maenner und die glaeubigen Frauen sind einer des anderen Beschuetzer/Verbuendete\" (awliya'). Arabisch im Video: Anfang von 9:71 bis ba'd (Uthmani-Text von api.quran.com).", tafsir: "Ibn Kathir (engl. Ausgabe, quran.com, zu 9:71): \"(The believers, men and women, are supporters of one another;) they help and aid each other.\"" },
  ],
  claims: [
    { text: "\"We've taken someone else's allies\" / \"We worship that (Ego, Stolz, Hochmut) more than Allah\"", kind: "Ermahnung des Redners (eigene Deutung, kein Zitat)", status: "markiert" },
  ],
};
