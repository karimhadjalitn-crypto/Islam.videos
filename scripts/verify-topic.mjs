// Verifikations-Tor + Pruefbericht fuer ein Thema. Exit 1 bei hartem Stopp.
//   node --use-env-proxy scripts/verify-topic.mjs content/ikhlas/research.mjs
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { verify } from "../src/verify/gate.mjs";
import { writeReport } from "../src/verify/report.mjs";
import { toSpoken } from "../src/audio/pronounce.mjs";
import { formatOf } from "../src/audio/duration.mjs";

const { research } = await import(pathToFileURL(resolve(process.argv[2])).href);
const result = await verify(research);
if (research.loop === undefined) { result.scriptProblems.push("loop fehlt (nahtloser Loop, Feedback v3)"); result.stop = true; }
if (research.hookType === undefined) { result.scriptProblems.push("hookType fehlt (Hook-Rotation, Feedback v3)"); result.stop = true; }
// Skript-Laenge (Format-Budget): gesprochene Woerter muessen in das 61-63-s-Fenster passen.
const spoken = toSpoken((research.script ?? []).map((x) => x.text).join(" ")).spokenText.split(/\s+/).length;
const wb = formatOf(research.format?.type).wordBudget;
if (spoken < wb.min || spoken > wb.max) { result.scriptProblems.push(`Skript hat ${spoken} gesprochene Woerter, erlaubt sind ${wb.min}-${wb.max} (sonst verfehlt das Video das Zeitfenster des Formats)`); result.stop = true; }
// Platzhalter aus scripts/new-topic.mjs duerfen nicht im Video landen.
if (JSON.stringify(research).includes("TODO")) { result.scriptProblems.push("Recherche enthaelt noch TODO-Platzhalter"); result.stop = true; }
// Format A/B: Rollenfolge und Angaben pruefen.
if (research.format?.type === "B") {
  const F = research.format;
  const roles = research.script.map((x) => x.role);
  const firstOther = roles.findIndex((r) => r !== "hook");
  const okOrder = roles[0] === "hook" && roles.at(-1) === "close" && roles[firstOther] === "reveal" && roles.slice(firstOther + 1, -1).every((r) => ["scholar", "verses", "insight", "list"].includes(r)) && roles.filter((r) => r === "reveal").length === 1;
  if (!okOrder) { result.scriptProblems.push("Format B: Rollenfolge muss hook (1+), reveal, dann scholar/verses/insight/list, zuletzt close sein"); result.stop = true; }
  if (!F.verses?.length) { result.scriptProblems.push("format.verses fehlt"); result.stop = true; }
  for (const s of research.script) for (const m of s.marks ?? []) if (!F.verses.includes(m.verse) || !s.text.split(/\s+/).includes(m.word)) { result.scriptProblems.push(`Satz ${s.id}: Markierung ${m.word}/${m.verse} passt nicht`); result.stop = true; }
  for (const it of F.list ?? []) if (!research.script.some((s) => s.role === "list" && s.text.split(/\s+/).includes(it.at))) { result.scriptProblems.push(`format.list: Wort "${it.at}" steht in keinem list-Satz`); result.stop = true; }
  if ((F.list?.length ?? 0) && !research.script.some((s) => s.role === "list")) { result.scriptProblems.push("format.list ohne list-Satz"); result.stop = true; }
} else if (research.format) {
  const F = research.format;
  const want = ["hook", "title", ...F.verses.flatMap(() => ["verse", "explain"]), "hadith", "close"];
  if (JSON.stringify(research.script.map((x) => x.role)) !== JSON.stringify(want)) { result.scriptProblems.push(`Format A: Rollenfolge muss ${want.join(", ")} sein`); result.stop = true; }
  for (const k of ["hook", "title", "explain", "hadith", "closing"]) if (!F[k]) { result.scriptProblems.push(`format.${k} fehlt`); result.stop = true; }
}
// Figuren-Videos (Karim 2026-12-15): Hook-Check Pflicht (R5/R6: Kontext, Lean, Payoff, Snapback) und Laengenhinweis (Ziel kurz).
if (research.format?.figure) {
  const h = research.hook;
  const miss = ["context", "lean", "payoffAt", "snapback"].filter((k) => !h?.[k]);
  if (miss.length) { result.scriptProblems.push(`hook-Check fehlt oder unvollstaendig (${miss.join(", ")}): research.hook = { context, lean, payoffAt, snapback } ausfuellen (Kontext im ersten Satz? Frage/Neugier? wo kommt die Antwort? wo die Wendung?)`); result.stop = true; }
  else result.hook = h;
  if (spoken > 85) result.hints = [...(result.hints ?? []), `Laenge: ${spoken} gesprochene Woerter (ca. ${Math.round(spoken / 2.7)} s). Karim will eher kuerzer (Ziel 20-35 s); Wiederholungen und Fuellsaetze zuerst kuerzen und ihm Kuerzungsvorschlaege machen.`];
}
result.wordCount = spoken;
result.notes = research.notes;
console.log("Pruefbericht:", writeReport(result));
console.log(result.stop ? "VERIFIKATIONS-TOR: HARTER STOPP" : "VERIFIKATIONS-TOR: BESTANDEN");
for (const p of result.scriptProblems) console.log(" -", p);
for (const r of result.results) for (const p of r.status === "GESTOPPT" ? r.problems : []) console.log(` - ${r.id}: ${p}`);
console.log(result.results.map((r) => `${r.id}:${r.status}`).join("  "));
process.exit(result.stop ? 1 : 0);
