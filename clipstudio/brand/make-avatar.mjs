// Profilbild-Varianten fuer den Clip-Account (1080x1080, abstrakt, Farben des Clip-Studios)
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const C = { bg: "#EEF1F4", ink: "#0E1A24", teal: "#0F766E", indigo: "#4338CA", mint: "#5EEAD4" };
// Achtzackiger Stern aus zwei Quadraten (Rub el Hizb-Form)
const sq = (s, rot, fill, extra = "") => `<rect x="${-s/2}" y="${-s/2}" width="${s}" height="${s}" rx="${s*0.06}" transform="rotate(${rot})" fill="${fill}" ${extra}/>`;
// Echter achtzackiger Stern als eine Form (Vereinigung zweier Quadrate), Spitzen bei 0/45/90...
const star = (R, fill, extra = "") => { const pts = []; for (let i = 0; i < 16; i++) { const a = (i * 22.5 - 90) * Math.PI / 180, rr = i % 2 ? R * 0.7654 : R; pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`); } return `<polygon points="${pts.join(" ")}" fill="${fill}" stroke-linejoin="round" ${extra}/>`; };
const grads = `<linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.teal}"/><stop offset="1" stop-color="${C.indigo}"/></linearGradient>
  <linearGradient id="stn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.mint}"/><stop offset="1" stop-color="#818CF8"/></linearGradient>`;
const bgLight = `<defs>${grads}
  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6F7F9"/><stop offset="1" stop-color="#DFE5EC"/></linearGradient>
  <radialGradient id="bt" cx="0.28" cy="0.3" r="0.55"><stop offset="0" stop-color="${C.teal}" stop-opacity="0.22"/><stop offset="1" stop-color="${C.teal}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bi" cx="0.75" cy="0.78" r="0.55"><stop offset="0" stop-color="${C.indigo}" stop-opacity="0.22"/><stop offset="1" stop-color="${C.indigo}" stop-opacity="0"/></radialGradient>
</defs><rect width="1080" height="1080" fill="url(#g)"/><rect width="1080" height="1080" fill="url(#bt)"/><rect width="1080" height="1080" fill="url(#bi)"/>`;
const variants = {
  // A: heller Grund, Stern aus Petrol- und Indigo-Quadrat, Mint-Kern
  a: `${bgLight}<g transform="translate(540 540)">
      ${star(330, "none", `stroke="${C.indigo}" stroke-width="10" opacity="0.22" transform="translate(34 34) rotate(8)"`)}
      ${star(330, "none", `stroke="${C.teal}" stroke-width="10" opacity="0.35" transform="translate(17 17) rotate(4)"`)}
      ${star(330, "url(#st)")}
      ${star(150, "#FFFFFF", 'transform="rotate(22.5)"')}${star(118, C.mint, 'transform="rotate(22.5)"')}</g>`,
  // B: Rahmen (Redner-Fenster) leicht gekippt, Stern bricht aus dem Rahmen heraus
  b: `${bgLight}<g transform="translate(500 590) rotate(-6)">
      <rect x="-330" y="-200" width="660" height="400" rx="56" fill="#FFFFFF" stroke="${C.ink}" stroke-width="22"/>
      <rect x="-250" y="-40" width="220" height="26" rx="13" fill="${C.teal}"/><rect x="-250" y="16" width="340" height="26" rx="13" fill="${C.ink}" opacity="0.18"/><rect x="-250" y="72" width="160" height="26" rx="13" fill="${C.indigo}" opacity="0.55"/></g>
    <g transform="translate(790 330) rotate(12)">${star(175, "url(#st)", 'stroke="#FFFFFF" stroke-width="14"')}${star(72, C.mint, 'stroke="#FFFFFF" stroke-width="8" transform="rotate(22.5)"')}</g>`,
  // C: Marineblauer Grund (kein Schwarz/Gold), Stern in Mint/Petrol, heller Ring
  c: `<defs>${grads}<radialGradient id="n" cx="0.5" cy="0.42" r="0.7"><stop offset="0" stop-color="#1B3550"/><stop offset="1" stop-color="${C.ink}"/></radialGradient></defs>
    <rect width="1080" height="1080" fill="url(#n)"/>
    <g transform="translate(540 540)">
      ${star(330, "none", `stroke="#818CF8" stroke-width="10" opacity="0.25" transform="translate(34 34) rotate(8)"`)}
      ${star(330, "none", `stroke="${C.mint}" stroke-width="10" opacity="0.35" transform="translate(17 17) rotate(4)"`)}
      ${star(330, "url(#stn)")}
      ${star(150, C.ink, 'transform="rotate(22.5)"')}${star(104, C.mint, 'transform="rotate(22.5)"')}</g>`,
};
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
for (const [k, svg] of Object.entries(variants)) {
  await p.setContent(`<html><body style="margin:0"><svg width="1080" height="1080" viewBox="0 0 1080 1080" xmlns="http://www.w3.org/2000/svg">${svg}</svg></body></html>`);
  await p.screenshot({ path: `${process.argv[2]}/profilbild-${k}.png` });
}
await b.close();
