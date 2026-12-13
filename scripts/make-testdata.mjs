// Holt die Verse 112:1-4 programmatisch aus der Quelle (fuer Test-Frames und Glyphen-Pruefung).
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { getVerse } from "../src/sources/quran.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const verses = [];
for (let a = 1; a <= 4; a++) {
  const v = await getVerse(112, a);
  verses.push({ n: a, arabic: v.arabic, english: v.english, ref: v.ref });
}
writeFileSync(join(root, "src", "testdata.json"), JSON.stringify({ verses }, null, 2));
console.log(verses.map((v) => v.ref + " " + v.english).join("\n"));
