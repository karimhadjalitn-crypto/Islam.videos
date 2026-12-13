// Legt ein neues Thema (Format A) an: Recherche-Vorlage mit den aus den Quellen geholten Versen plus Tafsir-Texte zum Lesen.
// Aufruf: node --use-env-proxy scripts/new-topic.mjs <slug> <sure-nr> [--hadith bukhari:5013]
// Danach: content/<slug>/research.mjs ausfuellen (alle TODO ersetzen), dann: node --use-env-proxy scripts/make-video.mjs <slug>
import { writeFileSync, mkdirSync, existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { getChapter, getVerse, getTafsirText } from "../src/sources/quran.mjs";
import { getHadith, acceptableGrade } from "../src/sources/hadith.mjs";
import { config } from "../src/audio/duration.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [slug, surahArg] = process.argv.slice(2);
const surah = Number(surahArg);
if (!slug || !Number.isInteger(surah)) throw new Error("Aufruf: node scripts/new-topic.mjs <slug> <sure-nr> [--hadith sammlung:nummer]");
const hi = process.argv.indexOf("--hadith");
const [hCol, hNum] = hi > -1 ? process.argv[hi + 1].split(":") : [];
const dir = join(root, "content", slug);
if (existsSync(join(dir, "research.mjs"))) throw new Error(`content/${slug}/research.mjs existiert schon; nichts ueberschrieben`);
mkdirSync(join(dir, "quellen"), { recursive: true });

const ch = await getChapter(surah);
const verses = [];
for (let a = 1; a <= ch.verses; a++) verses.push(await getVerse(surah, a));
if (ch.verses > 6) console.log(`Hinweis: ${ch.verses} Verse. Format A zeigt je Vers eine Szene; mehr als 6 sprengt die Laenge. Waehle eine Auswahl in format.verses.`);

// Tafsir-Texte zum Lesen: Ibn Kathir (169, englisch) und at-Tabari (15, arabisch) fuer jeden Vers (Quran.com-Ressourcen).
const tafsirDump = async (id, name) => {
  const seen = new Set();
  let out = `# ${name} zu Sure ${surah} (${ch.name}), Quelle: Quran.com-Ressource ${id}\n\n`;
  for (let a = 1; a <= ch.verses; a++) {
    const t = await getTafsirText(id, surah, a);
    if (seen.has(t)) { out += `## ${surah}:${a}\n(gleicher Text wie oben)\n\n`; continue; }
    seen.add(t);
    out += `## ${surah}:${a}\n${t}\n\n`;
  }
  return out;
};
writeFileSync(join(dir, "quellen", "ibn-kathir.txt"), await tafsirDump(169, "Ibn Kathir (Abridged)"));
writeFileSync(join(dir, "quellen", "at-tabari.txt"), await tafsirDump(15, "at-Tabari"));

let hadithInfo = "TODO: Hadith waehlen (--hadith sammlung:nummer)";
if (hCol) {
  const h = await getHadith(hCol, Number(hNum));
  const g = acceptableGrade(h);
  hadithInfo = `${h.collection} ${hNum}: ${g.ok ? g.grade : "NICHT belegt (" + (g.basis ?? "") + ")"}`;
  writeFileSync(join(dir, "quellen", "hadith.txt"), `# ${h.collection} Nr. ${hNum} (${g.ok ? g.grade : "Grad nicht belegt"})\n\n${h.english}\n\n${h.arabic}\n`);
}

// Hook-Typ: der naechste Typ der Rotation, der sich vom letzten Video unterscheidet.
const TYPES = ["story", "open-question", "direct-question", "most-people-dont-know", "most-people-mistake", "number"];
const hist = JSON.parse(readFileSync(join(root, "config", "hook-history.json"), "utf8")).history;
const last = hist.at(-1)?.hookType;
const hookType = TYPES[(TYPES.indexOf(last) + 1) % TYPES.length];

const vq = (v) => v.english.replace(/["“”]/g, "").replace(/,\s*$/, "");
const src = `// Recherche und Skript: Sure ${surah} (${ch.name}). Format A. ALLE "TODO" ersetzen; das Verifikations-Tor prueft jedes Zitat woertlich gegen die Quellen.
// Quellen zum Lesen: content/${slug}/quellen/ (Ibn Kathir, at-Tabari${hCol ? ", Hadith" : ""}). Regeln: siehe CLAUDE.md und feedback.md.
// Skriptlaenge: ${config.wordBudget.min}-${config.wordBudget.max} gesprochene Woerter (sonst verfehlt das Video das 61-63-s-Fenster).
// Nichts Arabisches im gesprochenen Text (auch keine Begriffe wie As-Samad); Verse werden englisch (Saheeh International) gesprochen.
import { getChapter } from "../../src/sources/quran.mjs";

const ch = await getChapter(${surah});
const ikNone = (summary, checkedSources) => ({ checked: true, status: "none", summary, checkedSources });

export const research = {
  slug: ${JSON.stringify(slug)},
  version: "v1",
  hookType: ${JSON.stringify(hookType)}, // Vorschlag der Rotation (letzter Typ: ${last ?? "keiner"}); aendern nur auf einen anderen Typ
  // Loop: der letzte Satz endet mit dieser Bruecke und laeuft nahtlos in den ersten Satz (Hook-Satz muss dazu passen: "<Bruecke> <Hook>").
  loop: { bridge: "TODO And yet," },
  topic: ${JSON.stringify(`Surah ${ch.name} (${surah})`)},
  claims: [
    // Beispiele (Formen siehe content/ikhlas/research.mjs):
    //  { id: "o-hook", sentence: "<Hook-Satz>", kind: "other" }                      // Zuspitzung, wird im Bericht als solche markiert
    //  { id: "c-id", sentence: "...", kind: "numeric", computed: { what: "Kapitelnummer", expected: ${surah}, actual: ch.id } }
${verses.map((v, i) => `    { id: "v${i + 1}", sentence: "TODO Satz, der Vers ${i + 1} spricht", kind: "quran-quote", verse: { surah: ${surah}, ayah: ${i + 1}, quote: ${JSON.stringify(vq(v))} } },`).join("\n")}
    // je Erklaerung: { id: "l1", sentence: "...", kind: "quran-lesson", verse: { surah: ${surah}, ayah: 1 },
    //   tafsir: { surah: ${surah}, ayah: 1, edition: "en", quote: "<woertlich aus quellen/ibn-kathir.txt>" },
    //   ikhtilaf: ikNone("<Befund aus at-Tabari/Ibn Kathir>", ["Tafsir at-Tabari ${surah}:1", "Tafsir Ibn Kathir (Abridged) ${surah}:1"]) }
    //   (bei vorhandenem Ikhtilaf: status "present" mit positions, siehe ikhlas l2/l4)
    // Hadith: { id: "h1", sentence: "...", kind: "hadith", hadith: { collection: ${JSON.stringify(hCol ?? "bukhari")}, number: ${hNum ?? "TODO"}, quote: "<woertlich aus quellen/hadith.txt>" } }
  ],
  // Skript in Rollen: hook, title, je Vers verse + explain, hadith, close. keys = Schluesselwoerter (farbig + Klang).
  script: [
    { id: "s1", role: "hook", text: "TODO Hook", religious: false, claims: ["o-hook"], keys: [] },
    { id: "s2", role: "title", text: "TODO Chapter <Zahl in Worten>. <N> short verses. Let's open them.", religious: true, claims: [], keys: [] },
${verses.map((_, i) => `    { id: "s${3 + i * 2}", role: "verse", text: "TODO Verse ${i + 1}. <Vers englisch, woertlich wie claim v${i + 1}>", religious: true, claims: ["v${i + 1}"], keys: [] },
    { id: "s${4 + i * 2}", role: "explain", text: "TODO Erklaerung (Ibn Kathir)", religious: true, claims: ["l${i + 1}"], keys: [] },`).join("\n")}
    { id: "s${3 + verses.length * 2}", role: "hadith", text: "TODO <Frage>? The Prophet, peace be upon him, said: <Hadith-Zitat>.", religious: true, claims: ["h1"], keys: [] },
    { id: "s${4 + verses.length * 2}", role: "close", text: "TODO <Pointe>. TODO And yet,", religious: true, claims: [], keys: [] },
  ],
  // Bild- und Klangangaben fuer Format A (Woerter muessen im jeweiligen Satz vorkommen, mit Satzzeichen wie im Skript).
  format: {
    type: "A",
    surah: ${surah},
    verses: [${verses.map((_, i) => i + 1).join(", ")}],
    hook: { splitAt: "TODO Wort, ab dem die zweite Hook-Zeile beginnt", ring: "TODO Wort fuer den Fragezeichen-Ring (oder weglassen)" },
    title: { counterWord: "Chapter", countWord: "TODO Zahlwort der Verse" },
    explain: [
${verses.map((_, i) => `      { label: "TAFSIR IBN KATHIR", source: "Tafsir Ibn Kathir (Abridged) · ${surah}:${i + 1}" },`).join("\n")}
    ],
    // Hadith-Ausschnitt (arabisch, ohne Vokalzeichen) von/bis; quoteFrom = erstes Wort des Zitats im Satz
    hadith: { collection: ${JSON.stringify(hCol ?? "bukhari")}, number: ${hNum ?? 0}, from: "TODO", to: "TODO", label: "TODO SAHIH AL-BUKHARI · NR", quoteFrom: "TODO" },
    // Schlussbild: Ringe (je ein Wort-Index im close-Satz, an dem der Ring erscheint)
    closing: { center: "TODO", rings: ["TODO", "TODO", "TODO"], ringWords: [0, 2, 4] },
  },
  notes: [
    "Ehrliche Hinweise fuer den Pruefbericht: was nicht maschinell belegt ist (z. B. Hook als Zuspitzung, Ikhtilaf-Negativbefund aus eigener Lektuere, gekuerzte Ibn-Kathir-Ausgabe, kein Tanzil-Abgleich).",
  ],
};
`;
writeFileSync(join(dir, "research.mjs"), src);
console.log(`Angelegt: content/${slug}/research.mjs (+ quellen/)  | Hadith: ${hadithInfo} | Hook-Typ-Vorschlag: ${hookType}`);
console.log(`Verse: ${ch.verses}. Naechster Schritt: TODO ersetzen, dann  node --use-env-proxy scripts/make-video.mjs ${slug}`);
