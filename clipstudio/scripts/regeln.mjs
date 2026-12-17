// Regelpruefung ohne Modell (Karim, 2026-12-17). Prueft nur Regeln, keine Inhalte.
//   node clipstudio/scripts/regeln.mjs <slug>
// Rot (Exit 1): Regelverstoss (Zeilen, Zeichen, Arabisch-Position, Start).
// Offene Fragen (Exit 0): Quellen/Aussagen ohne Pruefvermerk. Die Pruefung selbst macht das starke Modell
// (Opus) und Karim entscheidet; dieses Skript blockiert nicht von sich aus.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const studio = join(dirname(fileURLToPath(import.meta.url)), "..");
const slug = process.argv[2];
if (!slug) { console.error("Aufruf: node clipstudio/scripts/regeln.mjs <slug>"); process.exit(2); }
const content = join(studio, "content", slug);
const { clip } = await import(pathToFileURL(join(content, "clip.mjs")).href);
const words = JSON.parse(readFileSync(join(content, "words.json"), "utf8"));
const MAXC = { s: 35, m: 20, l: 11, xl: 8, xxl: 6 }; // Zeichen pro Zeile, gemessen an ayman-10 (m 24 und l 12-13 brachen um)
const rot = [], frage = [];

// 1. Textzeilen: hoechstens 2 Zeilen pro Block, Zeichenlaenge je Groesse
for (const [i, s] of (clip.scenes ?? []).entries()) {
  const lines = s.block?.lines ?? [];
  // sichtbare Zeilen schaetzen: eine Zeile, die laenger als MAXC ist, bricht um. Zusammen hoechstens 2.
  const vis = lines.map((l) => {
    const txt = l.w.map((k) => (clip.replace?.[k] ?? words[k]?.text ?? "").replace(/[.,;:!?]+$/, "")).filter(Boolean).join(" ");
    return { txt, size: l.size, n: Math.max(1, Math.ceil(txt.length / (MAXC[l.size] ?? 99))) };
  });
  const total = vis.reduce((a, v) => a + v.n, 0);
  if (total > 2) rot.push(`Szene ${i}: ca. ${total} sichtbare Zeilen (max 2): ${vis.map((v) => `"${v.txt}" (${v.size}, ${v.txt.length} Zeichen)`).join(" + ")}`);
  if (s.arabic && (s.arabic.y < 1360 || s.arabic.y > 1430)) rot.push(`Szene ${i}: Arabisch y ${s.arabic.y} ausserhalb 1360-1430`);
}

// 2. Start: Video beginnt bei 0,0 mit dem Redner, erstes Wort gross (Start-Regel 2026-12-17)
const s0 = clip.scenes?.[0];
if (s0 && (s0.start ?? 0) !== 0) rot.push(`Szene 0 beginnt bei Wort ${s0.start}, nicht bei 0`);
if (clip.opening !== false && s0?.block) {
  const L = s0.block.lines[0];
  if (L && !["l", "xl", "xxl"].includes(L.size)) frage.push(`Start: erste Zeile ist "${L.size}", nicht gross. Kuerzen oder bewusst klein lassen? (Karim fragen)`);
}

// 3. Quellen und Aussagen: nur melden, wenn kein Pruefvermerk steht
for (const v of clip.verses ?? []) {
  if (!/gepr/i.test(v.note ?? "") && !/gepr/i.test(v.status ?? "")) frage.push(`Vers ${v.ref ?? "?"}: kein Pruefvermerk`);
}
for (const c of clip.claims ?? []) {
  if (!/gepr|markiert|ok/i.test(c.status ?? "") || /gefragt|offen/i.test(c.status ?? "") || /gefragt/i.test(c.kind ?? "")) {
    frage.push(`Aussage "${c.text}": ${c.status ?? "ohne Status"} (${c.kind ?? ""})`);
  }
}

console.log(`Regeln ${slug}: ${rot.length} Verstoesse, ${frage.length} offene Fragen`);
for (const r of rot) console.log(`ROT: ${r}`);
for (const f of frage) console.log(`FRAGE: ${f}`);
if (existsSync(join(content, "timeline.json"))) console.log("Hinweis: timeline.json vorhanden, LESEN/START-Warnungen stehen im Zeitplan-Lauf.");
process.exit(rot.length ? 1 : 0);
