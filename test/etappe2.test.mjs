import { test } from "node:test";
import assert from "node:assert/strict";
import { getVerse, getTafsir } from "../src/sources/quran.mjs";
import { getHadith, acceptableGrade, quoteInHadith } from "../src/sources/hadith.mjs";
import { findQuote } from "../src/sources/util.mjs";
import { fetchJson } from "../src/sources/util.mjs";

test("Beispielvers 112:1: Arabisch, Sahih International, Referenz", async () => {
  const v = await getVerse(112, 1);
  assert.equal(v.ref, "112:1");
  assert.match(v.arabic, /قُلْ/);
  assert.match(v.english, /Allāh/);
  assert.equal(v.translation, "Saheeh International");
});

test("falsche Versnummer / Sure wird abgelehnt", async () => {
  await assert.rejects(getVerse(112, 5), /existiert nicht/);
  await assert.rejects(getVerse(112, 0), /existiert nicht/);
  await assert.rejects(getVerse(115, 1), /existiert nicht/);
  await assert.rejects(getVerse(1.5, 1), /ganze Zahlen/);
});

test("Tafsir: woertliches Zitat gefunden, erfundenes nicht", async () => {
  const t = await getTafsir(112, 1);
  assert.ok(t.english.text.length > 1000 && t.arabic.text.length > 1000);
  const real = t.english.text.slice(200, 260);
  assert.ok(findQuote(t.english.text, real));
  assert.ok(!findQuote(t.english.text, "This surah teaches that the number seven is sacred"));
});

test("Beispiel-Hadith Bukhari 5013: Text, Referenz, Grad", async () => {
  const h = await getHadith("bukhari", 5013);
  assert.match(h.english, /one-third of the Qur'an/);
  assert.match(h.arabic, /ثُلُثَ الْقُرْآنِ/);
  const g = acceptableGrade(h);
  assert.equal(g.ok, true);
  assert.equal(g.grade, "Sahih");
});

test("erfundener Hadith / falsche Nummer / falscher Text wird abgelehnt", async () => {
  await assert.rejects(getHadith("bukhari", 999999), /existiert in der Quelle nicht/);
  await assert.rejects(getHadith("erfunden", 1), /Unbekannte Sammlung/);
  const h = await getHadith("bukhari", 5013);
  assert.ok(!quoteInHadith(h, "Whoever recites it ten times, a palace is built for him in Paradise"));
});

test("Nicht-Bukhari/Muslim: Grad nur mit Gelehrtenname; Da'if wird abgelehnt", async () => {
  const ib = await fetchJson("https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/eng-ibnmajah.json", { cacheName: "eng-ibnmajah.json" });
  const ib0 = ib.hadiths.filter((x) => Number.isInteger(x.hadithnumber));
  const daif = ib0.find((x) => x.grades.length && x.grades.every((g) => /da.?if/i.test(g.grade)));
  assert.ok(daif, "Testdaten: kein Da'if-Hadith gefunden");
  assert.equal(acceptableGrade(await getHadith("ibnmajah", daif.hadithnumber)).ok, false);
  const sah = ib0.find((x) => x.grades.some((g) => /^sahih/i.test(g.grade)) && !x.grades.some((g) => /da.?if/i.test(g.grade)));
  const g = acceptableGrade(await getHadith("ibnmajah", sah.hadithnumber));
  assert.equal(g.ok, true);
  assert.match(g.basis, /: /); // Gelehrtenname steht im Beleg
  assert.equal(acceptableGrade({ collectionId: "ibnmajah", collection: "Sunan Ibn Majah", grades: [] }).ok, false);
});
