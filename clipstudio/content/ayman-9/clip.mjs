// Redner-Clip ayman-9 "Forget Allah -> forget yourself" (schwarzer Look, Lichtschein). Woerter: faster-whisper medium.en.
// Wenig geschnitten: nur lange Pausen gekuerzt (7,88-9,7 | 20,22-21,28 | 34,5-35,75 | 37,16-39,7), Ende nach "the masajid are free".
// Startzeiten nach Pegel: 50 (21,4), 89 (39,8).
// Ton unklar, nicht als Text: 37-40 ("a dusty girlfriend"), 45-49 ("in a halal relationship" - evtl. "haram").
export const clip = {
  version: 2,
  look: "black",
  slug: "ayman-9",
  speaker: "Akhi Ayman",
  source: "Akhi Ayman",
  input: "/root/.claude/uploads/a6e69dfb-aa31-54a4-a0aa-fc543327a6a7/c829a287-Dont_Waste_Your_Life_-_Akhi_Ayman.mov",
  segments: [[0, 7.88], [9.7, 20.22], [21.28, 34.5], [35.75, 37.16], [39.7, 43.3]],
  lead: "#FF2B2B",
  leadDeep: "#FF2B2B",
  replace: { 6: "you:", 11: "remembrance", 13: "Me,", 19: "yourself.", 25: "Allah.", 31: "Allah.", 64: "ḥalāl.", 68: "ḥalāl", 71: "run.", 82: "ḥarām", 93: "money", 96: "masājid", 98: "free." },
  hook: {
    context: "Ja: 'Allah told you: if you forget the remembrance of Me, He will make you forget yourself' (59:19) in den ersten 7 s.",
    lean: "Persoenliche Ansprache ('you'), dann 'You're depressed / upset because you forgot Allah' - trifft direkt.",
    payoffAt: "ca. 18-32 s: wir vernachlaessigen das Halal und fliehen zum Haram statt zu Allah (51:50).",
    snapback: "'For what? For a little buzz.' -> 'The clubs cost you money, but the masajid are free.'",
  },
  scenes: [
    { type: "typo", start: 0, bg: "dark", speaker: "frame", name: true,
      block: { x: 96, y: 1185, lines: [{ w: [0, 5, 6], size: "m" }, { w: [7, 8, 9], size: "m" }] } },
    { type: "typo", start: 11, bg: "dark", speaker: "frame", block: { x: 96, y: 1160, lines: [{ w: [11, 12, 13], size: "m" }] } },
    { type: "typo", start: 14, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1130, lines: [{ w: [18, 19], size: "m", lead: true }] },
      arabic: { at: 18, text: "نَسُوا۟ ٱللَّهَ فَأَنسَىٰهُمْ أَنفُسَهُمْ", y: 1370, size: 60, label: "al-Ḥashr 59:19 (Teil)" } },
    { type: "typo", start: 20, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [20, 21], size: "m" }, { w: [22, 23, 24, 25], size: "s" }] } },
    { type: "typo", start: 26, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [26, 27], size: "m" }, { w: [30, 31], size: "m", lead: true }] } },
    { type: "typo", start: 50, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [50, 51, 52, 53], size: "s" }, { w: [58, 59, 64], size: "m" }] } },
    { type: "typo", start: 65, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [65, 66, 67, 68], size: "m" }, { w: [69, 70, 71], size: "s" }] } },
    { type: "typo", start: 73, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1130, lines: [{ w: [73, 74, 75], size: "s" }, { w: [76, 77], size: "m" }] },
      arabic: { at: 75, text: "فَفِرُّوٓا۟ إِلَى ٱللَّهِ", y: 1360, size: 64, label: "adh-Dhāriyāt 51:50 (Teil)" } },
    { type: "typo", start: 79, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [81, 82], size: "l", lead: true }, { w: [83, 84], size: "m" }] } },
    { type: "typo", start: 85, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [85, 86, 87], size: "m" }, { w: [88], size: "xl", lead: true }] } },
    { type: "typo", start: 89, bg: "dark", speaker: "frame", icons: [{ name: "glass", w: [90] }, { name: "cash", w: [93] }, { name: "masjid", w: [96, 97, 98] }] },
  ],
  verses: [
    { ref: "59:19 (al-Ḥashr)", note: "\"And be not like those who forgot Allah, so He made them forget themselves.\" (Saheeh International). Redner gibt es sinngemaess wieder; gezeigt der passende Teil woertlich.",
      tafsir: "Ibn Kathir zu 59:19: \"meaning, do not forget the remembrance of Allah, the Exalted, otherwise, He will make you forget to perform the good deeds that benefit you in your return, because the recompense is equated with the action.\"" },
    { ref: "51:50 (adh-Dhāriyāt)", note: "\"So flee to Allah.\" Redner: 'instead of fleeing to Allah' - Anspielung auf den Vers; gezeigt der Teil woertlich." },
  ],
  claims: [
    { text: "\"You're depressed because you forgot Allah. You're upset because you forgot Allah.\"", kind: "pauschal (Depression hat auch andere Ursachen); Naehe zu 20:124 (ma'ishatan dankan) - Karim gefragt", status: "im Ton und Bild drin, markiert" },
    { text: "\"the clubs cost you money but the masajid are free\"", kind: "Bild des Redners", status: "markiert" },
  ],
};
