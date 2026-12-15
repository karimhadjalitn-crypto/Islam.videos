// Recherche und Skript: Sujud - die Naehe zum Herrn in der Niederwerfung. Format B (kurz) mit Strichmaennchen (format.figure).
// Kernfrage: In welcher Haltung ist der Diener seinem Herrn am naechsten? (Sahih Muslim 482, Quran 96:19, Ibn Kathir zu 96:19)
// Zitate werden vom Verifikations-Tor woertlich gegen die Quellen geprueft.

const MUSLIM_482 = { collection: "muslim", number: 1083, quote: "The nearest a servant comes to his Lord is when he is prostrating himself, so make supplication" }; // Datensatz-Nr. 1083 = sunnah.com muslim:482
const BUKHARI_812 = { collection: "bukhari", number: 812, quote: "I have been ordered to prostrate on seven bones i.e. on the forehead along with the tip of the nose" };
const BUKHARI_757 = { collection: "bukhari", number: 757, quote: "then prostrate till you feel at ease during your prostration" };

export const research = {
  slug: "sujud",
  version: "v1",
  hookType: "most-people-mistake", // vorheriges Video (al-Asr v1): open-question
  loop: { mode: "echo" },
  // Hook-Check (R5/R6, Karim 2026-12-15)
  hook: {
    context: "Satz 1 sagt, zeigt (Figur im Gebet) und schreibt ('In every prayer ...') den Kontext ab Frame 0.",
    lean: "'one position where you are closest to your Lord': weckt die Frage, welche Haltung das ist.",
    payoffAt: "Satz 3 (ca. 8-12 s): 'When your forehead touches the ground.'",
    snapback: "Satz 2: 'And so many of us rush right through it.' (zieht vom Wohlgefuehl zum eigenen Fehler).",
  },
  topic: "Sujud: die Naehe zum Herrn in der Niederwerfung",
  claims: [
    { id: "h-near", sentence: "In every prayer, there is one position where you are closest to your Lord.", kind: "hadith", hadith: MUSLIM_482 },
    { id: "o-rush", sentence: "And so many of us rush right through it.", kind: "other" },
    { id: "h-seven", sentence: "When your forehead touches the ground.", kind: "hadith", hadith: BUKHARI_812 },
    { id: "h-quote", sentence: "The nearest a servant comes to his Lord is when he is prostrating himself, so make supplication.", kind: "hadith", hadith: MUSLIM_482 },
    { id: "v19", sentence: "But prostrate and draw near.", kind: "quran-quote", verse: { surah: 96, ayah: 19, quote: "But prostrate and draw near" } },
    {
      id: "l-closest",
      sentence: "Your head at its lowest. And you, at your closest.",
      kind: "quran-lesson",
      verse: { surah: 96, ayah: 19 },
      tafsir: { surah: 96, ayah: 19, edition: "en", quote: "The closest that a servant can be to his Lord is when he is in prostration" },
      ikhtilaf: {
        checked: true,
        status: "none",
        summary: "at-Tabari zu 96:19: 'wa-sjud' fuer deinen Herrn, 'wa-qtarib' zu Ihm durch Gehorsam; Ibn Kathir verbindet den Vers mit dem Hadith (Muslim) ueber die Naehe in der Niederwerfung. Keine gegenlaeufige Deutung gefunden. Getrennte Frage (nicht im Video behauptet): ob langes Stehen oder viele Niederwerfungen besser sind, ist umstritten (siehe Hinweise).",
        checkedSources: ["Tafsir at-Tabari 96:19", "Tafsir Ibn Kathir (Abridged) 96:19"],
      },
    },
    { id: "h-ease", sentence: "So next time you go down, don't rush. Stay there.", kind: "hadith", hadith: BUKHARI_757 },
    { id: "h-ask", sentence: "And ask.", kind: "hadith", hadith: MUSLIM_482 },
  ],
  script: [
    { id: "s1", role: "hook", text: "In every prayer, there is one position where you are closest to your Lord.", religious: true, claims: ["h-near"], keys: ["closest"] },
    { id: "s2", role: "hook", text: "And so many of us rush right through it.", religious: false, claims: ["o-rush"], keys: ["rush"] },
    { id: "s3", role: "reveal", text: "Not when you stand. Not when you bow. When your forehead touches the ground.", religious: true, claims: ["h-seven", "h-near"], keys: ["stand.", "bow.", "forehead"] },
    { id: "s4", role: "insight", text: "The Prophet, peace be upon him, said: The nearest a servant comes to his Lord is when he is prostrating himself, so make supplication.", religious: true, claims: ["h-quote"], keys: ["nearest", "prostrating"] },
    { id: "s5", role: "verses", text: "And in the Quran: But prostrate and draw near.", religious: true, claims: ["v19"], keys: ["prostrate", "near."], marks: [{ word: "But", verse: 19 }] },
    { id: "s6", role: "insight", text: "Your head at its lowest. And you, at your closest.", religious: true, claims: ["l-closest"], keys: ["lowest.", "closest."] },
    { id: "s7", role: "close", text: "So next time you go down, don't rush. Stay there. And ask.", religious: true, claims: ["h-ease", "h-ask"], keys: ["Stay", "ask."] },
  ],
  format: {
    type: "B",
    surah: 96,
    verses: [19],
    sources: {
      hook: "Sahih Muslim 482",
      reveal: "Sahih al-Bukhari 812",
      hadith: "Sahih Muslim 482",
      verse: "al-ʿAlaq 96:19 · sajda",
      insight: "Ibn Kathir · 96:19",
      close: "Sahih al-Bukhari 757 · Sahih Muslim 482",
    },
    // Strichmaennchen-Video (Karim 2026-12-15): weisse, leicht gluehende Figuren ohne Gesicht auf schwarzem Grund; Frauen bedeckt.
    // Posen-Schluessel: "satz:wort" + off (s); die Pose ist zu diesem Zeitpunkt erreicht, Uebergang dauert dur.
    // Reihenfolge der Bewegungen wie im Gebet: Qiyam -> Ruku' -> I'tidal -> Knie beugen -> (Knie zuerst) -> Sujud -> Julus -> Sujud -> Aufstehen.
    figure: {
      boomStart: true, // v1 wie geliefert (Boom auf Frame 0, Wort-Einblendung ohne Bounce); neue Figuren-Videos starten leise und mit Bounce
      bounce: false,
      keys: [
        { at: "s1", pose: "qiyam", dur: 0.01 },
        // s2 "rush": derselbe Ablauf im Zeitraffer (Nachzieh-Spuren im Bild)
        { at: "s2:And", off: 0.3, pose: "ruku", dur: 0.3 },
        { at: "s2:And", off: 0.6, pose: "stand", dur: 0.25 },
        { at: "s2:And", off: 0.75, pose: "descend", dur: 0.15 },
        { at: "s2:And", off: 0.9, pose: "kneel", dur: 0.15 },
        { at: "s2:And", off: 1.08, pose: "sujud", dur: 0.18 },
        { at: "s2:And", off: 1.35, pose: "julus", dur: 0.25 },
        { at: "s2:And", off: 1.6, pose: "sujud", dur: 0.25 },
        { at: "s2:And", off: 1.8, pose: "kneel", dur: 0.18 },
        { at: "s2:And", off: 1.98, pose: "descend", dur: 0.18 },
        { at: "s2:And", off: 2.2, pose: "qiyam", dur: 0.22 },
        // s3: ruhig und richtig
        { at: "s3:bow.", off: 0.35, pose: "ruku", dur: 0.6 },
        { at: "s3:When", off: 0.35, pose: "stand", dur: 0.5 },
        { at: "s3:forehead", off: 0.25, pose: "descend", dur: 0.38 },
        { at: "s3:touches", off: 0.15, pose: "kneel", dur: 0.45 },
        { at: "s3:ground.", off: 0.35, pose: "sujud", dur: 0.7 },
        // s7: neu aus dem Stehen (I'tidal) langsam hinab, dann bleiben
        { at: "s7:So", off: -0.2, pose: "stand", dur: 0.01 },
        { at: "s7:down,", off: 0.1, pose: "descend", dur: 0.6 },
        { at: "s7:don't", off: 0.2, pose: "kneel", dur: 0.6 },
        { at: "s7:Stay", off: -0.05, pose: "sujud", dur: 0.75 },
      ],
      scenes: { s4: "hadith", s5: "verse", s6: "rows" },
    },
  },
  notes: [
    "Kernbeleg: Sahih Muslim 482 (sunnah.com/muslim:482; im Datensatz fawazahmed0 Nr. 1083, Buch 4, Hadith 245). Grad: Sahih nach Sammlung.",
    "Die Bodenkontakte der Figur im Sujud folgen Sahih al-Bukhari 812 (Stirn mit Nasenspitze, beide Haende, beide Knie, Zehen beider Fuesse). Die Unterarme liegen nicht auf dem Boden, die Ellbogen sind angehoben.",
    "Nicht behauptet: dass die Niederwerfung besser sei als langes Stehen. Darueber gibt es Ikhtilaf (u. a. Muslim 756 'Das beste Gebet ist langes Stehen'); das Video sagt nur, was der Hadith sagt: in der Niederwerfung ist der Diener seinem Herrn am naechsten.",
    "Haende im Stehen: die Figur legt die Haende in der Mitte des Rumpfes uebereinander. Die Lage (Brust, unter der Brust, unter dem Nabel, oder Arme seitlich nach maalikitischer Praxis) ist zwischen den Rechtsschulen umstritten; das Bild entscheidet die Frage nicht und das Video spricht nicht darueber.",
    "Beim Hinabgehen setzt die Figur erst die Knie, dann die Haende auf (Mehrheitsansicht der Hanafiten, Schafiiten, Hanbaliten); die Malikiten bevorzugen Haende zuerst. Das Video spricht nicht darueber.",
    "Frauenfiguren sind vollstaendig schwarz bedeckt (nur weisse Kontur); Haende und Koerperform sind nicht zu sehen. Frauen beten in einer eigenen Reihe hinter den Maennern.",
    "Keine Darstellung von Propheten, Gefaehrten, Engeln oder Allah. Waehrend des Prophetenzitats bleibt die Figur ein gewoehnlicher Betender (Diener), gedimmt.",
    "'And so many of us rush right through it.' ist eine Beobachtung, keine religioese Aussage (als Nebensache markiert).",
    "'don't rush. Stay there.' stuetzt sich auf Bukhari 757 ('prostrate till you feel at ease during your prostration'); 'And ask.' auf Muslim 482 ('so make supplication').",
    "Aussprache (Quran, Lord, Prophet) konnte ich nicht hoeren; bitte die Sprachspur anhoeren. Arabischer Text (Uthmani) von Quran.com.",
  ],
};
