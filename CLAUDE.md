# islam-videos – Projektregeln

Eigenstaendiges Projekt. Nichts aus anderen Projekten importieren oder vermischen.

## Sprachen
- Mit Karim: Deutsch. Videos (Voiceover, Bildtexte, Untertitel): Englisch. Arabisch nur als Quran-/Hadith-Originaltext im Bild, nie im Ton.

## Arbeitsweise
- Erst Annahmen nennen, dann bauen. Bei Unklarheit nachfragen. Minimaler Code, keine spekulativen Features.
- Erfolgskriterium je Etappe vorab; Etappe zaehlt erst bei gruenem Pruefschritt.
- Ehrlich berichten: nichts als geprueft melden, was nicht geprueft wurde.
- Umgebung: Karim arbeitet vom Handy; alles laeuft in der Cloud-Session. Keine Geheimnisse im Repo (kein API-Key; ElevenLabs laeuft ueber den Connector der Session).

## Inhalt (hart)
- Skill `.claude/skills/islamic-quranic-research` bei jeder Recherche anwenden; bei Widerspruch gilt die strengere Regel.
- Verse/Hadithe nur programmatisch aus geprueften Quellen, nie aus dem Gedaechtnis getippt.
- Hadith nur Sahih/Hasan, Grad mit Gelehrtenname belegt (Bukhari/Muslim = Sahih).
- Tafsir-Beleg als woertliches Zitat mit Vers-Referenz; Ikhtilaf pruefen; modern-akademische Behauptungen nur bei klassischer Stuetze.
- Harter Stopp (kein Render), wenn Hadith-Grad, Tafsir-Beleg oder relevanter Ikhtilaf nicht belegbar ist. Sonst nur im Pruefbericht markieren.
- Pruefbericht pro Video: `output/<slug>/pruefbericht.md`.

## Bild (rote Linien)
- Keine Propheten, Sahaba, Engel (auch nicht als Silhouette), kein Allah-Bild. Menschen nur als Strichmaennchen nach `assets/character-reference.png` (Karim 2026-12-15: weiss, leicht gluehend, dicke Striche, Kopf = Kreis ohne Gesicht, schwarzer Grund; Code `src/figure/`). Frauen vollstaendig schwarz bedeckt (nur weisse Kontur, keine Haende/Koerperform), eigene Reihe hinter den Maennern. Tiere nur als Symbole ohne Gesicht.

## Format
- 1080x1920, MP4 H.264+AAC, 61–63 s Ziel (hart 60,5–65 s), Laenge ueber das Skript steuern. Keine Musik. Voiceover vorn, Pegel normalisiert.
- Stimme: einmal in `config/config.json` festgelegt, nicht pro Video neu waehlen. Ein Take pro Video.
- `feedback.md` bei jedem Video anwenden.

## Qualitaet (aus Karims Feedback, gilt fuer jedes Video)
- Hook: Text ab Frame 0, staerkster Moment zuerst, belegte Ueberraschung/Geschichte statt Faktenaufzaehlung.
- Skript als Infotainment: kurze Saetze, offene Fragen, Wendungen, Tempo; lehrreich, aber nie traege. Jede Aussage bleibt belegt.
- Animationen hochwertig und erklaerend (Grafik zeigt den Inhalt: Netz, Kette, Umlaufbahnen, Vergleiche), keine reinen Text-Einblendungen. Figuren nur als Strichmaennchen (siehe oben), nie Propheten, Sahaba, Engel.
- Text auf Kreisen/Ringen folgt der Kruemmung (`ArcText`), nie waagerecht ueber dem Ring.
- Sound: jede Animation und jeder Szenenwechsel hat einen Klang (Cue-Liste in `scripts/build-timeline.mjs`, Abdeckung wird geprueft). Effekte sind klar hoerbar, Stimme bleibt vorn. SFX-Bibliothek: `scripts/make-sfx.mjs` (synthetisch) + ElevenLabs-Rohdateien (`prepare-sfx.mjs`).
- Arabischer Quran-Text wird nie gesprochen, nur englisch; Arabisch steht nur als Schrift im Bild (Tor prueft das).
- Wort-Einblendung: nach hoechstens ca. 0,1 s scharf und lesbar.
- Hooks rotieren (Typen: story, open-question, direct-question, most-people-dont-know, most-people-mistake, number); nie derselbe Typ wie das Video davor (`config/hook-history.json`, `hookType` in research.mjs).
- Ende = Loop: letzter Satz leitet in den ersten Satz zurueck; erste Sekunde zeigt sofort Text; Hintergrund periodisch (Gesamtdauer = ganze Perioden).
- Stimme erzaehlerisch (Storytelling-Stil im Skript), Tempo hoch: Pausen <= ca. 0,3 s, Sprechtempo ueber atempo (ca. 1,1), kurze Animationen.
- Verse, Hadithe und Kernaussagen werden hervorgehoben (groesser, dicker, Rahmen) und alles andere waehrend des Lesens unscharf/gedimmt (`Defocus`, Backdrop-Fokus).
- Layout meist zentriert; Hook-Text mittig.
- Hook muss in 2 s ohne Vorwissen zuenden (Muster: "Fast jeder kennt X, aber fast keiner kennt Y"); eine Geschichte ohne klaren Anreiz reicht nicht.
- Sprachspur: keine arabisch klingenden Passagen; Aussprache der Eigennamen pruefen/vereinfachen (Karim hoert Arabisch heraus).
- Verse in Grossaufnahme pruefen (Zeichen/Rendering), zweite Quelle zum Abgleich.
- SFX von ElevenLabs statt synthetisch.
- Loop echt nahtlos: letzter Satz setzt den ersten fort, kein Replay-Hinweis, kein Fade-to-Black, kein Stille-Ende.
- Kein @HANDLE/CTA im Bild, solange kein echter Kanalname vorliegt.
- Keine Deko ohne Aussage (kein Ripple/pochende Kreise).
- Auch einzelne arabische Begriffe (As-Samad, Ikhlas usw.) werden nicht gesprochen, nur englisch umschrieben; Arabisch steht nur im Bild. Jeder Vers muss im Bild komplett sichtbar sein (einzeln in Vollbreite pruefen).
- Vers-Anzeige (Uebersetzung): Anfuehrungszeichen der Saheeh-International-Fassung weglassen, ein Komma am Versende als Punkt zeigen (wirkt sonst wie ein Tippfehler); Wortlaut sonst unveraendert, Hinweis im Pruefbericht. Lange Verse (> 26 Zeichen) mit kleinerer arabischer Schrift, damit nichts aus der Karte ragt.
- Kein Tick-/Rassel-SFX (Feedback v4). Karten (Vers/Hadith/Tafsir) haben einen deckenden Hintergrund; der Hintergrund funkelt nicht (kein kosmisches Flackern durch die Karten).
- SFX-Sperrliste: chime, sparkle, thud, tick (klingen wie Rasseln). Neue SFX vor Einsatz mit Spektrum pruefen (nicht fast nur > 4 kHz).
- Nie `filter: blur(0px)` stehen lassen: Filter nur setzen, solange der Wert > 0 ist (sonst Render-Aussetzer/Flackern). check-video muss "Flacker-Test: 0 Ausreisser" melden.

## Neues Video: Ablauf (Format A)
1. `node --use-env-proxy scripts/new-topic.mjs <slug> <sure-nr> [--hadith sammlung:nr]` legt `content/<slug>/research.mjs` an (Verse bereits eingetragen, Tafsir/Hadith-Texte in `content/<slug>/quellen/`, Hook-Typ nach Rotation vorgeschlagen).
2. Recherche ausfuellen (alle TODO ersetzen): Tafsir-Zitate woertlich, Ikhtilaf-Befund, Hadith-Grad. Skript in Rollen (hook, title, je Vers verse+explain, hadith, close), 142-160 gesprochene Woerter, Loop-Bruecke am Ende. Beispiel: `content/al-ikhlas-a/research.mjs`.
3. `node --use-env-proxy scripts/make-video.mjs <slug>`: Tor (Recherche + Skriptlaenge) -> Sprechtext schreiben und anhalten (Exit 3).
4. Stimme ueber den ElevenLabs-Connector erzeugen (Text aus `content/<slug>/voice-script.txt`, ein Take, Valerius/eleven_v4), Audio + Wortzeiten mit `scripts/import-voice.mjs <slug> <audio> <words.json>` ablegen.
5. `make-video.mjs <slug> --from anpassen`: Pausen kuerzen, Tempo automatisch (Ziel 62 s), Zeitplan, Mix, Render (ca. 10 Min.), Mux, Pruefung (Technik, Layout, Loop-Naht, Flackern), Hook-Typ in die Historie.
6. Von Hand: Aussprache und Klang anhoeren, Video ansehen, Karim abnehmen lassen.
- Zahlen des Formats stehen in `config/config.json` (wordBudget, voiceTempo, duration). Das Video al-Ikhlas v4 ist das aeltere Sonderformat (`src/Video.tsx`, `scripts/build-timeline.mjs`); neue Themen nutzen `src/VideoGeneric.tsx` und `scripts/build-timeline-a.mjs`.
- Format A hat keine Themen-Sondergrafiken (wie Hub/Kette/Orbit bei al-Ikhlas). Wenn ein Thema eine eigene Erklaergrafik braucht, ist das eine Erweiterung von `VideoGeneric.tsx`.

## Format B (Kurzformat, 30-50 s)
- Recherche mit `format.type: "B"`, `loop: { mode: "echo" }`; Skript-Rollen: hook (1+), reveal (genau 1), dann scholar/verses/insight/list nach Bedarf, close. `marks` (word + verse) leuchten Verse im Dokument auf, `focus` leuchtet einen Vers waehrend einer Erklaerung, `format.list` (at + label) baut die nummerierte Liste. Vorlage: `content/al-asr/research.mjs`.
- Wortbudget und Zeitfenster stehen in `config.formats.B` (80-112 Woerter, Ziel 38-46 s, hart 30-50 s). `make-video` waehlt Builder (`build-timeline-b.mjs`), Komposition (`Video-topic-b`, `src/VideoB.tsx`, `src/components/Cinema.tsx`) und Laengenfenster nach `research.format.type`.
- Bild: Hook-Zeile ab Frame 0 komplett lesbar, kein blur(0px), keine Karten. Arabische Textboxen sind in der Layoutpruefung hoeher als das sichtbare Glyph (ca. 2,4 x Schriftgroesse): Abstand dafuer einplanen.

## Schwerpunkt
- **Stand 2026-12-15: Die ElevenLabs-Skript-Pipeline (Format A/B, Figuren-Video) ruht** (Karim: erstmal deaktivieren). Nicht von selbst neue Videos damit bauen. Quran-Videos laufen in einem eigenen Projekt `quran.videos` (anderer Chat, Wissen von hier ist dorthin kopiert).
Seit 2026-12-14 liegt der Fokus auf den Redner-Clips (`clipstudio/`), eigener TikTok-Account. Die ElevenLabs-Videos (Format A/B) ruhen, bis Karim sie wieder will.

## Redner-Clips: eigenes Studio
- Clips von Rednern (Karims Idee, Format C) laufen komplett getrennt in `clipstudio/` (eigene Skripte, Komposition, Schriften, SFX, Ausgabe). Siehe `clipstudio/CLAUDE.md`. Nichts davon gehoert in diese ElevenLabs-Pipeline.

## Figuren-Video (Strichmaennchen, Karim 2026-12-15)
- Format B mit `format.figure` in research.mjs: Zeitplan wie B (`scripts/build-timeline-b.mjs`), Bild `src/VideoF.tsx` (Komposition `Video-figur`), Figur `src/figure/` (Posen als Gelenkpunkte in `pose.ts`, Uebergaenge ueber Gliederwinkel, Fuss bleibt stehen). Posenbogen zum Pruefen: Komposition `Figur-Posen`.
- `format.figure.keys`: `{ at: "satz:wort", off, pose, dur }`, die Pose ist zum Zeitpunkt erreicht. `format.figure.scenes`: Szenen-Art je Satz (hadith, verse, rows).
- Bewegungen muessen dem Gebet entsprechen (Reihenfolge, Haltung). Sujud nach Bukhari 812: Stirn/Nase, Haende, Knie, Zehen am Boden, Unterarme nicht am Boden. Wo die Rechtsschulen abweichen (Haende im Stehen, Knie oder Haende zuerst), im Pruefbericht vermerken. Figur geht nirgendwo hin: Gebetsteppich als feste Bezugslinie, Kamera folgt nur ruhig.
- Waehrend Prophetenworten bleibt die Figur ein gewoehnlicher Betender (gedimmt), nie eine Darstellung des Propheten.
- **Gelerntes aus dem Clip-Studio gilt auch hier (Karim 2026-12-15, "wendet es fuer die Zukunft an"):**
  - Leiser Einstieg: kein Boom/Slam im ersten Bild und kein Riser am Ende (`figure.boomStart` nur, um sujud v1 zu reproduzieren). Erstes Bild lesbar, nicht ueberrumpelnd.
  - Woerter springen mit leichtem Bounce ein (`figure.bounce`, Standard an; der Hook ab Frame 0 steht komplett da).
  - Hook-Check ist Pflicht (`research.hook = { context, lean, payoffAt, snapback }`, das Tor stoppt ohne), er steht im Pruefbericht. Kontext im ersten Satz sagen, zeigen und schreiben; Frage/Neugier wecken; Wendung nach dem Hook; Antwort zeitnah. Den Anfang bestimmt Karim, ich mache nur Vorschlaege.
  - Laenge: eher kuerzer (Ziel 20-35 s). Das Tor gibt ab 85 Woertern einen Hinweis; zuerst Wiederholungen und Fuellsaetze kuerzen und Karim Vorschlaege machen.
  - Dunkler Grund mit Verlauf, Leuchten nur auf Schluesselwoertern, Serif-Kursiv fuer Quellen, Fokus-Zug am Szenenanfang, sparsame SFX.
  - sujud v1 ist freigegeben und bleibt wie es ist.
  - **Zentral statt am Rand (Karim 2026-12-15):** TikTok blendet oben, unten und rechts eigene Elemente ein; Text und Animationen sitzen daher zentral, nicht zu weit links, die Animationen dafuer kleiner. Kern bei Figuren-Videos: x 140-880 (Mitte 510), y 330-1400 (`CORE` in `src/VideoF.tsx`; `check-video` prueft denselben Kasten). Kein neuer Rahmen, keine Farbaenderung am Rand: nur die Lage und Groesse der Elemente aendern sich. Gilt als Regel fuer alle Pipelines; das Clip-Studio ist noch nicht darauf angepasst.
  - **Kein neues Video ohne Auftrag:** Regel- und Lage-Aenderungen gelten fuer kuenftige Videos. Bereits gelieferte Videos nicht von selbst neu rendern.
