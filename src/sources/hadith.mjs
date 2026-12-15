import { fetchJson, findQuote } from "./util.mjs";

// Datensatz: fawazahmed0/hadith-api (GitHub), Klassifikationen mit Gelehrtennamen wo vorhanden.
const BASE = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions";

export const COLLECTIONS = {
  bukhari: { id: "bukhari", name: "Sahih al-Bukhari", sahihByCollection: true },
  muslim: { id: "muslim", name: "Sahih Muslim", sahihByCollection: true },
  abudawud: { id: "abudawud", name: "Sunan Abi Dawud" },
  tirmidhi: { id: "tirmidhi", name: "Jami` at-Tirmidhi" },
  nasai: { id: "nasai", name: "Sunan an-Nasa'i" },
  ibnmajah: { id: "ibnmajah", name: "Sunan Ibn Majah" },
};

const load = (lang, id) => fetchJson(`${BASE}/${lang}-${id}.json`, { cacheName: `${lang}-${id}.json` });

export async function getHadith(collection, number) {
  const c = COLLECTIONS[collection];
  if (!c) throw new Error(`Unbekannte Sammlung: ${collection}`);
  if (!Number.isInteger(number) || number < 1) throw new Error("Hadith-Nummer muss eine positive ganze Zahl sein");
  const [en, ar] = await Promise.all([load("eng", c.id), load("ara", c.id)]);
  const e = en.hadiths.find((h) => h.hadithnumber === number);
  if (!e) throw new Error(`${c.name} Nr. ${number} existiert in der Quelle nicht`);
  const a = ar.hadiths.find((h) => h.hadithnumber === number);
  return {
    collection: c.name,
    collectionId: c.id,
    number,
    english: e.text.trim(),
    arabic: a ? a.text.trim() : null,
    grades: e.grades ?? [],
    // Datensatz-Nummer und sunnah.com-Nummer weichen bei Muslim ab: die Zaehlung von sunnah.com steht in `arabicnumber`.
    displayNumber: e.arabicnumber ?? number,
    reference: e.reference ?? null,
    url: `https://sunnah.com/${c.id}:${String(e.arabicnumber ?? number).replace(/\.0+$/, "")}`,
  };
}

// Nur Sahih/Hasan. Bukhari/Muslim: Sammlungsregel. Sonst: mind. ein benannter Gelehrter mit Sahih/Hasan, keiner mit Da'if.
export function acceptableGrade(h) {
  if (COLLECTIONS[h.collectionId].sahihByCollection)
    return { ok: true, grade: "Sahih", basis: `${h.collection} (Sammlung gilt als Sahih)` };
  const good = h.grades.filter((g) => /^(sahih|hasan)/i.test(g.grade));
  const bad = h.grades.filter((g) => /(da.?if|mawdu|munkar|batil)/i.test(g.grade));
  if (bad.length) return { ok: false, reason: `Da'if laut ${bad.map((g) => `${g.name}: ${g.grade}`).join("; ")}` };
  if (!good.length) return { ok: false, reason: "Kein Grad mit Gelehrtenname in der Quelle" };
  return { ok: true, grade: good[0].grade, basis: good.map((g) => `${g.name}: ${g.grade}`).join("; ") };
}

// Pruefung, dass ein im Video genutzter Text wirklich in der Quelle steht.
export const quoteInHadith = (h, quote) => findQuote(h.english, quote);
