// Verifikations-Tor + Pruefbericht fuer ein Thema. Exit 1 bei hartem Stopp.
//   node --use-env-proxy scripts/verify-topic.mjs content/ikhlas/research.mjs
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { verify } from "../src/verify/gate.mjs";
import { writeReport } from "../src/verify/report.mjs";
import { toSpoken } from "../src/audio/pronounce.mjs";
import { config } from "../src/audio/duration.mjs";

const { research } = await import(pathToFileURL(resolve(process.argv[2])).href);
const result = await verify(research);
if (research.loop === undefined) { result.scriptProblems.push("loop fehlt (nahtloser Loop, Feedback v3)"); result.stop = true; }
if (research.hookType === undefined) { result.scriptProblems.push("hookType fehlt (Hook-Rotation, Feedback v3)"); result.stop = true; }
// Skript-Laenge (Format-Budget): gesprochene Woerter muessen in das 61-63-s-Fenster passen.
const spoken = toSpoken((research.script ?? []).map((x) => x.text).join(" ")).spokenText.split(/\s+/).length;
const wb = config.wordBudget;
if (spoken < wb.min || spoken > wb.max) { result.scriptProblems.push(`Skript hat ${spoken} gesprochene Woerter, erlaubt sind ${wb.min}-${wb.max} (sonst verfehlt das Video das 61-63-s-Fenster)`); result.stop = true; }
// Platzhalter aus scripts/new-topic.mjs duerfen nicht im Video landen.
if (JSON.stringify(research).includes("TODO")) { result.scriptProblems.push("Recherche enthaelt noch TODO-Platzhalter"); result.stop = true; }
// Format A: Rollenfolge und Angaben pruefen.
if (research.format) {
  const F = research.format;
  const want = ["hook", "title", ...F.verses.flatMap(() => ["verse", "explain"]), "hadith", "close"];
  if (JSON.stringify(research.script.map((x) => x.role)) !== JSON.stringify(want)) { result.scriptProblems.push(`Format A: Rollenfolge muss ${want.join(", ")} sein`); result.stop = true; }
  for (const k of ["hook", "title", "explain", "hadith", "closing"]) if (!F[k]) { result.scriptProblems.push(`format.${k} fehlt`); result.stop = true; }
}
result.wordCount = spoken;
result.notes = research.notes;
console.log("Pruefbericht:", writeReport(result));
console.log(result.stop ? "VERIFIKATIONS-TOR: HARTER STOPP" : "VERIFIKATIONS-TOR: BESTANDEN");
for (const p of result.scriptProblems) console.log(" -", p);
for (const r of result.results) for (const p of r.status === "GESTOPPT" ? r.problems : []) console.log(` - ${r.id}: ${p}`);
console.log(result.results.map((r) => `${r.id}:${r.status}`).join("  "));
process.exit(result.stop ? 1 : 0);
