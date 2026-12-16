// Redner-Clip ayman-7 "Don't Waste Your Life" (schwarzer Look, Redner-Fenster mit Lichtschein). Woerter: faster-whisper medium.en.
// Karim (2026-12-16): am Ende so viel raus wie sinnvoll, mind. 50 s; am Anfang evtl. kleine Sequenz raus.
// Anfang: 0-0,7 s raus (Geraeusch vor "why"; Whisper hoert "why" auch ab 0,3 s noch -> Satz beginnt bei ~0,76).
// Ende: nach "the day will come" (54,1 s). Weg (ca. 70 s): "and Allah will say to you and where will you go ..." bis Schluss
//   (Vers-Zitat im Ton unklar, dann neues Thema "flee to Allah" und eine Geschichte aus der Gemeinde).
// Sonst nur Pausen > 1 s gekuerzt. Startzeiten nach Pegel: 0 (0,76), 15 (7,4), 21 (9,46), 39 (15,0), 65 (25,35), 105 (38,4), 137 (50,85), 139 (53,0).
// Max. 2 Zeilen pro Block, bei schnellem Reden nur Schluesselwoerter (Karim, 2026-12-16).
export const clip = {
  version: 2,
  look: "black",
  slug: "ayman-7",
  speaker: "Akhi Ayman",
  source: "Akhi Ayman",
  input: "/root/.claude/uploads/a6e69dfb-aa31-54a4-a0aa-fc543327a6a7/00fd657b-Dont_Waste_Your_Life_-_Akhi_Ayman.mov",
  segments: [[0.7, 6.66], [7.3, 24.3], [25.22, 37.44], [38.26, 49.82], [50.7, 51.64], [52.9, 54.1]],
  lead: "#FF2B2B", // Rot: Tag des Gerichts, Ernst
  leadDeep: "#FF2B2B",
  replace: { 0: "Why", 26: "50,000", 27: "", 37: "naked,", 38: "", 39: "uncircumcised", 104: "child.", 120: "grey.", 133: "prepared?", 137: "Nah", 138: "bro.", 142: "come." },
  hook: {
    context: "Ja: 'Why are we continuing our lives like Allah cannot see us sinning?' - direkte Frage in den ersten 5 s.",
    lean: "Die Frage trifft den Zuschauer persoenlich; danach sofort 'there will come a day'.",
    payoffAt: "ca. 7-44 s: Bilder des Tages (50.000 Jahre, nackt, Blick gesenkt, Schwangere, graue Haare) mit Quellen.",
    snapback: "Am Ende zurueck zum Zuschauer: 'you think you'll be prepared? Nah bro. The day will come.'",
  },
  scenes: [
    { type: "typo", start: 0, bg: "dark", speaker: "frame", name: true,
      block: { x: 96, y: 1185, lines: [{ w: [0, 1, 2], size: "m" }, { w: [3, 4, 5], size: "m" }] } },
    { type: "typo", start: 8, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [6, 7], size: "m" }, { w: [12, 13, 14], size: "m" }] } },
    { type: "typo", start: 15, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [15], size: "xl", lead: true }, { w: [16, 17, 18, 19, 20], size: "m" }] } },
    { type: "typo", start: 21, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1130, lines: [{ w: [26], size: "xl", lead: true }, { w: [28], size: "m" }] },
      arabic: { at: 26, text: "فِى يَوْمٍ كَانَ مِقْدَارُهُۥ خَمْسِينَ أَلْفَ سَنَةٍ", y: 1430, size: 56, label: "al-Maʿārij 70:4" } },
    { type: "typo", start: 37, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1130, lines: [{ w: [37], size: "l" }, { w: [39], size: "m" }] },
      arabic: { at: 37, text: "تُحْشَرُونَ حُفَاةً عُرَاةً غُرْلًا", y: 1430, size: 56, label: "Ṣaḥīḥ al-Bukhārī 6527" } },
    { type: "typo", start: 40, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [40, 41, 42, 43, 44], size: "s" }, { w: [45, 46, 47, 48], size: "m" }] } },
    { type: "typo", start: 50, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [56, 57, 58, 59, 60], size: "s" }, { w: [62, 63, 64], size: "m", lead: true }] } },
    { type: "typo", start: 65, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [66, 67], size: "s" }, { w: [68, 69], size: "m" }] } },
    { type: "typo", start: 71, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [72, 73], size: "s" }, { w: [74, 75, 76, 77], size: "m" }] } },
    { type: "typo", start: 88, bg: "dark", speaker: "frame", block: { x: 96, y: 1160, lines: [{ w: [88], size: "xl", lead: true }] } },
    { type: "typo", start: 94, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1130, lines: [{ w: [94, 95, 96, 97, 98, 99], size: "s" }, { w: [102, 103, 104], size: "m" }] },
      arabic: { at: 99, text: "وَتَضَعُ كُلُّ ذَاتِ حَمْلٍ حَمْلَهَا", y: 1430, size: 56, label: "al-Ḥajj 22:2 (Teil)" } },
    { type: "typo", start: 105, bg: "dark", speaker: "frame",
      block: { x: 96, y: 1130, lines: [{ w: [105, 106, 107, 108], size: "s" }, { w: [117, 118, 119, 120], size: "m" }] },
      arabic: { at: 117, text: "يَوْمًا يَجْعَلُ ٱلْوِلْدَٰنَ شِيبًا", y: 1430, size: 56, label: "al-Muzzammil 73:17 (Teil)" } },
    { type: "typo", start: 122, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [122, 123, 131, 132], size: "s" }, { w: [133], size: "l" }] } },
    { type: "typo", start: 137, bg: "dark", speaker: "frame", block: { x: 96, y: 1150, lines: [{ w: [137, 138], size: "m" }, { w: [139, 140, 141, 142], size: "m", lead: true }] } },
  ],
  verses: [
    { ref: "70:4 (al-Maʿārij)", note: "\"a Day the extent of which is fifty thousand years\" (Saheeh International). Arabisch-Auszug woertlich (Uthmani, api.quran.com).", tafsir: "Ibn Kathir zu 70:4: \"This refers to the Day of Judgement. Ibn Abi Hatim recorded from Ibn `Abbas ... 'It is the Day of Judgement.' The chain of narration of this report (to Ibn `Abbas) is authentic.\" (Ibn Kathir nennt dort auch andere Deutungen -> Ikhtilaf; Redner folgt der von Ibn Kathir zuerst genannten.)" },
    { ref: "22:2 (al-Ḥajj)", note: "\"and every pregnant woman will abort her pregnancy\" (Saheeh International). Gezeigt nur der passende Teil, woertlich.", tafsir: "Ibn Kathir zu 22:2 (Hadith): \"At that time every pregnant female will drop her load and children will turn grey.\"" },
    { ref: "73:17 (al-Muzzammil)", note: "\"a Day that will make the children white-haired\" (Saheeh International). Gezeigt nur der passende Teil, woertlich.", tafsir: "Ibn Kathir zu 73:17: \"How can you, O people, fear a Day that makes the children grey-headed ...\"" },
  ],
  hadith: [
    { ref: "Sahih al-Bukhari 6527 (Aisha)", text: "\"The people will be gathered barefooted, naked, and uncircumcised.\" I said, \"O Allah's Messenger! Will the men and the women look at each other?\" He said, \"The situation will be too hard for them to pay attention to that.\"", grade: "Sahih (al-Bukhari)", source: "hadith-api (fawazahmed0) eng-bukhari/ara-bukhari 6527; sunnah.com war per Proxy-Sperre (Cloudflare) nicht abrufbar" },
  ],
  claims: [
    { text: "\"every single one of us will lower our gaze ... we're not gonna look at the women\"", kind: "sinngemaess Bukhari 6527", status: "belegt" },
    { text: "\"out of the fear of Allah\" (als Grund)", kind: "Hadith sagt: die Lage ist zu schwer, um darauf zu achten - Redner fasst es als Furcht; vereinbar", status: "markiert" },
  ],
};
