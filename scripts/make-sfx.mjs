// Synthetisiert die UI-/Animations-Effekte (assets/sfx/*.wav) deterministisch mit ffmpeg. Kostenlos, reproduzierbar.
// whoosh/thud/room kommen weiter aus den ElevenLabs-Rohdateien (scripts/prepare-sfx.mjs).
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const out = (n) => join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "sfx", `${n}.wav`);
const synth = (name, expr, dur, post = "") =>
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", `aevalsrc='${expr}':s=48000:d=${dur}`, "-af", `${post}${post ? "," : ""}afade=t=in:d=0.003,afade=t=out:st=${(dur - 0.03).toFixed(3)}:d=0.03`, "-ac", "1", out(name)]);

// pop: kurzer Ton mit fallender Tonhoehe (Kaertchen/Elemente erscheinen)
synth("pop", "sin(2*PI*(260+1200*exp(-t*38))*t)*exp(-t*22)", 0.18);
// tick: heller Mini-Klick (Zeilen, Zaehler, Fortschritt)
synth("tick", "(sin(2*PI*2300*t)+0.5*sin(2*PI*3400*t))*exp(-t*130)", 0.07);
// chime: zweitoniges Glas-Klingeln (Schluesselwort, Hervorhebung)
synth("chime", "(0.6*sin(2*PI*1319*t)+0.4*sin(2*PI*1976*t)+0.15*sin(2*PI*2637*t))*exp(-t*4.2)*min(1,t*300)", 1.1);
// swish: kurzes Rauschen mit Huellkurve (Arabisch wischt herein, Linien zeichnen sich)
synth("swish", "(random(0)*2-1)*sin(PI*min(1,t/0.34))^2", 0.34, "highpass=f=1400,lowpass=f=7000");
// riser: steigender Ton + Rauschen, endet abrupt (Spannung vor der Pointe)
synth("riser", "(0.5*sin(2*PI*(180*t+330*t*t/1.3*0.5*2))+0.35*(random(0)*2-1))*(t/1.3)^2", 1.3, "highpass=f=200,lowpass=f=6000");
// sparkle: mehrere hohe Mini-Toene (Ring fuellt sich, Aufloesung)
synth("sparkle", "0.5*(sin(2*PI*3520*t)*exp(-t*14)+sin(2*PI*4699*(t-0.07))*exp(-(t-0.07)*14)*gt(t,0.07)+sin(2*PI*5920*(t-0.14))*exp(-(t-0.14)*14)*gt(t,0.14)+sin(2*PI*7040*(t-0.22))*exp(-(t-0.22)*14)*gt(t,0.22))", 0.8);
// boom: tiefer Schlag mit Nachhall (Pointe, Aufprall)
synth("boom", "(sin(2*PI*(38+70*exp(-t*9))*t)*exp(-t*3.2)+0.3*(random(0)*2-1)*exp(-t*30))", 1.6, "lowpass=f=300");
console.log("SFX synthetisiert: pop tick chime swish riser sparkle boom");
