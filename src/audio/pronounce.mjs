import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const terms = JSON.parse(readFileSync(join(root, "config", "pronunciation.json"), "utf8")).terms;

// Laengste Begriffe zuerst, damit "Ibn Kathir" vor "Ibn" greift.
const entries = Object.entries(terms)
  .map(([k, ipa]) => ({ words: k.split(/\s+/), ipa }))
  .sort((a, b) => b.words.length - a.words.length);

const split = (w) => {
  const m = w.match(/^(.*?)([.,;:!?"”)\]…—-]*)$/s);
  return { core: m[1], tail: m[2] };
};

// Aus dem Anzeigetext wird der gesprochene Text. groups[i] beschreibt, welche Anzeigewoerter
// zu welchen gesprochenen Tokens gehoeren (fuer die Zuordnung der Timestamps).
export function toSpoken(display) {
  const tokens = display.trim().split(/\s+/);
  const out = [];
  const groups = [];
  for (let i = 0; i < tokens.length; ) {
    const hit = entries.find((e) => e.words.every((w, j) => tokens[i + j] && split(tokens[i + j]).core.replace(/’/g, "'").toLowerCase() === w.toLowerCase()));
    if (hit) {
      const last = split(tokens[i + hit.words.length - 1]);
      const spoken = `/${hit.ipa}/${last.tail}`;
      out.push(spoken);
      groups.push({ display: tokens.slice(i, i + hit.words.length), spoken: spoken.split(/\s+/) });
      i += hit.words.length;
    } else {
      out.push(tokens[i]);
      groups.push({ display: [tokens[i]], spoken: [tokens[i]] });
      i += 1;
    }
  }
  return { spokenText: out.join(" "), groups };
}

// Ordnet jedem Anzeigewort Start/Ende aus den Wort-Timestamps der Sprachausgabe zu.
export function alignWords(groups, spokenWords) {
  let k = 0;
  const result = [];
  for (const g of groups) {
    const slice = spokenWords.slice(k, k + g.spoken.length);
    if (slice.length !== g.spoken.length) throw new Error(`Timestamps passen nicht zum Text bei "${g.display.join(" ")}"`);
    k += g.spoken.length;
    g.display.forEach((d, j) => {
      const part = g.display.length === slice.length ? [slice[j]] : slice;
      result.push({ text: d, start: part[0].start, end: part[part.length - 1].end });
    });
  }
  if (k !== spokenWords.length) throw new Error(`${spokenWords.length - k} Timestamp-Woerter uebrig`);
  return result;
}
