import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { verify } from "../src/verify/gate.mjs";
import { renderReport, writeReport } from "../src/verify/report.mjs";
import { getTafsir } from "../src/sources/quran.mjs";

const ik = { checked: true, status: "none", summary: "Keine abweichende Deutung gefunden", checkedSources: ["Tafsir Ibn Kathir 112:1"] };
const base = (claims, script) => ({ slug: "test", topic: "Test", claims, script: script ?? [] });

test("gruener Fall: belegte Quran-/Hadith-/Lehr-Aussagen bestehen das Tor", async () => {
  const tf = await getTafsir(112, 1);
  const quote = tf.english.text.slice(200, 280);
  const r = await verify(base(
    [
      { id: "c1", sentence: "Say, He is Allah, One.", kind: "quran-quote", verse: { surah: 112, ayah: 1, quote: "He is Allāh, [who is] One" } },
      { id: "c2", sentence: "A lesson", kind: "quran-lesson", verse: { surah: 112, ayah: 1 }, tafsir: { surah: 112, ayah: 1, edition: "en", quote }, ikhtilaf: ik },
      { id: "c3", sentence: "One-third of the Quran", kind: "hadith", hadith: { collection: "bukhari", number: 5013, quote: "equal to one-third of the Qur'an" } },
    ],
    [{ id: "s1", text: "x", religious: true, claims: ["c1"] }, { id: "s2", text: "y", religious: false, claims: [] }],
  ));
  assert.equal(r.stop, false, JSON.stringify(r.results.map((x) => x.problems)));
  // Die Lehre mit Ikhtilaf-"keiner" bleibt als Negativbefund markiert (nicht maschinell pruefbar).
  assert.deepEqual(r.results.map((x) => x.status), ["belegt", "markiert", "belegt"]);
});

test("unbelegte Hadith-Aussage stoppt hart", async () => {
  const r = await verify(base([
    { id: "h1", sentence: "Invented", kind: "hadith", hadith: { collection: "bukhari", number: 999999 } },
  ]));
  assert.equal(r.stop, true);
  assert.equal(r.results[0].status, "GESTOPPT");
  assert.match(r.results[0].problems[0], /Hadith nicht belegbar/);
});

test("Hadith mit erfundenem Zitat oder ohne Sahih/Hasan-Beleg stoppt", async () => {
  const a = await verify(base([{ id: "h1", sentence: "s", kind: "hadith", hadith: { collection: "bukhari", number: 5013, quote: "a palace is built in Paradise" } }]));
  assert.equal(a.stop, true);
  const b = await verify(base([{ id: "h2", sentence: "s", kind: "hadith-explanation", hadith: { collection: "bukhari", number: 5013 }, ikhtilaf: ik }]));
  assert.equal(b.stop, true); // Erklaerung ohne Gelehrten
  assert.match(b.results[0].problems.join(), /ohne Gelehrten/);
});

test("Lehre ohne woertliches Tafsir-Zitat oder ohne Ikhtilaf-Pruefung stoppt", async () => {
  const c = { id: "q", sentence: "s", kind: "quran-lesson", verse: { surah: 112, ayah: 1 }, tafsir: { surah: 112, ayah: 1, edition: "en", quote: "Invented tafsir sentence about numbers" }, ikhtilaf: ik };
  assert.equal((await verify(base([c]))).stop, true);
  const { tafsir, ...noTafsir } = c;
  assert.equal((await verify(base([noTafsir]))).stop, true);
  const { ikhtilaf, ...noIk } = c;
  assert.equal((await verify(base([noIk]))).stop, true);
  assert.equal((await verify(base([{ ...c, ikhtilaf: { checked: true, status: "present", positions: [{ name: "A" }, { name: "B" }], presentedAsOnlyPosition: true } }]))).stop, true);
});

test("akademische und nicht nachgerechnete Aussage stoppt; Nebensache markiert nur", async () => {
  assert.equal((await verify(base([{ id: "a", sentence: "s", kind: "academic" }]))).stop, true);
  assert.equal((await verify(base([{ id: "n", sentence: "s", kind: "numeric", computed: { expected: 4, actual: 5 } }]))).stop, true);
  const r = await verify(base([{ id: "o", sentence: "Calm intro line", kind: "other" }]));
  assert.equal(r.stop, false);
  assert.equal(r.results[0].status, "markiert");
});

test("religioeser Satz ohne Beleg stoppt", async () => {
  const r = await verify(base([], [{ id: "s1", text: "Allah loves him.", religious: true, claims: [] }]));
  assert.equal(r.stop, true);
  assert.match(r.scriptProblems[0], /keinen Beleg/);
});

test("Prüfbericht: Stopp und Markiert werden ausgewiesen, Datei wird geschrieben", async () => {
  const r = await verify(base([
    { id: "h1", sentence: "Invented", kind: "hadith", hadith: { collection: "bukhari", number: 999999 } },
    { id: "o", sentence: "Calm intro line", kind: "other" },
  ]));
  const md = renderReport(r);
  assert.match(md, /GESTOPPT – kein Render/);
  assert.match(md, /## Blockiert[\s\S]*h1:/);
  assert.match(md, /## Markiert, bitte selbst prüfen[\s\S]*Calm intro line/);
  const dir = mkdtempSync(join(tmpdir(), "pb-"));
  assert.match(readFileSync(writeReport(r, dir), "utf8"), /Prüfbericht: Test/);
});

test("Ikhtilaf-Position mit tafsirId wird woertlich geprueft: echtes Zitat ok, erfundenes stoppt", async () => {
  const mk = (quote) => ({ id: "q", sentence: "s", kind: "quran-lesson", verse: { surah: 112, ayah: 2 }, tafsir: { surah: 112, ayah: 1, edition: "en", quote: "the One Who all of the creation depends upon for their needs and their requests" },
    ikhtilaf: { checked: true, status: "present", positions: [{ name: "Tabari", tafsirId: 15, surah: 112, ayah: 2, quote }, { name: "Ibn Abbas", tafsirId: 169, surah: 112, ayah: 2, quote: "the One Who all of the creation depends upon" }] } });
  const ok = await verify(base([mk("واختلف أهل التأويل في معنى الصمد")]));
  assert.equal(ok.stop, false, JSON.stringify(ok.results[0].problems));
  const bad = await verify(base([mk("واتفق أهل التأويل على معنى واحد")]));
  assert.equal(bad.stop, true);
});

test("arabische Schrift im gesprochenen Text stoppt hart (Arabisch wird nie vorgelesen)", async () => {
  const r = await verify({ slug: "t", topic: "t", claims: [], script: [{ id: "s1", text: "Say: قُلْ هُوَ ٱللَّهُ أَحَدٌ", religious: false, claims: [] }] });
  assert.equal(r.stop, true);
  assert.match(r.scriptProblems[0], /arabische Schrift/);
});

test("arabische Begriffe in Umschrift (As-Samad) werden nie gesprochen: Tor stoppt", async () => {
  const r = await verify({ slug: "t", topic: "t", claims: [], script: [{ id: "s1", text: "Verse two. Allah, As-Samad.", religious: false, claims: [] }] });
  assert.equal(r.stop, true);
  assert.ok(r.scriptProblems.some((p) => /As-Samad/.test(p)));
});

test("Loop: letzter Satz muss mit der Bruecke enden", async () => {
  const base = { slug: "t", topic: "t", claims: [], loop: { bridge: "And yet," } };
  const bad = await verify({ ...base, script: [{ id: "s1", text: "Nothing is like Him.", religious: false }] });
  assert.equal(bad.stop, true);
  const good = await verify({ ...base, script: [{ id: "s1", text: "Nothing is like Him. And yet,", religious: false }] });
  assert.equal(good.stop, false);
});

test("Hook-Rotation: gleicher Typ wie das vorherige Video stoppt", async () => {
  const { history } = JSON.parse((await import("node:fs")).readFileSync(new URL("../config/hook-history.json", import.meta.url), "utf8"));
  const lastType = history.at(-1).hookType;
  const otherType = lastType === "direct-question" ? "most-people-dont-know" : "direct-question";
  const r = await verify({ slug: "neu", version: "x", hookType: lastType, topic: "t", claims: [], script: [] });
  assert.equal(r.stop, true);
  const ok = await verify({ slug: "neu", version: "x", hookType: otherType, topic: "t", claims: [], script: [] });
  assert.equal(ok.stop, false);
});
