import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { getVerse, getTafsir, getTafsirText } from "../sources/quran.mjs";
import { getHadith, acceptableGrade, quoteInHadith } from "../sources/hadith.mjs";
import { findQuote } from "../sources/util.mjs";

// Anspruchstypen:
//  quran-quote       woertlich zitierter Vers                       -> Vers muss existieren, Text aus Quelle
//  quran-lesson      Lehre, die aus einem Vers gezogen wird         -> Tafsir-Zitat (woertlich) + Ikhtilaf-Pruefung
//  hadith            zitierter Hadith                               -> Sahih/Hasan mit belegtem Grad, Text aus Quelle
//  hadith-explanation Erklaerung eines Hadith                       -> Hadith wie oben + Gelehrte (Name+Werk) + Ikhtilaf-Pruefung
//  academic          modern-akademische Aussage                     -> nur mit klassischer Stuetze, sonst raus
//  numeric           Zaehlung/Zahl/Muster                           -> selbst nachgerechnet (computed.expected === computed.actual)
//  other             Nebensache ohne religioese Tragweite           -> nur markieren
const HARD = new Set(["quran-lesson", "hadith", "hadith-explanation", "academic", "numeric"]);
const NEEDS_IKHTILAF = new Set(["quran-lesson", "hadith-explanation"]);

// Positionen mit tafsirId werden woertlich gegen die Quelle geprueft; die uebrigen bleiben als "markiert" stehen.
async function checkIkhtilaf(c, problems, marks, ev) {
  const k = c.ikhtilaf;
  if (!k || k.checked !== true) return problems.push("Ikhtilaf-Pruefung fehlt (Pflicht bei Lehren aus Vers/Hadith)");
  ev.ikhtilaf = k;
  if (k.status === "none") {
    if (!k.summary || !(k.checkedSources?.length > 0)) problems.push("Ikhtilaf 'keiner gefunden' ohne Angabe, welche Quellen geprueft wurden");
    else marks.push(`Ikhtilaf-Befund "keiner" beruht auf Lektuere von: ${k.checkedSources.join("; ")} (Negativbefund, nicht maschinell pruefbar)`);
  } else if (k.status === "present") {
    if (!(k.positions?.length >= 2)) problems.push("Ikhtilaf vorhanden, aber weniger als zwei Positionen mit Quelle angegeben");
    if (k.presentedAsOnlyPosition) problems.push("Video stellt eine Position als einzige dar, obwohl legitimer Ikhtilaf besteht");
    for (const p of k.positions ?? []) {
      if (!p.tafsirId) {
        marks.push(`Position "${p.name}" ohne maschinell pruefbare Quelle`);
        continue;
      }
      try {
        const text = await getTafsirText(p.tafsirId, p.surah, p.ayah);
        if (!findQuote(text, p.quote)) problems.push(`Ikhtilaf-Zitat von "${p.name}" steht nicht woertlich in Tafsir ${p.tafsirId} zu ${p.surah}:${p.ayah}`);
      } catch (e) {
        problems.push(`Ikhtilaf-Quelle von "${p.name}" nicht abrufbar: ${e.message}`);
      }
    }
  } else problems.push("Ikhtilaf-Status unklar (muss 'none' oder 'present' sein)");
}

async function checkHadith(h, problems, ev) {
  try {
    const rec = await getHadith(h.collection, h.number);
    const g = acceptableGrade(rec);
    ev.hadith = { collection: rec.collection, number: rec.number, url: rec.url, grade: g.ok ? g.grade : null, basis: g.basis, english: rec.english, arabic: rec.arabic };
    if (!g.ok) problems.push(`Hadith ${rec.collection} Nr. ${rec.number} nicht verwendbar: ${g.reason}`);
    if (h.quote && !quoteInHadith(rec, h.quote)) problems.push(`Zitat steht nicht woertlich in ${rec.collection} Nr. ${rec.number}`);
  } catch (e) {
    problems.push(`Hadith nicht belegbar: ${e.message}`);
  }
}

async function checkClaim(c) {
  const problems = [];
  const marks = [];
  const ev = {};

  if (c.verse) {
    try {
      const v = await getVerse(c.verse.surah, c.verse.ayah);
      ev.verse = v;
      if (c.verse.quote && !findQuote(v.english, c.verse.quote)) problems.push(`Zitat entspricht nicht Saheeh International ${v.ref}`);
    } catch (e) {
      problems.push(`Vers nicht belegbar: ${e.message}`);
    }
  } else if (c.kind === "quran-quote" || c.kind === "quran-lesson") problems.push("Vers-Referenz fehlt");

  if (c.kind === "quran-lesson") {
    const t = c.tafsir;
    if (!t?.quote) problems.push("Tafsir-Beleg fehlt (woertliches Zitat Ibn Kathir mit Vers-Referenz)");
    else {
      try {
        const tf = await getTafsir(t.surah, t.ayah);
        const side = t.edition === "ar" ? tf.arabic : tf.english;
        if (findQuote(side.text, t.quote)) ev.tafsir = { ref: tf.ref, edition: side.edition, quote: t.quote, url: tf.url };
        else problems.push(`Tafsir-Zitat steht nicht woertlich in ${side.edition} zu ${tf.ref}`);
      } catch (e) {
        problems.push(`Tafsir nicht belegbar: ${e.message}`);
      }
    }
  }

  if (c.kind === "hadith" || c.kind === "hadith-explanation") {
    if (!c.hadith) problems.push("Hadith-Referenz fehlt");
    else await checkHadith(c.hadith, problems, ev);
  }

  if (c.kind === "hadith-explanation" || c.kind === "academic") {
    const ok = (c.scholars ?? []).filter((s) => s.name && s.work);
    if (!ok.length) problems.push(c.kind === "academic" ? "Akademische Aussage ohne klassische Stuetze: entfernen oder belegen" : "Hadith-Erklaerung ohne Gelehrten (Name + Werk)");
    else {
      ev.scholars = ok;
      marks.push("Gelehrten-Beleg (Name/Werk) nicht maschinell pruefbar: bitte selbst gegenlesen");
    }
  }

  if (c.kind === "numeric") {
    if (!c.computed || c.computed.expected !== c.computed.actual) problems.push("Zahl nicht nachgerechnet oder Ergebnis weicht ab");
    else ev.computed = c.computed;
  }

  if (NEEDS_IKHTILAF.has(c.kind)) await checkIkhtilaf(c, problems, marks, ev);

  if (c.kind === "other") marks.push("Nebensache ohne Quelle: nur markiert");
  if (!["quran-quote", "quran-lesson", "hadith", "hadith-explanation", "academic", "numeric", "other"].includes(c.kind)) problems.push(`Unbekannter Typ: ${c.kind}`);

  const stopped = problems.length > 0 && (HARD.has(c.kind) || c.kind === "quran-quote");
  const status = stopped ? "GESTOPPT" : problems.length || marks.length ? "markiert" : "belegt";
  return { id: c.id, sentence: c.sentence, kind: c.kind, status, problems, marks, evidence: ev };
}

// research: { slug, topic, script:[{id,text,religious,claims:[ids]}], claims:[...] }
const NEVER_SPEAK = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "config", "pronunciation.json"), "utf8")).neverSpeak ?? [];

export async function verify(research) {
  const results = [];
  for (const c of research.claims) results.push(await checkClaim(c));

  const ids = new Set(research.claims.map((c) => c.id));
  const scriptProblems = [];
  for (const s of research.script ?? []) {
    // Harte Regel (Feedback 2026-12-13): Arabischer Quran-Text wird nie gesprochen, nur englisch. Das Skript ist der gesprochene Text.
    if (/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(s.text)) scriptProblems.push(`Satz ${s.id} enthaelt arabische Schrift im gesprochenen Text (Arabisch wird nie vorgelesen): "${s.text}"`);
    for (const t of NEVER_SPEAK) if (new RegExp(`(^|[^A-Za-z])${t.replace(/[-]/g, "[- ]?")}([^A-Za-z]|$)`, "i").test(s.text)) scriptProblems.push(`Satz ${s.id} spricht den arabischen Begriff "${t}" aus (nie sprechen, nur im Bild zeigen)`);
    if (!s.religious) continue;
    if (!s.claims?.length) scriptProblems.push(`Satz ${s.id} traegt eine religioese Aussage, hat aber keinen Beleg: "${s.text}"`);
    for (const id of s.claims ?? []) if (!ids.has(id)) scriptProblems.push(`Satz ${s.id} verweist auf unbekannten Beleg ${id}`);
  }
  // Hook-Rotation (Feedback v3): Typ muss gesetzt sein und sich vom vorherigen Video unterscheiden.
  const TYPES = ["story", "open-question", "direct-question", "most-people-dont-know", "most-people-mistake", "number"];
  if (research.hookType !== undefined && !TYPES.includes(research.hookType)) scriptProblems.push(`hookType unbekannt (${TYPES.join(", ")})`);
  else if (research.hookType !== undefined) {
    const hist = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "config", "hook-history.json"), "utf8")).history;
    const prev = hist.filter((h) => !(h.slug === research.slug && h.version === research.version)).at(-1);
    if (prev && prev.hookType === research.hookType) scriptProblems.push(`Hook-Typ "${research.hookType}" wie beim vorherigen Video (${prev.slug} ${prev.version}); bitte wechseln`);
  }
  // Loop (Feedback v3): letzter Satz endet mit der Bruecke, die in den ersten Satz fuehrt.
  if (research.loop?.bridge && !(research.script ?? []).at(-1)?.text.trim().endsWith(research.loop.bridge)) scriptProblems.push(`Loop: letzter Satz endet nicht mit der Bruecke "${research.loop.bridge}"`);
  // Belege, die kein Satz nutzt, sind kein Fehler; Saetze ohne Beleg sind einer.

  const stop = scriptProblems.length > 0 || results.some((r) => r.status === "GESTOPPT");
  return { slug: research.slug, topic: research.topic, stop, scriptProblems, results };
}
