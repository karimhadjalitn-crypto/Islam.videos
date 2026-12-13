import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import * as fontkit from "fontkit";
import { FRAMES, renderTestFrames, stillPath } from "../scripts/render-test-frames.mjs";
import { zoneReport, violations } from "../src/check/pixels.mjs";

const here = (p) => new URL(`../${p}`, import.meta.url).pathname;
const testdata = JSON.parse(readFileSync(here("src/testdata.json"), "utf8"));
const cps = (s) => [...s].map((c) => c.codePointAt(0)).filter((c) => !/\s/.test(String.fromCodePoint(c)));
const missing = (font, text) => [...new Set(cps(text).filter((c) => !font.hasGlyphForCodePoint(c)))].map((c) => "U+" + c.toString(16).toUpperCase());

test("Arabisch: keine fehlenden Glyphen in Amiri Quran (Verse 112:1-4 aus der Quelle)", () => {
  const f = fontkit.openSync(here("public/fonts/amiri-quran-arabic-400-normal.woff2"));
  for (const v of testdata.verses) assert.deepEqual(missing(f, v.arabic), [], `Vers ${v.ref}`);
});

test("Englisch inkl. Längenstrich (Allāh): Glyphen in Cormorant (latin + latin-ext) vorhanden", () => {
  const fs = ["latin", "latin-ext"].map((s) => fontkit.openSync(here(`public/fonts/cormorant-garamond-${s}-500-italic.woff2`)));
  for (const v of testdata.verses) {
    const gone = [...new Set(cps(v.english))].filter((c) => !fs.some((f) => f.hasGlyphForCodePoint(c)));
    assert.deepEqual(gone, [], `Vers ${v.ref}`);
  }
});

test("jeder Baustein rendert einen Test-Frame; Text liegt in den Sicherheitszonen", { timeout: 600000 }, () => {
  renderTestFrames();
  for (const id of Object.keys(FRAMES)) {
    assert.ok(existsSync(stillPath(id)), id);
    const r = zoneReport(stillPath(id));
    assert.ok(r.content > 300, `${id}: Frame wirkt leer (${r.content} helle Pixel)`);
    assert.deepEqual(violations(r), [], id);
  }
});

test("Zonen-Pruefung schlaegt bei Text im Rand tatsaechlich an", () => {
  // Gegenprobe: ein Bild mit Text oben im Rand (Handle-Zeile eines Fremd-Frames) darf nicht durchgehen.
  assert.deepEqual(violations({ top: 400, bottom: 0, left: 0, right: 0, content: 999 }), ["top: 400 helle Pixel in der Sicherheitszone"]);
  assert.deepEqual(violations({ top: 1, bottom: 0, left: 0, right: 0, content: 999 }), []);
});
