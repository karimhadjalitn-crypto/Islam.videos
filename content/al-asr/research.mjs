// Recherche und Skript: Surah al-Asr (103). Format B (kurz, eine Kernfrage). Zitate werden vom Verifikations-Tor woertlich geprueft.
// Kernfrage: Warum steht der Mensch im Verlust, und was ist die Ausnahme? (Ibn Kathir 103:1, at-Tabari 103:1-3)
import { getChapter, getVerse } from "../../src/sources/quran.mjs";

const ch = await getChapter(103);
const v3 = await getVerse(103, 3);
// Die vier Bedingungen aus 103:3 selbst gezaehlt (Verben: amanu, amilu, tawasaw x2), ohne Vokalzeichen.
const bare = v3.arabic.replace(/[ً-ٰٟۖ-ۭـ]/g, "");
const fourActual = ["امنوا", "عملوا", "وتواصوا"].reduce((n, w) => n + (bare.split(w).length - 1), 0);
const ikNone = (summary, checkedSources) => ({ checked: true, status: "none", summary, checkedSources });

export const research = {
  slug: "al-asr",
  version: "v1",
  hookType: "open-question", // vorheriges Video (al-Ikhlas v4): most-people-dont-know
  loop: { mode: "echo" }, // letzter Satz endet, die ersten Hook-Zeile erscheint in den letzten 0,5 s und das Video beginnt von vorn
  topic: "Surah al-Asr (103)",
  claims: [
    { id: "c-id", sentence: "Chapter one hundred and three.", kind: "numeric", computed: { what: "Kapitelnummer laut Quelle", expected: 103, actual: ch.id } },
    { id: "c-count", sentence: "Three short lines.", kind: "numeric", computed: { what: "Verszahl laut Quelle", expected: 3, actual: ch.verses } },
    {
      id: "l-hook1",
      sentence: "Allah swears by something. Then He says: every human is in loss.",
      kind: "quran-lesson",
      verse: { surah: 103, ayah: 2 },
      tafsir: { surah: 103, ayah: 1, edition: "en", quote: "Allah swears by this, that man is in Khusr, which means in loss and destruction" },
      ikhtilaf: ikNone("at-Tabari zu 103:2 erklaert khusr als Verderben und Verlust ('hlaka wa nuqsan'), wie Ibn Kathir. Der Hook nennt den Schwurgegenstand nicht (dazu siehe l-time).", ["Tafsir at-Tabari 103:2", "Tafsir Ibn Kathir (Abridged) 103:1"]),
    },
    {
      id: "l-hook2",
      sentence: "Everyone. Unless four things are true of you.",
      kind: "quran-lesson",
      verse: { surah: 103, ayah: 3 },
      tafsir: { surah: 103, ayah: 1, edition: "en", quote: "So Allah makes an exception, among the species of man being in loss, for those who believe in their hearts and work righteous deeds with their limbs" },
      ikhtilaf: ikNone("at-Tabari zu 103:3: ausgenommen sind die, die glauben, Gutes tun, sich zur Wahrheit und zur Geduld ermahnen; sachlich wie Ibn Kathir. Zu den Einzelbegriffen siehe l-four.", ["Tafsir at-Tabari 103:3", "Tafsir Ibn Kathir (Abridged) 103:1"]),
    },
    { id: "c-four", sentence: "Four things.", kind: "numeric", computed: { what: "Zahl der Bedingungen in 103:3 (amanu, amilu, tawasaw bil-haqq, tawasaw bis-sabr), aus dem arabischen Vers gezaehlt", expected: 4, actual: fourActual } },
    {
      id: "l-shafii",
      sentence: "Imam ash-Shafi'i said: if people were to ponder on this Surah, it would be sufficient for them.",
      kind: "quran-lesson",
      verse: { surah: 103, ayah: 1 },
      tafsir: { surah: 103, ayah: 1, edition: "en", quote: "If the people were to ponder on this Surah, it would be sufficient for them" },
      ikhtilaf: ikNone("Weder at-Tabari (103:1-3) noch Ibn Kathir geben dazu eine abweichende Deutung; Ibn Kathir nennt die Aussage ohne Kette (siehe Hinweise).", ["Tafsir at-Tabari 103:1-3", "Tafsir Ibn Kathir (Abridged) 103:1"]),
    },
    { id: "v12", sentence: "By time. Indeed, mankind is in loss.", kind: "quran-quote", verse: { surah: 103, ayah: 2, quote: "Indeed, mankind is in loss" } },
    { id: "v1", sentence: "By time.", kind: "quran-quote", verse: { surah: 103, ayah: 1, quote: "By time" } },
    {
      id: "l-time",
      sentence: "The popular view: the time in which every move you make, good or evil, happens.",
      kind: "quran-lesson",
      verse: { surah: 103, ayah: 1 },
      tafsir: { surah: 103, ayah: 1, edition: "en", quote: "Al-`Asr is the time in which the movements of the Children of Adam occur, whether good or evil" },
      ikhtilaf: {
        checked: true,
        status: "present",
        presentedAsOnlyPosition: false,
        summary: "'Al-Asr' wird verschieden gedeutet: Zeit/Zeitalter (at-Tabari bevorzugt: 'ad-dahr', umfasst Abend, Nacht und Tag; Ibn Kathir: verbreitete Ansicht), eine Stunde des Tages (Ibn Abbas), der Abend (al-Hasan; Zayd ibn Aslam ueber Malik). Das Video nennt die verbreitete Ansicht ausdruecklich als solche ('The popular view').",
        positions: [
          { name: "at-Tabari (Wahl): Name fuer die Zeit, umfasst Abend, Nacht und Tag", tafsirId: 15, surah: 103, ayah: 1, quote: "اسم للدهر" },
          { name: "Ibn Abbas: eine Stunde des Tages", tafsirId: 15, surah: 103, ayah: 1, quote: "العصر: ساعة من ساعات النهار" },
          { name: "al-Hasan: der Abend", tafsirId: 15, surah: 103, ayah: 1, quote: "هو العشيّ" },
          { name: "Zayd ibn Aslam (ueber Malik): der Abend; Ibn Kathir: die erste Ansicht ist die verbreitete", tafsirId: 169, surah: 103, ayah: 1, quote: "However, the first view is the popular opinion" },
        ],
      },
    },
    {
      id: "l-four",
      sentence: "Except those who believe. Who do good. Who call each other to truth. And to patience.",
      kind: "quran-lesson",
      verse: { surah: 103, ayah: 3 },
      tafsir: { surah: 103, ayah: 1, edition: "en", quote: "for those who believe in their hearts and work righteous deeds with their limbs" },
      ikhtilaf: {
        checked: true,
        status: "present",
        presentedAsOnlyPosition: false,
        summary: "Zu 'truth' und 'patience' gibt es unterschiedliche Schwerpunkte: at-Tabari (Qatada, al-Hasan): 'die Wahrheit = das Buch Allahs', 'Geduld = Gehorsam gegenueber Allah'; Ibn Kathir: Wahrheit = Gehorsam leisten und Verbotenes meiden, Geduld = gegenueber dem Schaden derer, die Gutes-Gebieten ablehnen. Das Video nennt nur die Worte des Verses (Wahrheit, Geduld) und definiert sie nicht.",
        positions: [
          { name: "Qatada/al-Hasan (at-Tabari): die Wahrheit ist das Buch Allahs", tafsirId: 15, surah: 103, ayah: 3, quote: "والحق: كتاب الله" },
          { name: "Qatada/al-Hasan (at-Tabari): Geduld ist Gehorsam gegenueber Allah", tafsirId: 15, surah: 103, ayah: 3, quote: "الصبر: طاعة الله" },
          { name: "Ibn Kathir: Wahrheit = Gehorsam und Verbotenes meiden", tafsirId: 169, surah: 103, ayah: 1, quote: "This is to perform acts of obedience and avoid the forbidden things" },
        ],
      },
    },
    { id: "o-close", sentence: "So which one are you missing?", kind: "other" },
  ],
  // Rollen (Format B): hook, reveal, scholar, verses (Vers-Nummern ueber marks), insight, list, close.
  script: [
    { id: "s1", role: "hook", text: "Allah swears by something. Then He says: every human is in loss.", religious: true, claims: ["l-hook1"], keys: ["swears", "loss."] },
    { id: "s2", role: "hook", text: "Everyone. Unless four things are true of you.", religious: true, claims: ["l-hook2"], keys: ["Everyone.", "four"] },
    { id: "s3", role: "reveal", text: "Chapter one hundred and three. Three short lines.", religious: true, claims: ["c-id", "c-count"], keys: ["three."] },
    { id: "s4", role: "scholar", text: "Imam ash-Shafi'i said: if people were to ponder on this Surah, it would be sufficient for them.", religious: true, claims: ["l-shafii"], keys: ["sufficient"] },
    { id: "s5", role: "verses", text: "By time. Indeed, mankind is in loss.", religious: true, claims: ["v1", "v12"], keys: ["time.", "loss."], marks: [{ word: "By", verse: 1 }, { word: "Indeed,", verse: 2 }] },
    { id: "s6", role: "insight", text: "The popular view: the time in which every move you make, good or evil, happens.", religious: true, claims: ["l-time"], keys: ["popular", "move"], focus: 1 },
    { id: "s7", role: "list", text: "Except those who believe. Who do good. Who call each other to truth. And to patience.", religious: true, claims: ["l-four", "c-four"], keys: ["believe.", "good.", "truth.", "patience."], marks: [{ word: "Except", verse: 3 }] },
    { id: "s8", role: "close", text: "Four things. That's the exception. So which one are you missing?", religious: true, claims: ["c-four", "o-close"], keys: ["exception.", "missing?"] },
  ],
  format: {
    type: "B",
    surah: 103,
    verses: [1, 2, 3],
    scholar: { name: "IMAM ASH-SHAFI'I", source: "Tafsir Ibn Kathir (Abridged) · 103:1" },
    list: [
      { at: "believe.", label: "BELIEVE" },
      { at: "good.", label: "DO GOOD" },
      { at: "truth.", label: "TRUTH" },
      { at: "patience.", label: "PATIENCE" },
    ],
    cta: "COMMENT YOUR NUMBER · 1–4",
    sources: { insight: "Tafsir Ibn Kathir (Abridged) · 103:1", list: "Quran · 103:3 · Saheeh International" },
  },
  notes: [
    "Hook ('Allah swears by something. Then He says: every human is in loss.' / 'Everyone. Unless four things are true of you.') gibt 103:1-3 verkuerzt wieder; 'every human' = 'mankind' (Saheeh) bzw. 'the species of man' (Ibn Kathir). Die Hook-Fragewirkung ist gewollt, die Aussagen selbst sind belegt.",
    "Die Aussage von Imam ash-Shafi'i steht bei Ibn Kathir ohne Kette (Quran.com, Ibn Kathir Abridged 103:1); Zuschreibung nicht unabhaengig geprueft.",
    "Die Bedeutung von 'al-Asr' ist umstritten (Zeit/Abend/Stunde, siehe Ikhtilaf-Eintrag l-time). Das Video sagt ausdruecklich 'The popular view'; die Saheeh-Uebersetzung lautet 'By time'.",
    "Zu 'truth' und 'patience' definiert das Video nichts, weil at-Tabari und Ibn Kathir unterschiedliche Schwerpunkte nennen (Ikhtilaf-Eintrag l-four).",
    "Der Satz 'So which one are you missing?' ist eine rhetorische Frage an den Zuschauer, keine religioese Aussage.",
    "Der Zuschauer-Hook 'Unless four things are true of you' folgt aus 103:3 (vier Verben/Bedingungen, selbst gezaehlt); er behauptet nicht, dass jemand verloren ist, sondern gibt die Struktur des Verses wieder.",
    "Die englische Ibn-Kathir-Ausgabe auf Quran.com ist die gekuerzte Fassung (Abridged). at-Tabari wird im arabischen Original gelesen; die Positionen sind woertlich gegen die Quelle geprueft.",
    "Aussprache (Imam, ash-Shafi'i, Allah, Surah, Qur'an) konnte ich nicht hoeren; bitte die Sprachspur anhoeren. Arabischer Text (Uthmani) von Quran.com, kein Tanzil-Abgleich.",
    "Die Surah-Namen und arabische Begriffe werden nicht gesprochen, nur im Bild gezeigt.",
  ],
};
