// Verifikations-Tor + Pruefbericht fuer ein Thema. Exit 1 bei hartem Stopp.
//   node --use-env-proxy scripts/verify-topic.mjs content/ikhlas/research.mjs
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { verify } from "../src/verify/gate.mjs";
import { writeReport } from "../src/verify/report.mjs";

const { research } = await import(pathToFileURL(resolve(process.argv[2])).href);
const result = await verify(research);
if (research.loop === undefined) { result.scriptProblems.push("loop fehlt (nahtloser Loop, Feedback v3)"); result.stop = true; }
if (research.hookType === undefined) { result.scriptProblems.push("hookType fehlt (Hook-Rotation, Feedback v3)"); result.stop = true; }
result.notes = research.notes;
console.log("Pruefbericht:", writeReport(result));
console.log(result.stop ? "VERIFIKATIONS-TOR: HARTER STOPP" : "VERIFIKATIONS-TOR: BESTANDEN");
for (const p of result.scriptProblems) console.log(" -", p);
for (const r of result.results) for (const p of r.status === "GESTOPPT" ? r.problems : []) console.log(` - ${r.id}: ${p}`);
console.log(result.results.map((r) => `${r.id}:${r.status}`).join("  "));
process.exit(result.stop ? 1 : 0);
