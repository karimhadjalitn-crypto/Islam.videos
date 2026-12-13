import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { toSpoken, alignWords } from "../src/audio/pronounce.mjs";
import { audioSeconds, checkWindow, config } from "../src/audio/duration.mjs";

const probe = JSON.parse(readFileSync(new URL("../assets/hoerprobe/hoerprobe-v1.words.json", import.meta.url)));

test("Stimme ist in der Konfiguration festgelegt", () => {
  assert.equal(config.voice.voiceId, "n2I64xSonfKNx53MHhcF");
  assert.equal(config.voice.modelId, "eleven_v4");
});

test("Aussprache: Anzeigetext -> gesprochener Text wie in der Hoerprobe", () => {
  const { spokenText } = toSpoken(probe.displayText);
  assert.equal(spokenText, probe.words.map((w) => w.text).join(" "));
});

test("Timestamps werden den Anzeigewoertern zugeordnet (auch mehrteilige Begriffe)", () => {
  const { groups } = toSpoken(probe.displayText);
  const a = alignWords(groups, probe.words);
  assert.deepEqual(a.map((x) => x.text), probe.displayText.split(/\s+/));
  assert.ok(a.every((x, i) => x.end >= x.start && (i === 0 || x.start >= a[i - 1].start)));
  assert.throws(() => alignWords(groups, probe.words.slice(1)), /passen nicht|uebrig/);
});

test("Hoerprobe-Datei und Dauer-Ausgabe", () => {
  const f = new URL("../assets/hoerprobe/hoerprobe-v1.mp3", import.meta.url).pathname;
  const s = audioSeconds(f);
  assert.ok(s > 11 && s < 14, `Dauer ${s}`);
  assert.equal(checkWindow(s).state, "ZU KURZ");
  assert.equal(checkWindow(62).state, "im Ziel");
  assert.equal(checkWindow(70).state, "ZU LANG");
});

test("SFX-Bibliothek vorhanden", () => {
  for (const n of ["whoosh", "click", "thud", "room"]) {
    const f = new URL(`../assets/sfx/${n}.wav`, import.meta.url).pathname;
    assert.ok(existsSync(f), n);
    assert.ok(audioSeconds(f) > 0.1, n);
  }
});
