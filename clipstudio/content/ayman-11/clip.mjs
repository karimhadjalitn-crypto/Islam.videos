// Redner-Clip ayman-11 (Quelle "Change Your Life Before It's Too Late", zweiter Ausschnitt). Woerter: faster-whisper medium.en.
// Nur lange Pausen gekuerzt (4,2-5,4 | 14,0-15,8 | 21,1-23,8 | 29,1-30,6 | 34,0-35,0 | 39,5-41,0), kein Inhalt raus. Start 0,3 (davor still).
// Startzeiten nach Pegel: 0 (0,32), 11 (5,38), 49 (23,8), 96 (40,9).
// Ton unklar, nicht als Text: 68-70 ("120 kasru on", vermutlich "120 kg"), 16-17 "He's here". 61 "federal" -> "Fajr" (Zusammenhang Decke/Aufstehen).
export const clip = {
  version: 2,
  look: "black",
  slug: "ayman-11",
  speaker: "Akhi Ayman",
  source: "Akhi Ayman",
  input: "/root/.claude/uploads/a6e69dfb-aa31-54a4-a0aa-fc543327a6a7/08c81cc5-Change_Your_Life_Before_Its_Too_Late_-_Akhi_Ayman.mov",
  segments: [[0.3, 4.35], [5.25, 14.45], [15.65, 21.2], [23.65, 29.3], [30.5, 34.15], [34.9, 39.95], [40.85, 41.75]],
  lead: "#FF2B2B",
  leadDeep: "#FF2B2B",
  replace: { 9: "women.", 10: "Tattoos.", 15: "dyeing.", 19: "next?", 31: "clothes?", 41: "clothes.", 59: "kg", 61: "Fajr", 74: "proud,", 83: "Allah,", 93: "nowhere." },
  hook: {
    context: "Ja: 'Brothers that want to get earrings that imitate the women' ab 0,3 s.",
    lean: "Direkte Ansprache, Aufzaehlung (Ohrringe, Tattoos, Haare faerben, enge Kleidung) mit Spott.",
    payoffAt: "ca. 20-28 s: Gym mit 'tightest clothes', aber die Decke fuer Fajr kann er nicht heben.",
    snapback: "'when you stand in front of Allah, they ain't gonna get you nowhere.'",
  },
  scenes: [
    { type: "typo", start: 0, bg: "dark", speaker: "frame", name: true,
      block: { x: 96, y: 1185, lines: [{ w: [0], size: "l" }, { w: [2, 3, 4, 5], size: "m" }] } },
    { type: "typo", start: 7, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [6, 7], size: "m" }, { w: [8, 9], size: "l", lead: true }] },
      arabic: { at: 7, fast: true, text: "لَعَنَ رَسُولُ اللَّهِ ﷺ الْمُتَشَبِّهِينَ مِنَ الرِّجَالِ بِالنِّسَاءِ", y: 1425, size: 50, label: "Ṣaḥīḥ al-Bukhārī 5885 (Teil)" } },
    { type: "typo", start: 10, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [10], size: "xl", lead: true }] } },
    { type: "typo", start: 11, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [12, 13, 14], size: "m" }, { w: [15], size: "l", lead: true }] } },
    { type: "typo", start: 18, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [18, 19], size: "l" }] } },
    { type: "typo", start: 23, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [23, 24], size: "l" }, { w: [29, 30, 31], size: "m", lead: true }] } },
    { type: "typo", start: 32, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [34, 35, 36, 37], size: "m" }, { w: [40, 41], size: "m", lead: true }] } },
    { type: "typo", start: 45, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [45, 46, 47], size: "m" }, { w: [48], size: "l", lead: true }] } },
    { type: "typo", start: 51, bg: "dark", speaker: "frame", icons: [{ name: "bed", w: [51] }] },
    { type: "typo", start: 55, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [55, 56, 57], size: "m" }, { w: [58, 59], size: "xl", lead: true }] } },
    { type: "typo", start: 61, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [60, 61], size: "l" }, { w: [63, 64, 65, 66], size: "m", lead: true }] } },
    { type: "typo", start: 73, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [73, 74], size: "l", lead: true }] } },
    { type: "typo", start: 77, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [78, 79], size: "m" }, { w: [81, 82, 83], size: "m", lead: true }] } },
    { type: "typo", start: 89, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [89, 90, 91, 92], size: "m" }, { w: [93], size: "xl", lead: true }] } },
  ],
  verses: [],
  hadith: [
    { ref: "Sahih al-Bukhari 5885 (Ibn Abbas)", note: "geprueft (fawazahmed0/hadith-api, eng/ara-bukhari): der Gesandte Allahs verfluchte die Maenner, die Frauen nachahmen, und die Frauen, die Maenner nachahmen. Redner spielt darauf an ('imitate the women'); eingeblendet der Teil zu den Maennern woertlich." },
    { ref: "Sahih al-Bukhari 5937", note: "geprueft (frueher, ayman-10): Fluch ueber Taetowieren; Redner nennt 'tattoos' nur, nicht eingeblendet." },
  ],
  claims: [],
};
