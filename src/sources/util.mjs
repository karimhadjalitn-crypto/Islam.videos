import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const cacheDir = join(root, "cache");

// Holt JSON; grosse Dateien (Hadith-Sammlungen) werden unter cache/ abgelegt.
export async function fetchJson(url, { cacheName } = {}) {
  const file = cacheName && join(cacheDir, cacheName);
  if (file && existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} bei ${url}`);
  const text = await res.text();
  if (file) {
    mkdirSync(cacheDir, { recursive: true });
    writeFileSync(file, text);
  }
  return JSON.parse(text);
}

export const stripHtml = (s) =>
  s
    .replace(/<sup[^>]*>.*?<\/sup>/gs, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"');

const norm = (s) => s.replace(/\s+/g, " ").trim();

// Ist `quote` woertlich (bis auf Leerraum) in `text` enthalten?
export const findQuote = (text, quote) => !!quote && norm(stripHtml(text)).includes(norm(quote));
