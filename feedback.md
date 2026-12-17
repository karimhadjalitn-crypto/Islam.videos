# Feedback von Karim

Wird bei jedem kuenftigen Video angewendet. Neue Eintraege oben, mit Datum und Video.

## 2026-12-13 · al-ikhlas (v3, Rueckmeldung)

26. **Ayah im Bild ist abgehackt** (nicht komplett sichtbar). Jeder Vers muss vollstaendig lesbar sein; vor dem Render jeden Vers in voller Breite einzeln pruefen (Schrift darf nicht abgeschnitten werden, auch nicht durch Karte/Beschnitt/Glanz-Effekt).
27. **"Allah, As-Samad" wurde auf Arabisch vorgelesen, und falsch.** Genau wie Verse: Arabisches (auch einzelne arabische Begriffe wie As-Samad) wird nicht gesprochen. Stattdessen englisch umschreiben (z. B. "the Eternal Refuge") und das arabische Wort nur im Bild zeigen.

19. **Hook war richtig schlecht, unverstaendlich.** Die Geschichte ("Over and over, a man heard ...") zieht nicht. Neuer Hook im Stil "Fast jeder kennt diese Surah, aber fast keiner kennt ihren Wert" (Typ most-people-dont-know), nur besser formuliert. Hook muss in 2 Sekunden sofort klar und neugierig machen, ohne Vorwissen.
20. **Arabisch wird nicht vorgelesen.** Karim hoert trotzdem Arabisches in der Sprachspur. Verdacht: die IPA-Aussprachen (Surah, al-Ikhlas, Allah, As-Samad, Qur'an) klingen fuer ihn arabisch. Vor dem naechsten Video klaeren/aendern: nur englische Woerter, Eigennamen wie im Englischen ausgesprochen, keine arabisch klingenden Passagen. Nichts vorlesen, was im Bild arabisch steht.
21. **Eine Ayah war falsch geschrieben (vermutlich Vers 1).** Der Text kommt unveraendert von Quran.com (Codepunkte geprueft, stimmt), also vermutlich ein Darstellungsfehler der Schrift (Zeichen wie Sukun/Zeichen sieht im Bild wie Komma aus). Vor dem naechsten Video: Schrift/Rendering pruefen, Vers in Grossaufnahme ansehen, ggf. andere Schrift; Abgleich mit zweiter Quelle (Tanzil).
22. **Soundeffekte jetzt von ElevenLabs** (nicht mehr synthetisch), da die bisherigen nicht gefallen. Vor Generierung Kosten klaeren.
23. **Loop muss echt nahtlos sein:** Zuschauer darf nicht merken, dass das Video endet und neu startet. Kein "schau es nochmal an", kein Replay-Pfeil. Der letzte Satz muss grammatisch/inhaltlich in den ersten Satz muenden (Satz wird am Anfang fortgesetzt), Bild und Ton ohne Schnitt-Gefuehl (kein Fade nach Schwarz, kein Stille-Ende, gleiche Ausgangslage zum ersten Bild).
24. **Kein @HANDLE im Bild**, bis Karim einen echten Kanalnamen nennt. Auch kein CTA-Platzhalter.
25. **Kein pochender Kreis (Ripple) am Anfang:** Dekoration ohne Sinn raus. Jedes Bildelement muss etwas erklaeren.

## 2026-12-13 · al-ikhlas (v3)

12. **Hooks wechseln von Video zu Video:** mal Geschichte, mal offene Frage, mal direkte Frage an den Zuschauer, mal "Most people don't know this ...", mal "Most people make this mistake ...". Nie zweimal hintereinander derselbe Typ (`config/hook-history.json`, Pruefung im Skript-Tor).
13. **Ende erzeugt einen Loop:** der letzte Satz fuehrt klanglich und inhaltlich in den ersten Satz zurueck; das Bild blendet sauber in den Anfang. Hintergrund laeuft periodisch, damit der Neustart nahtlos wirkt.
14. **Stimme erzaehlerisch** (Storytelling-Ton), ueber Skript-Stil gesteuert.
15. **Viel schneller:** alles passiert deutlich schneller (Pausen kurz, Sprechtempo hoeher, kuerzere Animationen, haeufigere Szenenwechsel), aber der Zuschauer bekommt weiter alles Wichtige mit.
16. **Hervorheben und scharf stellen:** Quran-Verse, Hadithe und wichtige Aussagen werden visuell betont (groesser, dicker, Rahmen/Glanz); waehrend sie gelesen werden, ist alles andere unscharf und gedimmt.
17. **Meiste Inhalte zentral im Bild** (links/rechts als Abwechslung bleibt erlaubt, aber der Hook-Text am Anfang steht mittig).
18. Sounds: vorhandene Sounds beibehalten; falls sie nicht gefallen, danach ElevenLabs-SFX.

## 2026-12-13 · al-ikhlas (v2)

6. **Soundeffekte: viel mehr und lauter.** Jede Animation und jeder Szenenwechsel hat einen passenden Sound. Pegel so, dass man sie klar hoert (Stimme bleibt vorn).
7. **Arabische Quran-Verse werden nie vorgelesen**, nur die englische Uebersetzung. Arabisch steht nur als Schrift im Bild.
8. **Hochwertige, anschauliche Animationen** in jedem Video (erklaerende Grafiken, die den Inhalt zeigen), nicht nur einfache Einblendungen.
9. **Hook muss packen.** Die aktuelle (Hadith-Aussage + Ring) ist nicht packend genug.
10. **Skript als Infotainment:** lehrreich, aber so verpackt, dass auch Zuschauer mit wenig Aufmerksamkeit dranbleiben (Spannungsbogen, offene Fragen, Wendungen, Tempo).
11. **Text auf Kreisen/Ringen muss der Kruemmung folgen**, nicht waagerecht ueber dem Ring stehen.

## 2026-12-13 · al-ikhlas (Test 1)

1. **Mehr passiert, visuell:** Jede Szene braucht sichtbare Bewegung und Abwechslung (Szenenwechsel mit Uebergang, Hervorhebungen, Grafik-Elemente, leichte Kamerafahrt). Keine langen statischen Flaechen.
2. **Sprachlich spannender:** Skript mit Spannungsbogen, kurze Saetze, Struktur, die Neugier haelt (z. B. Zaehler "Verse one ... four").
3. **Hook muss halten:** Die erste Sekunde ist der staerkste Moment des Videos. Text ist ab Frame 0 sichtbar, keine leere Einleitung. Ueberraschende, belegte Aussage zuerst.
4. **Soundeffekte muessen hoerbar sein:** SFX werden auf feste Spitzenpegel normiert (nicht relativ zu leisen Rohdateien) und nach dem Mix gemessen.
5. **Wort-Einblendung schnell lesbar:** Woerter sind nach hoechstens ca. 0,1 s scharf und lesbar (kurze, schwache Unschaerfe).

## al-ikhlas (v4, Rueckmeldung: "Sehr gut gemacht", nur 2 Aenderungen)
28. **Kein Rassel-Sound:** Der Tick-/Rassel-Effekt (u. a. beim Einblenden der Verse, beim Zaehler) ist schlecht. Tick-SFX werden nicht mehr verwendet.
29. **Kein kosmisches Flackern in den Vers-Kaesten:** Hintergrund-Sterne funkelten durch die durchscheinenden Karten. Karten sind jetzt deckend, Sterne funkeln nicht mehr (ruhiger Hintergrund).

## al-ikhlas (v4.1, Rueckmeldung: Rassel und Flackern noch da)
30. **Rassel = chime, sparkle, thud, tick:** Analyse: Diese vier SFX bestehen fast nur aus Energie > 4 kHz (auch der "thud" ist ein hohes Knistern) und klingen wie Rasseln. Sie werden nicht mehr verwendet (Sperrliste in build-timeline.mjs). Bleiben: whoosh, swish, pop, boom, riser.
31. **Flackern = Render-Aussetzer:** Einzelne Bilder zeigten die Vers-Karte halb oder gar nicht (33 Bilder im Video). Ursache: CSS-Filter blur(0px) auf vielen Elementen (Szene, Hintergrund, jedes Wort). Filter jetzt nur noch aktiv, solange der Wert > 0 ist. check-video hat einen Flacker-Test (Einzelbild-Ausreisser), der solche Bilder findet.

## TikTok-Auswertung al-Ikhlas v4 (nach ca. 1,5 h: 150 Aufrufe) und neue Richtung (v5)
32. **Messwerte:** 95,8 % der Aufrufe aus "Fuer dich" (Konto lebt), 31 Likes/150 Aufrufe (~20 %), durchschnittliche Wiedergabe 3,6 s, nur 1,78 % sehen das ganze Video; Retention-Kurve faellt in der ersten Sekunde fast senkrecht. Problem = die ersten 1-3 Sekunden, nicht das Konto.
33. **Laenge:** neue Videos 30-50 s (statt 61-63 s), eine Kernfrage pro Video statt ganzer Sure. (Die 61-s-Vorgabe wird damit abgeloest; wordBudget/duration in config anpassen.)
34. **Hook:** Thema darf nicht sofort klar sein; der Zuschauer will eine Frage beantwortet haben. Mehr Fragen, Trigger, Aufforderungen, visuelle und akustische Hooks. Die ersten Sekunden entscheiden. Karim mag Typ B ("You've said these words a thousand times. Do you know what they mean?") und Typ C ("The Prophet said ... Most Muslims can't explain why"). Satz steht ab Frame 0 komplett im Bild (keine Wort-fuer-Wort-Einblendung am Anfang), Einschlag/Bewegung in Sekunde 1.
35. **Design:** Es darf nicht nach "noch ein KI-Video" aussehen; hochwertiger, eigener neuer Standard (nicht kopieren). Karte/Chip/Diagramm-Look (wirkt wie App-UI) ersetzen. Gute Referenzen: die vier Muhammed-Ucar-Videos (grosse ruhige Serifenschrift, gesamter Text als Dokument mit hervorgehobener aktueller Zeile, eine Einsicht pro Video, Zaehler/Struktur-Visualisierung).
36. **Hintergruende:** selbst bauen (Muster, Licht, Tiefe), kein Canva.

## al-Asr (erstes Video im neuen Kurzformat B, Umsetzung von 32-36)
37. **Format B ("Kino"):** 30-50 s, eine Kernfrage. Rollen: hook (1+), reveal, scholar/verses/insight/list, close. Hook-Zeile steht ab Frame 0 komplett im Bild (Sprecher-Fortschritt nur ueber Aufhellen, Grundhelligkeit 62 %). Sure als ruhiges Dokument, der gesprochene Vers leuchtet, die uebrigen stehen bei ~28 %. Keine Karten/Chips/Diagramme. Eigener Hintergrund (Licht, Staub, Vignette, Filmkorn; public/grain.png), kein Canva.
38. **Loop per Echo:** letzte 0,5 s blenden die erste Hook-Zeile im Zustand t=0 ein (Bild am Ende = Bild am Anfang), Boom auf Frame 0 loest den Riser am Ende auf. Der letzte Satz braucht keine gesprochene Bruecke (loop.mode "echo").
39. **Aufruf zum Handeln:** Schlussfrage gesprochen ("which one are you missing?") plus Zeile im Bild (format.cta), Nummern 1-4 als Kommentar-Anlass.

## Format C: Redner-Clips (Karims Idee, 2026-12-14)
40. **Idee:** englische Clips grosser, freigegebener Redner/Gelehrter; Redner laeuft in einem Rahmen oben (nicht in der Geste-Haelfte unten), die Rede wird als grosse Schrift mit leuchtenden Schluesselwoertern und Zusatzbildern unterstuetzt. Karim schickt die Clips als Datei, Erlaubnis ist geklaert, Quellen werden kontrolliert. Erster Prototyp: ayman-1 (Akhi Ayman, 31,8 s).
41. **Clip v1 waren "nur Untertitel":** Karim will echte After-Effects-Art: kinetische Schrift in alle Richtungen, visuelle Effekte, erklaerende Animationen, Redner darf fuer Animationen ausgeblendet und wieder eingeblendet werden. Stil der Referenzen (Apple-artige Bewegung, Bento-Kacheln mit 3D-Kamera), nicht kopieren. Clip-Studio komplett getrennt von der ElevenLabs-Pipeline (`clipstudio/`).
42. **Farben:** "Dunkel mit Orange schreit nach Claude". Clip-Studio jetzt hell/kuehl mit mehreren stimmigen Farben (Petrol, Indigo, Mint auf Off-White).
43. **Schwerpunkt (Karim, 2026-12-14):** Fokus liegt ab jetzt auf den Redner-Clips (Clip-Studio), die findet Karim deutlich hochwertiger. Dafuer neuer TikTok-Account nur fuer dieses Format, alter Account bleibt stehen (nichts loeschen). ElevenLabs-Videos (Format A/B) ruhen, bis Karim sie wieder will.
44. **"Merkt man voll, ist KI, bisschen viel" (Bekannter von Karim zum Ayman-Clip):** Grill-Runde ergab Stil v2 fuer das Clip-Studio, Details in `clipstudio/CLAUDE.md` ("Stil v2"). Kern: weniger Tricks pro Bild, echte Bilder/Gegenstaende statt UI-Kacheln, eine Leitfarbe pro Video, eine Grotesk-Schrift, gemischte Untertitel ohne Box, weniger SFX.
45. **Referenzen R4 (@maxkinzel, Motion Designer), 2026-12-15:** nur zum Lernen, kein neues Video. Karim: auf Colorgrading haben wir noch gar nicht geachtet, das ist wichtig; Transkript lesen, um aus einzelnen Stellen zu lernen; fruehere Referenzen nicht verwerfen. Ergebnis: `clipstudio/REFERENZEN.md`.
46. **Grundton (Karim, 2026-12-15): "ab jetzt dunkel".** Clip-Studio ab ayman-3 mit dunklem Look (tiefes Blauschwarz mit Verlauf, ca. 70/30 dunkel/hell), Rednerbild gegradet, Leitfarbe nur als leuchtendes Element, Serifen-Beschriftungen. Details in `clipstudio/CLAUDE.md` ("Dunkler Look").
47. **ayman-3 (Karim, 2026-12-15):** "Hintergrund dunkel, so wie er ist, ohne das Video dunkel zu machen" -> Rednerbild bleibt original, kein Grade. Schnitt bei 7-8 s ("They will reply" -> "I used to be") wirkte abgehackt, man merkt, dass der Redner eigentlich etwas anderes sagen wollte -> angefangene Satzteile ganz weglassen. Gut: Koranstellen, die der Redner erwaehnt, mit Arabisch und Versangabe einblenden (beibehalten). Sonst gut.
48. **Zuschauerbindung (Karim, 2026-12-15):** Die meisten Zuschauer gehen in den ersten Sekunden, nur wenige schauen durch. Regeln: (a) der Redner redet immer direkt ab 0,0 s; (b) mehr auf die Laenge achten (Ziel 20-30 s); (c) wo das Video anfaengt, entscheidet Karim; (d) erstes Bild lesbar, aber den Zuschauer nicht ueberrumpeln. Dazu Frage nach Nasheeds (ohne Instrumente, lizenzfrei): moeglich, noch nicht eingebaut. Details in `clipstudio/CLAUDE.md` ("Einstieg und Laenge").

## Figuren-Video (Karim, 2026-12-15): Hauptpipeline wieder aktiv
49. **Eigene Pipeline fuer selbst geschriebene Videos:** Neben dem Clip-Studio will Karim wieder Videos aus der ElevenLabs-Pipeline (Skript von Claude, Stimme Valerius). Dort lassen sich Ideen besser umsetzen.
50. **Strichmaennchen:** weiss, komplett weiss, kein Gesicht (nur ein Kreis als Kopf, ohne Augen, Ohren, Nase, Mund), leicht gluehend, schwarzer Hintergrund, Striche dicker. Darf sich bewegen und Dinge tun (z. B. beten), aber nur richtig: keine falschen Darstellungen, nicht irgendwo hinlaufen. Mehrere Figuren erlaubt; weibliche Figuren natuerlich bedeckt, schwarze Bedeckung. Alles Gelernte (dunkler Look, Leuchten, Serifen-Quellen, Hook ab Frame 0) einbauen. Erstes Video: sujud.
51. **sujud v1 (Karim, 2026-12-15): "Gutes Video"; freigegeben wie es ist.** Karim hat gefragt, ob die Lehren aus den Clips (Hook, R5/R6, Einstieg, Laenge) auch in der Hauptpipeline angewendet wurden. Ehrliche Antwort: teilweise (Dunkel, Leuchten, Serif-Quellen, Fokus-Zug, Hook ab Frame 0 ja; Boom auf Frame 0, Bounce, Hook-Check im Tor, Laengenziel nein). Fuer die Zukunft angewendet: leiser Einstieg, Bounce, Hook-Check Pflicht, Laengenhinweis (siehe CLAUDE.md "Figuren-Video"). sujud v1 bleibt unveraendert.
52. **Zentraler (Karim, 2026-12-15):** Animationen und Geschehen weiter in die Mitte, weil TikTok oben, unten und rechts eigene Elemente einblendet (sieht sonst unprofessionell aus); nicht zu weit nach links, lieber die Animationen etwas kleiner. Ausdruecklich: keine neuen Raender, keine Farbaenderungen am Rand. **Und: kein neues Video erstellen, wenn er es nicht verlangt hat** (ich hatte unaufgefordert neu gerendert und habe es abgebrochen). Umgesetzt im Code fuer kuenftige Figuren-Videos (Figur Massstab 1,42 -> 1,0, Text kleiner und im Kern); sujud v1 bleibt unveraendert.

53. (2026-12-15) Die Zentral-Regel (oben/unten/rechts TikTok-Oberflaeche, Inhalt in den Kern, kleiner, kein neuer Rand) war auch fuer die Prediger-Clips gemeint. Clip-Studio: `core`-Layout eingebaut (`CORE` in `clipstudio/src/v2/theme2.ts`), Standard fuer neue Clips, ayman-2/3 bleiben alt. Nur an Standbildern geprueft.
54. (2026-12-15) Karim schickte einen TikTok-Screenshot von ayman-3 und schrieb "Baue es dementsprechend um". Ich habe ayman-3 neu gerendert; das war nicht gewollt ("Unnötig"). "Umbauen" heisst: Pipeline/Layout fuer kuenftige Clips anpassen, nicht das gelieferte Video neu rendern. Im Zweifel kurz fragen. ayman-3 wurde auf den gelieferten Stand zurueckgesetzt (core: false).
55. (2026-12-15) Redner, wenn eingeblendet, mittig statt links (Karim: kommt auf TikTok besser an). Im Kern-Layout umgesetzt, der kleine Rahmen (small) zentriert; nur fuer neue Clips.
56. (2026-12-15) Pipeline-Seiten (Artefakte) bei Aenderungen still aktualisieren, Link nicht jedes Mal schicken. Nur auf Nachfrage oder wenn eine Seite neu ist.
57b. (2026-12-15) Redner-Fenster: Lichtschein dahinter, kein weisser Rand, abgerundet, etwas groesser. Standard im schwarzen Look (rahmen "leuchten").
57c. (2026-12-15) Redner-Fenster BREITER (nicht hoeher): x -10, w 1100, h 640. Hoeher war falsch verstanden. Standard im schwarzen Look.
57d. (2026-12-15) Redner-Fenster weiter unten (y 440), Icon+Wort ab y 1140. Karim: "so ist sehr gut".
58. (2026-12-16) Karim: ab jetzt bei den Clips nicht zu viel rausschneiden, nur wenn noetig oder wenn er es sagt. Lange Pausen kuerzen ist ok, Inhalt bleibt drin; inhaltliche Schnitte nur bei Pflicht-Gruenden (unbelegt/falsch) und dann im Bericht nennen.
59. (2026-12-16) Karim: im Video nicht zu viel Text auf einmal zeigen, sonst geht es zu weit nach unten. Max. 2 Zeilen pro Textblock (Ausnahme: kurze Woerter), Text muss oberhalb der unteren TikTok-Zone bleiben. (Erst falsch als "kurze Chat-Antworten" verstanden.)
60. (2026-12-16) Karim: Redner-Fenster ein Stueck nach rechts (mittig, x 20). Lesbarkeit: bei schnellem Reden nur wichtigste Woerter oder passende Animation, letztes Wort nicht nur einen Moment zeigen (Warnung LESEN: in v2.mjs). Gilt ab jetzt, nicht rueckwirkend.
61. (2026-12-17) TikTok-Analyse (ayman-5/6/8): Kurve faellt in Sekunde 1 auf ~50 %, danach flach -> Hook-Problem. Karim liefert immer eine starke Aussage am Anfang. Pipeline: Frame 0 nicht ruhig (Einzoom des Redner-Fensters 1,12 -> 1 in 0,5 s), erstes Wort schon auf Bild 0 sichtbar, erste Zeile mindestens "l" (v2.mjs warnt "START:"), Video startet bei 0,0. Gilt nur fuer neue Clips. Allgemein: bei jedem Clip Verbesserungspotenzial suchen, kleine Justierungen statt Umbau.
62. (2026-12-17) Karim: schneller arbeiten. Nur Koran- und Hadith-Stellen pruefen, nicht jeden Satz des Redners (keine Web-Recherche zu Tatsachenbehauptungen). Unklare Woerter weiter nicht als Text zeigen.
