import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { formatOf } from "../src/audio/duration.mjs";

const tl = JSON.parse(readFileSync(new URL("../content/al-asr/timeline.json", import.meta.url), "utf8"));

test("Format B hat ein eigenes Zeitfenster (30-50 s hart)", () => {
  const f = formatOf("B");
  assert.equal(f.duration.hardMin, 30);
  assert.equal(f.duration.hardMax, 50);
  assert.ok(f.wordBudget.min < formatOf("A").wordBudget.min);
});

test("al-Asr Zeitplan: Laenge im Zielfenster, Echo-Loop, Vers-Fokus und Liste", () => {
  assert.ok(tl.totalSeconds >= 30 && tl.totalSeconds <= 50, `Laenge ${tl.totalSeconds}`);
  assert.equal(tl.loop.mode, "echo");
  assert.equal(tl.sentences[0].words[0].start, 0, "erstes Wort ab Frame 0");
  assert.equal(tl.steps.length, 4);
  assert.equal(tl.list.length, 4);
  assert.ok(tl.list.every((it, i) => i === 0 || it.at > tl.list[i - 1].at), "Listenpunkte in Reihenfolge");
  const last = tl.sentences.at(-1);
  assert.ok(last.words.at(-1).end < tl.totalSeconds - tl.loop.echoSeconds + 0.05, "Echo beginnt erst nach dem letzten Wort");
});

test("al-Asr SFX: keine verbotenen Klaenge, Boom auf Frame 0, Riser am Ende", () => {
  const banned = new Set(["chime", "sparkle", "thud", "tick"]);
  assert.ok(tl.sfx.every((s) => !banned.has(s.file)));
  assert.ok(tl.sfx.some((s) => s.file === "boom" && s.at === 0));
  assert.ok(tl.sfx.some((s) => s.file === "riser" && s.at > tl.totalSeconds - 2));
});
