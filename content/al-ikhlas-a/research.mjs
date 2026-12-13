// Beispiel/Testdaten fuer Format A: dieselbe Recherche wie al-Ikhlas v4, nur mit Rollen und Format-Angaben.
// Dient als Referenz fuer scripts/new-topic.mjs und als Trockenlauf der Pipeline (ohne neue Stimme).
import { research as base } from "../ikhlas/research.mjs";

const roles = ["hook", "title", "verse", "explain", "verse", "explain", "verse", "explain", "verse", "explain", "hadith", "close"];
export const research = {
  ...base,
  slug: "al-ikhlas-a",
  version: "fixture",
  script: base.script.map((s, i) => ({ ...s, role: roles[i] })),
  format: {
    type: "A",
    surah: 112,
    verses: [1, 2, 3, 4],
    hook: { splitAt: "But", ring: "worth." },
    title: { counterWord: "Chapter", countWord: "Four" },
    explain: [
      { label: "TAFSIR IBN KATHIR", source: "Tafsir Ibn Kathir (Abridged) · 112:1" },
      { label: "TAFSIR AT-TABARI & IBN KATHIR", source: "Tafsir at-Tabari & Ibn Kathir (Abridged) · 112:2" },
      { label: "TAFSIR IBN KATHIR", source: "Tafsir Ibn Kathir (Abridged) · 112:3" },
      { label: "IBN KATHIR ASKS", source: "Tafsir Ibn Kathir (Abridged) · 112:4" },
    ],
    hadith: { collection: "bukhari", number: 5013, from: "والذي نفسي بيده", to: "القرآن", label: "SAHIH AL-BUKHARI · 5013", quoteFrom: "By" },
    closing: { center: "One", rings: ["Eternal Refuge", "Not begotten", "No equal"], ringWords: [0, 2, 4] },
  },
};
