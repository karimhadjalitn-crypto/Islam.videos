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
- Keine Propheten, Sahaba, Engel (auch nicht als Silhouette), kein Allah-Bild. Menschen nur als Strichmaennchen nach `assets/character-reference.png` (fehlt sie: nachfragen, nicht zeichnen). Frauen voll bedeckt mit Kopftuch. Tiere nur als Symbole ohne Gesicht.

## Format
- 1080x1920, MP4 H.264+AAC, 61–63 s Ziel (hart 60,5–65 s), Laenge ueber das Skript steuern. Keine Musik. Voiceover vorn, Pegel normalisiert.
- Stimme: einmal in `config/config.json` festgelegt, nicht pro Video neu waehlen. Ein Take pro Video.
- `feedback.md` bei jedem Video anwenden.

## Qualitaet (aus Karims Feedback, gilt fuer jedes Video)
- Hook: Text ab Frame 0, staerkster Moment zuerst, belegte Ueberraschung/Geschichte statt Faktenaufzaehlung.
- Skript als Infotainment: kurze Saetze, offene Fragen, Wendungen, Tempo; lehrreich, aber nie traege. Jede Aussage bleibt belegt.
- Animationen hochwertig und erklaerend (Grafik zeigt den Inhalt: Netz, Kette, Umlaufbahnen, Vergleiche), keine reinen Text-Einblendungen. Keine Figuren, Propheten, Sahaba, Engel.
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
