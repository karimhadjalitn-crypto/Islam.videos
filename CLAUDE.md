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
