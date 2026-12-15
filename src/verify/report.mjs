import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

function source(ev) {
  const out = [];
  if (ev.verse) out.push(`Quran ${ev.verse.ref} (${ev.verse.translation}) · ${ev.verse.url}`);
  if (ev.hadith) out.push(`${ev.hadith.collection} Nr. ${ev.hadith.number} · ${ev.hadith.url}`);
  if (ev.scholars) for (const s of ev.scholars) out.push(`${s.name}, ${s.work}${s.ref ? ", " + s.ref : ""}${s.url ? " · " + s.url : ""}`);
  if (ev.computed) out.push(`Nachgerechnet: ${ev.computed.what ?? ""} = ${ev.computed.actual}`);
  return out.join("<br>") || "–";
}

export function renderReport(result) {
  const L = [];
  L.push(`# Prüfbericht: ${result.topic}`, "", `Video: \`${result.slug}\``);
  L.push("", result.stop ? "**Status: GESTOPPT – kein Render.** Details unter „Blockiert“." : "**Status: Verifikations-Tor bestanden.** Markierte Punkte stehen unten.", "");

  L.push("## Aussagen", "", "| Aussage | Quelle · Referenz/Link | Grad | Tafsir-Zitat | Ikhtilaf | Status |", "|---|---|---|---|---|---|");
  for (const r of result.results) {
    const e = r.evidence;
    const cell = (s) => String(s ?? "–").replace(/\|/g, "\\|").replace(/\n/g, " ");
    const tafsir = e.tafsir ? `„${e.tafsir.quote}“ (${e.tafsir.edition}, ${e.tafsir.ref})` : "–";
    const ik = e.ikhtilaf ? (e.ikhtilaf.status === "none" ? `keiner gefunden (${e.ikhtilaf.checkedSources.join(", ")})` : `vorhanden: ${e.ikhtilaf.positions.map((p) => p.name).join(" / ")}`) : "–";
    const grade = e.hadith ? (e.hadith.grade ? `${e.hadith.grade} (${e.hadith.basis})` : "nicht verwendbar") : "–";
    L.push(`| ${cell(r.sentence)} | ${source(e)} | ${cell(grade)} | ${cell(tafsir)} | ${cell(ik)} | ${r.status} |`);
  }

  const blocked = [...result.scriptProblems, ...result.results.filter((r) => r.status === "GESTOPPT").flatMap((r) => r.problems.map((p) => `${r.id}: ${p}`))];
  L.push("", "## Blockiert", "");
  L.push(...(blocked.length ? blocked.map((b) => `- ${b}`) : ["Nichts."]));

  const flagged = result.results.filter((r) => r.status === "markiert" || (r.marks.length && r.status !== "GESTOPPT"));
  L.push("", "## Markiert, bitte selbst prüfen", "");
  L.push(...(flagged.length ? flagged.flatMap((r) => [...r.marks, ...r.problems].map((m) => `- ${r.id} („${r.sentence}“): ${m}`)) : ["Nichts."]));
  for (const n of result.notes ?? []) L.push(`- Hinweis: ${n}`);
  for (const n of result.hints ?? []) L.push(`- Hinweis: ${n}`);
  if (result.hook) {
    L.push("", "## Hook-Check (Kontext · Lean · Payoff · Snapback)", "");
    L.push(`- Kontext: ${result.hook.context}`, `- Lean (Neugier): ${result.hook.lean}`, `- Antwort/Payoff: ${result.hook.payoffAt}`, `- Wendung (Snapback): ${result.hook.snapback}`);
    L.push("- Der Anfang (welcher Satz zuerst) bleibt Karims Entscheidung; bei schwachem Hook nur Vorschlag machen.");
  }
  L.push("");
  return L.join("\n");
}

export function writeReport(result, outDir) {
  const dir = outDir ?? join(root, "output", result.slug);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "pruefbericht.md");
  writeFileSync(file, renderReport(result));
  return file;
}
