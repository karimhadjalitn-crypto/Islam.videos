// Format C (Redner-Clip). Alles Handgepruefte steht hier; Woerter und Zeiten kommen aus der Transkription (faster-whisper small.en).
export const clip = {
  slug: "ayman-1",
  speaker: "AKHI AYMAN",
  source: "Clip: Akhi Ayman",
  input: "/root/.claude/uploads/a6e69dfb-aa31-54a4-a0aa-fc543327a6a7/ac6aa4e9-Change_Your_Life_Before_Its_Too_Late_-_Akhi_Ayman.mov",
  words: "content/ayman-1/words.json", // Transkript-Rohdaten
  cut: { to: 31.2 }, // Ende der Rede ("...wake up call." endet bei 30,84 s); ab 31,98 s folgt die Drohung mit dem Kopfstoss, bewusst weggelassen
  drop: [61], // "or or": Stotterer
  // Anzeige statt Transkript (Whisper hoerte das Glaubensbekenntnis falsch): Index im Transkript -> Anzeigetext
  replace: { 48: "lā ilāha", 49: "illā Allāh", 50: "and", 51: "Muhammad", 52: "rasūlullāh." },
  chunkEnds: [4, 11, 14, 19, 24, 30, 37, 43, 47, 52, 56, 64, 69, 75, 81, 86],
  keys: [8, 18, 19, 23, 24, 28, 46, 68, 83, 84, 85, 86],
  tones: { from: 6.1, to: 15.2, notches: [{ label: "DARK", word: 18 }, { label: "LIGHT", word: 23 }, { label: "PALE", word: 28 }] },
  shahada: { from: 17.2, to: 21.0, arabic: "لَا إِلَٰهَ إِلَّا ٱللَّهُ مُحَمَّدٌ رَسُولُ ٱللَّهِ" },
  claims: [
    { text: "Muslims of every skin colour and culture are united upon the shahada.", kind: "Aussage des Redners; Glaubensbekenntnis (la ilaha illa Allah, Muhammadun rasulullah), keine Zitatangabe im Clip", status: "markiert" },
  ],
};
