// Redner-Clip ayman-4 (Stil v2, dunkler Look, Kern-Layout, Redner mittig). Woerter/Zeiten aus words.json (faster-whisper medium.en).
// Zahlen in den Szenen sind Wort-Indizes im Transkript (Quellzeit). Woerter ausserhalb der Segmente fallen weg.
export const clip = {
  version: 2,
  look: "black", // Neubau 2026-12-15 auf Karims Wunsch (schwarzer Look, Redner gross/mittig, Bilder). Vorversion: output/ayman-4/ayman-4-alt.mp4
  slug: "ayman-4",
  speaker: "Akhi Ayman",
  source: "Akhi Ayman",
  input: "/root/.claude/uploads/a6e69dfb-aa31-54a4-a0aa-fc543327a6a7/ffad6791-Change_Your_Life_Before_Its_Too_Late_-_Akhi_Ayman.mov",
  // Quelle 82,6 s, Karim hat extra Laenge zum Schneiden mitgegeben. Anfang wie von Karim geliefert ("Jannah is free").
  // Segmentgrenzen nach Pegel (20-ms-RMS), nicht nach Whisper-Enden. Startzeiten in words.json nach Pegel korrigiert: 0 (0,52), 24 (12,88), 29 (14,06), 123 (46,76), 133 (54,40). Weggelassen:
  // - 17,96-42,8: "but brothers would rather work their 9 to 5 ... this is what the kuffar are doing ... drunk out of their head.
  //   They have no iman. And brothers that come from a good family ... silver spoon." (pauschale Aussage ueber eine Gruppe -> raus; Laenge)
  // - 49,2-54,3: "As the sheikh mentioned," (Bezug auf jemand anderen; das Zitat wird im Bild Fir'awn und 79:24 zugeordnet)
  // - 55,7-56,9: doppeltes "that's"
  // - ab 59,25: "go and follow his way and you're gonna be resurrected in sha Allah, if you disobey Allah ... you're gonna be in the
  //   pits of Jahannam with Fir'awn ..." -> raus: woertlich genommen ("wer Allah ungehorsam ist, ist mit Fir'awn in der Tiefe der
  //   Hoelle") ist das fuer jeden Suender nicht belegbar (Suender unter den Muslimen sind nicht wie Fir'awn ewig in der Hoelle).
  //   Lieber ohne als ungenau. Ende jetzt mit der Frage "you want to be that Fir'awn?".
  segments: [[0.5, 1.95], [3.18, 7.66], [8.06, 9.3], [9.96, 12.22], [12.84, 17.96], [42.84, 44.18], [44.64, 45.72], [46.74, 49.15], [54.38, 55.68], [56.96, 59.25]],
  lead: "#FF2B2B", // klares Rot (Jahannam / Haram / Fir'awn), nur selten
  leadDeep: "#FF2B2B",
  replace: { 32: "ḥarām", 128: "Firʿawn.", 141: "Firʿawn", 142: "", 149: "Firʿawn?", 150: "", 133: "I'm" },
  hook: {
    context: "Ja: 'Jannah' und 'Jahannam' fallen in den ersten 5 s, das Thema (Sünde kostet Geld, das Paradies nicht) steht sofort.",
    lean: "Widerspruch 'Jannah is free, but brothers would rather pay money to go to Jahannam' (0-5 s) macht neugierig, wofür man zahlt.",
    payoffAt: "ca. 5-14 s: vape, weed, Zina - alles Ḥarām kostet Geld.",
    snapback: "Wechsel von Geld zu Image (ab ca. 14 s): 'you want to be a bad boy?' -> der wahre Gangster ist Firʿawn (79:24) -> 'you want to be that Firʿawn?'",
  },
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
  verses: [
    { ref: "79:24 (an-Nāziʿāt)", note: "Fir'awn sagt zu seinem Volk: \"Ich bin euer hoechster Herr.\" Der Redner zitiert es auf Englisch (\"I'm your lord, the most high\"); im Bild als Aussage Fir'awns gekennzeichnet. Arabisch: Uthmani-Text von api.quran.com.", tafsir: "Ibn Kathir (engl. Ausgabe, quran.com, zu 79:24): \"(Saying; I am your lord, most high.\") Ibn `Abbas and Mujahid both said, \"This is the word which Fir`awn said after he said, (`I have not known of any other god for you all other than me) for the past forty years.\"" },
  ],
  claims: [
    { text: "\"Jannah is free\" / \"everything that is haram ... cost you money\"", kind: "Ermahnung des Redners (rhetorisch, kein Zitat)", status: "markiert" },
    { text: "\"A true gangster, someone like Fir'awn\"", kind: "Bild des Redners fuer Hochmut, gestuetzt durch 79:24", status: "markiert" },
    { text: "\"you're gonna be in the pits of Jahannam with Fir'awn\" (bei Ungehorsam gegen Allah)", kind: "nicht belegt in dieser Allgemeinheit", status: "herausgeschnitten" },
  ],
};
