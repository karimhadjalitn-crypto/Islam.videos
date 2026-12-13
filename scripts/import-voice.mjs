// Legt die vom ElevenLabs-Connector erzeugte Sprachspur fuer ein Thema ab und prueft die Wortanzahl gegen das Skript.
// Aufruf: node --use-env-proxy scripts/import-voice.mjs <slug> <audio.mp3> <words.json>
//   words.json: Liste [{text,start,end}] (aus dem Status-Ergebnis des Connectors, Feld "words"), oder ein Objekt mit "words".
import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { toSpoken } from "../src/audio/pronounce.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [slug, audio, wordsFile] = process.argv.slice(2);
if (!slug || !audio || !wordsFile) throw new Error("Aufruf: node scripts/import-voice.mjs <slug> <audio.mp3> <words.json>");
const { research } = await import(pathToFileURL(join(root, "content", slug, "research.mjs")).href);
const j = JSON.parse(readFileSync(wordsFile, "utf8"));
const words = (Array.isArray(j) ? j : j.words).map((w) => ({ text: w.text, start: w.start, end: w.end }));
const expected = toSpoken(research.script.map((s) => s.text).join(" ")).spokenText.split(/\s+/).length;
if (words.length !== expected) throw new Error(`Wortanzahl passt nicht: Sprachspur ${words.length}, Skript ${expected}. Stimme mit dem Text aus content/${slug}/voice-script.txt erzeugen.`);
mkdirSync(join(root, "assets", "voice"), { recursive: true });
copyFileSync(audio, join(root, "assets", "voice", `${slug}-raw.mp3`));
writeFileSync(join(root, "assets", "voice", `${slug}-raw.words.json`), JSON.stringify(words));
console.log(`Sprachspur abgelegt: assets/voice/${slug}-raw.mp3 (${words.length} Woerter)`);
