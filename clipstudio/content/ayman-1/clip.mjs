// Redner-Clip ayman-1. Woerter/Zeiten aus der Transkription (words.json, faster-whisper small.en); alles andere hier von Hand.
// Zahlen in den Szenen sind Wort-Indizes im Transkript.
export const clip = {
  slug: "ayman-1",
  speaker: "AKHI AYMAN",
  source: "Clip: Akhi Ayman",
  input: "/root/.claude/uploads/a6e69dfb-aa31-54a4-a0aa-fc543327a6a7/ac6aa4e9-Change_Your_Life_Before_Its_Too_Late_-_Akhi_Ayman.mov",
  cut: { to: 31.2 }, // Rede endet bei 30,84 s ("...wake up call."); ab 31,98 s folgt die Kopfstoss-Drohung, bewusst weggelassen
  drop: [61], // "or or": Stotterer
  replace: { 48: "lā ilāha", 49: "illā Allāh", 50: "and", 51: "Muhammad", 52: "rasūlullāh." }, // Whisper hoerte das Glaubensbekenntnis falsch
  keys: [8, 18, 19, 23, 24, 28, 46, 68, 83, 84, 85, 86],
  subChunks: [4, 11, 14, 19, 24, 30, 37, 43, 47, 52, 56, 64, 69, 75, 81, 86],
  shots: [
    { type: "hook", start: 0, speaker: "hero", lines: [{ words: [0], size: 84 }, { words: [1], size: 240, key: true }, { words: [2, 3, 4], size: 100 }] },
    { type: "better", start: 5, speaker: "pip", top: [5, 6, 7], big: 8, bottom: [9, 10, 11] },
    {
      type: "bento", start: 12, speaker: "hidden", subs: true, intro: [12, 13, 14], tilesAt: 15,
      tiles: [
        { word: 18, label: "DARK SKINNED", swatch: ["#2E1C12", "#5C3A25"], ink: "#FFFFFF" },
        { word: 23, label: "LIGHT SKINNED", swatch: ["#B98557", "#D9AE84"], ink: "#1A1208" },
        { word: 28, label: "PALE", swatch: ["#EFD7C0", "#FBEDE0"], ink: "#1A1208" },
        { word: 36, label: "DIFFERENT CULTURE", icon: "globe", ink: "#FFFFFF" },
      ],
      likeMe: { from: 29, to: 31 }, // "like me": der Redner zeigt sich kurz selbst
    },
    { type: "united", start: 38, speaker: "hidden", subs: true, head: [38, 39, 40, 41, 42, 43, 44, 45], key: 46, arabicAt: 48, arabic: "لَا إِلَٰهَ إِلَّا ٱللَّهُ مُحَمَّدٌ رَسُولُ ٱللَّهِ", colors: ["#5C3A25", "#C9935F", "#F4DFCB", "#4338CA"] },
    { type: "chips", start: 53, speaker: "hero", chips: [{ word: 56, label: "CULTURE" }, { word: 59, label: "TEXTURE" }, { word: 63, label: "SKIN TONE" }], lead: [65, 66, 67], big: 68, strike: 70, tail: [69, 70, 71, 72, 73, 74, 75] },
    { type: "impact", start: 76, speaker: "small", lead: [76, 77, 78, 79, 80, 81, 82], hits: [83, 84, 85, 86] },
  ],
  claims: [
    { text: "Muslims of every skin colour and culture are united upon the shahada.", kind: "Aussage des Redners; Glaubensbekenntnis (la ilaha illa Allah, Muhammadun rasulullah), keine Zitatangabe im Clip", status: "markiert" },
  ],
};
