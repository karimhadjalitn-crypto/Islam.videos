import { fetchJson, stripHtml } from "./util.mjs";

const API = "https://api.quran.com/api/v4";
const TRANSLATION_ID = 20; // Saheeh International (per API-Metadaten geprueft)
const TAFSIR_EN = 169; // Ibn Kathir (Abridged), Englisch
const TAFSIR_AR = 14; // Ibn Kathir, arabisches Original

let chapters;
async function chapterInfo(surah) {
  chapters ??= (await fetchJson(`${API}/chapters?language=en`)).chapters;
  return chapters.find((c) => c.id === surah);
}

async function validate(surah, ayah) {
  if (!Number.isInteger(surah) || !Number.isInteger(ayah)) throw new Error("Sure und Vers muessen ganze Zahlen sein");
  const c = await chapterInfo(surah);
  if (!c) throw new Error(`Sure ${surah} existiert nicht`);
  if (ayah < 1 || ayah > c.verses_count) throw new Error(`Vers ${surah}:${ayah} existiert nicht (Sure ${surah} hat ${c.verses_count} Verse)`);
  return c;
}

export async function getVerse(surah, ayah) {
  const c = await validate(surah, ayah);
  const key = `${surah}:${ayah}`;
  const d = await fetchJson(`${API}/verses/by_key/${key}?words=false&fields=text_uthmani&translations=${TRANSLATION_ID}`);
  const v = d.verse;
  if (v.verse_key !== key) throw new Error(`Quelle lieferte ${v.verse_key} statt ${key}`);
  return {
    ref: key,
    surahName: c.name_simple,
    arabic: v.text_uthmani.trim(),
    english: stripHtml(v.translations[0].text).trim(),
    translation: "Saheeh International",
    url: `https://quran.com/${surah}/${ayah}`,
  };
}

async function tafsir(id, surah, ayah) {
  await validate(surah, ayah);
  const d = await fetchJson(`${API}/tafsirs/${id}/by_ayah/${surah}:${ayah}`);
  return stripHtml(d.tafsir.text);
}

// Liefert beide Fassungen; die Quelle fasst mehrere Verse zusammen, wenn der Tafsir sie gemeinsam behandelt.
export async function getTafsir(surah, ayah) {
  return {
    ref: `${surah}:${ayah}`,
    work: "Tafsir Ibn Kathir",
    english: { edition: "Ibn Kathir (Abridged)", text: await tafsir(TAFSIR_EN, surah, ayah) },
    arabic: { edition: "Ibn Kathir (arabisches Original)", text: await tafsir(TAFSIR_AR, surah, ayah) },
    url: `https://quran.com/${surah}:${ayah}/tafsirs/en-tafisr-ibn-kathir`,
  };
}

export async function getChapter(surah) {
  const c = await chapterInfo(surah);
  if (!c) throw new Error(`Sure ${surah} existiert nicht`);
  return { id: c.id, name: c.name_simple, nameArabic: c.name_arabic, verses: c.verses_count };
}

// Beliebiger Tafsir der Quelle (Quran.com-Ressourcen-ID), z. B. 15 = at-Tabari (Arabisch), 169 = Ibn Kathir (Abridged).
export const getTafsirText = (id, surah, ayah) => tafsir(id, surah, ayah);
