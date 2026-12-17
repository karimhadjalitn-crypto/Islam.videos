// Stil v2: Zeitplan aus mehreren Schnitt-Segmenten. Woerter werden von Quellzeit auf Videozeit umgerechnet,
// Szenen bekommen ihre Woerter mit Zeiten, dazu ein sparsamer Klangplan (ca. 8-12 Klaenge pro 30 s).
export const TAIL = 0.6, ECHO = 0.5, RISER = 1.73;

export function segmentMap(segments) {
  let off = 0;
  const segs = segments.map(([a, b]) => { const s = { a, b, off }; off += b - a; return s; });
  const speechEnd = off;
  const out = (t) => { const s = segs.find((x) => t >= x.a - 1e-6 && t < x.b); return s ? +(s.off + t - s.a).toFixed(3) : null; };
  return { segs, speechEnd, out };
}

export function buildTimelineV2(clip, raw) {
  const { segs, speechEnd, out } = segmentMap(clip.segments);
  const total = +(speechEnd + TAIL).toFixed(3);
  const W = (i) => {
    const at = out(raw[i].start);
    if (at === null) throw new Error(`Wort ${i} ("${raw[i].text}") liegt ausserhalb der Segmente`);
    return { text: clip.replace?.[i] ?? raw[i].text, at: i === 0 ? 0 : at, end: out(Math.min(raw[i].end, segs.find((s) => raw[i].start >= s.a && raw[i].start < s.b).b - 0.001)) };
  };
  const ws = (arr) => arr.filter((i) => clip.replace?.[i] !== "").map(W); // Ersetzung "" = Wort nicht anzeigen
  const segStarts = segs.map((s) => s.a);
  // Regeln von Karim (2026-12-15): der Redner redet ab 0,0 s (kein Anlauf, keine Atempause); Laenge eher kuerzer (Ziel 20-30 s).
  const lead0 = raw[clip.scenes[0].start].start - segs[0].a;
  if (lead0 > 0.15) console.warn(`WARNUNG: erstes Wort beginnt ${lead0.toFixed(2)} s nach dem Segmentanfang -> Segment 1 spaeter beginnen lassen (Redner soll sofort reden).`);
  if (total > 30) console.warn(`HINWEIS: Laenge ${total.toFixed(1)} s (Ziel 20-30 s). Kuerzen oder Karim fragen, ob die Laenge so gewollt ist.`);
  const scenes = clip.scenes.map((s, k) => {
    // Szene beginnt kurz vor ihrem ersten Wort; beginnt dort ein neues Segment, genau am Schnitt (verdeckt den Sprung im Bild)
    const firstRaw = raw[s.start].start;
    const segHit = segStarts.findIndex((a) => Math.abs(a - firstRaw) < 0.6 && a <= firstRaw);
    const from = k === 0 ? 0 : segHit > 0 ? out(segStarts[segHit]) : +(out(firstRaw) - 0.2).toFixed(3);
    const black = clip.look === "black"; // Karim 2026-12-15: ab jetzt komplett schwarzer Grund, nur Weiss + selten Rot/Gruen
    const o = { type: s.type, from, bg: black ? "dark" : s.bg, speaker: black && s.speaker === "small" ? "frame" : s.speaker ?? "hidden", name: !!s.name };
    if (clip.look === "dark" || black) { o.fx = true; o.grade = s.bg === "light" ? "light" : "dark"; }
    if (s.anchor) o.anchor = { before: W(s.anchor.before), w: ws(s.anchor.w), sub: ws(s.anchor.sub) };
    if (s.block) o.block = { ...s.block, lines: s.block.lines.map((l) => ({ ...l, w: ws(l.w) })) };
    if (s.arabic) o.arabic = { ...s.arabic, at: W(s.arabic.at).at, translit: s.arabic.translit ? ws(s.arabic.translit) : undefined };
    if (s.icons) o.icons = s.icons.map((i) => ({ name: i.name, lead: !!i.lead, w: ws(i.w) }));
    if (s.header) o.header = ws(s.header);
    if (s.rows) o.rows = s.rows.map((r) => ({ icon: r.icon, w: ws(r.w) }));
    if (s.chunks) o.chunks = s.chunks.map((c) => ({ w: ws(c), keys: c.filter((i) => s.keys?.includes(i)).map((i) => c.indexOf(i)) }));
    if (s.numeral) o.numeral = { text: s.numeral.text, at: W(s.numeral.at).at };
    if (s.rowsFrom !== undefined) o.rows = clip.scenes[s.rowsFrom].rows.map((r) => ({ icon: r.icon, w: ws(r.w) }));
    if (s.strikeAt !== undefined) o.strikeAt = W(s.strikeAt).at;
    return o;
  });
  scenes.forEach((s, k) => { s.to = k + 1 < scenes.length ? scenes[k + 1].from : total; });
  // Lesbarkeit (Karim, 2026-12-16): letztes Wort darf nicht nur einen Moment stehen, zu viele Woerter pro Sekunde -> kuerzen oder Animation
  scenes.forEach((s, k) => {
    const ws2 = [...(s.block?.lines ?? []).flatMap((l) => l.w), ...(s.icons ?? []).flatMap((i) => i.w)].sort((a, b) => a.at - b.at);
    if (ws2.length < 2) return;
    const last = ws2[ws2.length - 1], dwell = s.to - last.at, dur = s.to - Math.min(s.from, ws2[0].at), wps = ws2.length / dur;
    if (dwell < 0.5) console.warn(`LESEN: Szene ${k} ("${ws2.map((w) => w.text).join(" ")}"): letztes Wort "${last.text}" nur ${dwell.toFixed(2)} s sichtbar -> Wort streichen, Szene teilen oder mit Animation arbeiten.`);
    else if (wps > 3.2) console.warn(`LESEN: Szene ${k}: ${ws2.length} Woerter in ${dur.toFixed(1)} s (${wps.toFixed(1)}/s) ist zu schnell -> nur die wichtigsten Woerter zeigen.`);
  });
  // Start-Regel (Karim, 2026-12-17): Frame 0 darf nicht ruhig sein, die ersten Woerter gross. Erstes Wort steht schon auf Bild 0,
  // erste Zeile mindestens "l" (nur wenn sie als "l" in die Breite passt), Redner-Fenster zoomt in den ersten 0,5 s ein (Speaker2).
  if (clip.look === "black" && clip.opening !== false && scenes[0].block) {
    const L0 = scenes[0].block.lines[0], txt = L0.w.map((w) => w.text.replace(/[.,;:!?]+$/, "")).join(" ");
    if (L0.size === "s" || L0.size === "m") {
      if (txt.length <= 12) L0.size = "l";
      else console.warn(`START: erste Zeile "${txt}" ist klein (${L0.size}) und zu lang fuer gross -> Zeile auf <= 12 Zeichen kuerzen oder auf zwei Zeilen verteilen, damit die ersten Woerter gross sind.`);
    }
    L0.w[0].at = Math.min(L0.w[0].at, -0.4);
  }
  if (clip.look === "black") {
    const shown = scenes.filter((s) => s.speaker !== "hidden").reduce((a, s) => a + (s.to - s.from), 0) / total;
    if (shown < 0.6) console.warn(`HINWEIS: Redner nur ${(shown * 100).toFixed(0)} % der Zeit im Bild (Karim: nicht zu oft wegtun, Richtwert mind. 60 %, vor allem am Anfang mittig im Bild).`);
    if (scenes[0].speaker === "hidden") console.warn("WARNUNG: erste Szene ohne Redner. Am Anfang den Redner mittig zeigen (Karim, 2026-12-15).");
    const imgs = scenes.filter((s) => s.icons?.length).length;
    if (imgs < 1) console.warn("HINWEIS: keine Bild-Einblendung (`icons`). Karim will oefter visuelle Sachen zu genannten Dingen (z. B. Vape, Bett bei Zina).");
    const hex = (clip.lead ?? "#FFFFFF").replace("#", ""), [R, G, B] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const isRed = R > 200 && G < 70 && B < 70, isGreen = G > 180 && R < 90;
    if (!isRed && !isGreen) console.warn(`WARNUNG: Leitfarbe ${clip.lead} ist weder klares Rot noch Gruen (Karim: nicht Orange). Vorschlag Rot #FF2B2B oder Gruen #22E07A.`);
  }

  // Klaenge: Boom auf Bild 0 (loest den Riser am Ende auf), Whoosh an harten Szenenwechseln, leise Swishes fuer Listenzeilen
  const sfx = [];
  const add = (file, t, gain = 0) => sfx.push({ file, at: Math.max(0, +t.toFixed(3)), gain });
  add("boom", 0, -3);
  const sparse = clip.look === "dark";
  scenes.forEach((s, k) => {
    const bgChange = k && s.bg !== scenes[k - 1].bg;
    if (k && (!sparse || bgChange)) add(bgChange ? "whoosh" : "swish", s.from - 0.06, sparse ? -4 : -2);
    if (s.type === "ledger") s.rows.forEach((r) => add("swish", r.w[0].at - 0.06, -6));
    if (s.type === "rank") { s.rows.forEach((r) => add("pop", r.w[0].at - 0.04, -8)); if (s.anchor) add("boom", s.anchor.w[0].at - 0.03, -8); }
  });
  add("riser", total - RISER, -4);
  return {
    version: 2, slug: clip.slug, fps: 30, totalSeconds: total, durationInFrames: Math.ceil(total * 30), lead: clip.lead, leadDeep: clip.leadDeep, look: clip.look, core: clip.core !== false, rahmen: clip.rahmen !== undefined ? (clip.rahmen ?? undefined) : (clip.look === "black" ? "leuchten" : undefined),
    clipFile: `clips/${clip.slug}.mp4`, speaker: clip.speaker, scenes, loop: { mode: "echo", echoSeconds: ECHO },
    segments: segs, sfx: sfx.sort((a, b) => a.at - b.at),
  };
}

// ffmpeg-Argumente fuer den Schnitt: Bild und Ton je Segment, letztes Bild um TAIL verlaengert (eingefroren, falls die Quelle endet)
export function cutArgs(clip, videoOut, audioOut) {
  const { segs, speechEnd } = segmentMap(clip.segments);
  const n = segs.length, F = 0.025;
  const vf = segs.map((s, i) => `[0:v]trim=${s.a}:${i === n - 1 ? s.b + TAIL : s.b},setpts=PTS-STARTPTS[v${i}]`);
  vf.push(`${segs.map((_, i) => `[v${i}]`).join("")}concat=n=${n}:v=1:a=0,scale=1280:720,fps=30,tpad=stop_mode=clone:stop_duration=${TAIL},trim=0:${(speechEnd + TAIL).toFixed(3)}[v]`);
  const af = segs.map((s, i) => `[0:a]atrim=${s.a}:${s.b},asetpts=PTS-STARTPTS,afade=t=in:d=${F},afade=t=out:st=${(s.b - s.a - F).toFixed(3)}:d=${F}[a${i}]`);
  af.push(`${segs.map((_, i) => `[a${i}]`).join("")}concat=n=${n}:v=0:a=1,afade=t=out:st=${(speechEnd - 0.15).toFixed(3)}:d=0.15[a]`);
  return {
    video: ["-y", "-v", "error", "-i", clip.input, "-filter_complex", vf.join(";"), "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "17", "-g", "1", "-bf", "0", "-pix_fmt", "yuv420p", videoOut],
    audio: ["-y", "-v", "error", "-i", clip.input, "-filter_complex", af.join(";"), "-map", "[a]", "-ar", "48000", audioOut],
    speechEnd, total: speechEnd + TAIL,
  };
}
