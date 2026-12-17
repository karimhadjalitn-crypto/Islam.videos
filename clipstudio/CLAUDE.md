# Clip-Studio (Redner-Clips)

Getrennt von der ElevenLabs-Pipeline im Hauptordner. Eigene Skripte, Komposition, Schriften, SFX und Ausgabe. Nichts von hier in `src/`/`scripts/` des Hauptordners einbauen und umgekehrt.

## Idee (Karim, 2026-12-14)
Englische Clips grosser Redner/Gelehrter (Erlaubnis laut Karim geklaert). Redner laeuft in einem Rahmen, der wandert, schrumpft, verschwindet und wiederkommt; dazwischen After-Effects-artige Motion-Grafik: kinetische Typografie (einzelne Woerter riesig, Slam/Skalierung/Unschaerfe), Kamera immer in Bewegung, 3D-geneigte Kachelraster, Formen, die verschmelzen, Ringe, Beben, Blitz. Nicht "nur Untertitel". Referenzen: Apple-Motion-Stil und Widget-Bento mit 3D-Kamerafahrt (nicht kopieren, nur die Art).

## Ablauf
1. Clip von Karim (Datei) -> `content/<slug>/clip.mjs` anlegen (input, cut, speaker, source).
2. `node clipstudio/scripts/make.mjs <slug> --only transkript` (faster-whisper small.en lokal; braucht huggingface.co-Hosts) -> Woerter mit Indizes lesen.
3. Szenenplan in `clip.mjs` schreiben (Wort-Indizes): Szenentypen `hook`, `better` (Schluesselwort + Balken-Wettlauf), `bento` (3D-Kachelraster), `united` (Kreise verschmelzen + Ring + Arabisch), `chips` (Begriffe als Kapseln + Durchstreichen), `impact` (Aufbau + Einschlag). Neue Typen in `src/Shots.tsx` ergaenzen, wenn ein Clip es braucht. Fehlhoerungen per `replace` korrigieren.
4. `node clipstudio/scripts/make.mjs <slug>` -> Schnitt, Zeitplan, Mix, Render, Pruefung (Loop-Naht, Flackern, Lautheit), Bericht. Ausgabe in `clipstudio/output/<slug>/` (nicht im Git, fremdes Material; ebenso `public/clips/`).

## Regeln
- Authentizitaet wie im Hauptprojekt: zitierte Verse/Hadithe vor dem Bau gegen die Quelle pruefen (Hadith nur Sahih/Hasan), sonst Stelle schneiden oder Clip ablehnen. Drohungen/Beleidigungen/unklare Stellen rausschneiden.
- Keine Personen-Darstellungen in Grafiken (nur abstrakte Formen), keine Propheten/Sahaba/Engel.
- Clip-Bild mit `-g 1 -bf 0` kodieren (sonst Render-Aussetzer im Videofenster). Kein `blur(0px)` stehen lassen (Helfer `blur()` in `src/lib.ts`).
- SFX nur whoosh, swish, pop, boom, riser (chime/sparkle/thud/tick klingen nach Rassel).
- Render: `npx remotion render clipstudio/src/index.ts Clip ... --public-dir=clipstudio/public` (macht make.mjs).
- Render mit `--concurrency=1` (macht make.mjs): bei paralleler Darstellung fehlten in Einzelbildern ganze Ebenen (3D-Kachelraster, Untertitel) oder Kachel-Muell erschien; mit einer Instanz 0 Ausreisser.
- (alt, ersetzt durch "Stil v2" unten) Look: After-Effects-Art (kinetische Schrift, Wort-Slams, 3D-Kamerafahrten, erklaerende Grafiken, Redner ein-/ausblenden), alle 1-3 s ein neues Bild mit Klang. Farben hell und kuehl: Off-White-Grund, Marineblau-Schrift, Petrol #0F766E, Indigo #4338CA, Mint #5EEAD4. Kein Dunkel+Gold/Orange (wirkt wie Claude-Branding, Karim 2026-12-14).
- Profilbild des Clip-Accounts: `brand/profilbild-c.png` (Achtzack-Stern Mint/Indigo auf Marineblau), von Karim gewaehlt 2026-12-14. Erzeugt mit `brand/make-avatar.mjs`.

## Stil v2 (Grill-Runde mit Karim, 2026-12-14) - gilt ab dem naechsten Clip
Anlass: Ein Bekannter fand den Ayman-Clip "merkt man voll, ist von KI, bisschen viel". Referenzen: alle drei von Karim (Apple-Motion, Bento-3D, refined.motion) plus allgemeines Profi-Motion-Design, keine einzelne kopieren.
- **Untertitel gemischt:** Typo-Block (gesprochene Woerter als Gestaltung: Fuellwoerter klein, Schluesselwoerter gross Bold-Italic, gestapelt), Wort-fuer-Wort ohne Box und ruhige Zeilen wechseln je nach Stelle, auch neben dem Redner. Keine weisse Untertitel-Box.
- **Redner:** wechselnd - mal in echten Gegenstaenden (Monitor, Fernseher, Handy, Bilderrahmen ...), mal schlichter Rahmen, mal fast Vollbild; aus-/einblenden bleibt.
- **Bilder:** Linien-Grafik (zeichnet sich), KI-Bilder (nur wenn sie nicht kuenstlich wirken), 3D-Objekte im Code. Keine Stockfotos (Pexels wird nicht eingerichtet, Entscheidung Karim 2026-12-14).
- **Menschen:** nur gesichtslose Silhouetten. Keine Fotos von Gesichtern. Weiter tabu: Propheten, Sahaba, Engel, Darstellung Allahs.
- **Farbe:** eine kraeftige Leitfarbe pro Video + Weiss/Hellgrau/Marine; harte Wechsel zwischen hellen und vollfarbigen Szenen. Keine Farbwolken/Blobs.
- **Dichte:** alle 2-3 s ein neues Bild, aber pro Bild EINE Idee und 1-2 Bewegungen. Viel Leerraum, nicht alles mittig.
- **Schrift:** eine Grotesk-Familie in Regular/Bold/Bold-Italic, Gross-/Kleinschreibung, starke Groessenkontraste. Keine Serifen-Kursive mehr.
- **Bleibt:** Redner aus-/einblenden, 3D-Kamerafahrt (mit echten Bildern statt Farbkacheln), Durchstreichen, arabische Schrift einblenden.
- **Fliegt raus:** Ringe, Strahlen, Pulse, Blitz, Wackeln, Kapseln/Chips, Balken mit Pfeilen, verschmelzende Kreise, Leuchten.
- **Ton:** ca. 8-12 SFX pro 30 s, leiser, nur Szenenwechsel und 2-3 Schluesselmomente.
- **Marke/Ende:** nahtloser Loop, kein Abspann, kein Logo im Bild. Rednername 2-3 s am Anfang am Rahmen, dann weg.
- **Vorgehen:** Ayman nicht neu bauen; naechster Clip direkt im Stil v2.

## Technik Stil v2 (ab ayman-2)
- `clip.mjs` mit `version: 2`: `segments` (Quellzeiten, mehrere Schnitte), `lead` (Leitfarbe), `scenes` vom Typ `typo` | `ledger` | `band` | `plane`; Woerter als Indizes in `words.json`. Woerter ausserhalb der Segmente fallen weg.
- Zeitplan/Schnitt: `scripts/v2.mjs` (Umrechnung Quellzeit -> Videozeit, Szene beginnt genau am Schnitt, wenn dort ein Segment anfaengt; Klangplan ~12 pro 30 s). Komposition `ClipV2` (`src/v2/`).
- Rednerbild je Szene fest: `frame`, `small`, `band` (volle Breite), `tv` (gezeichneter Monitor), `hidden`.
- Bei unklarem Ton mit `medium.en` transkribieren: `python3 clipstudio/scripts/transcribe.py <video> <words.json> medium.en`.
- Schriften: Inter Tight 400/500/700/800 normal+kursiv (latin + latin-ext fuer ā/ī/ū).

## Referenzen und Colorgrading
Alle Referenzen von Karim (R1-R4) und was daraus folgt: `clipstudio/REFERENZEN.md`. Neue Referenzen dort ergaenzen, alte nicht verwerfen. Wichtigste neue Erkenntnis (R4, @maxkinzel): Colorgrading ist ein eigener letzter Schritt, ein einheitlicher Look statt Flachfarben; "so viel wie noetig, so wenig wie moeglich".

## Dunkler Look (Karim, 2026-12-15) - gilt ab ayman-3
Karim: "ab jetzt dunkel". Grundton tiefes Blauschwarz (Verlauf, nie reines Schwarz), ca. 70 % dunkle / 30 % helle Szenen (hell = Kontrast fuer Koranverse und direkte Fragen). Einschalten mit `look: "dark"` in `clip.mjs`; dann gilt automatisch:
- **Rednerbild bleibt original** (Karim, 2026-12-15: "Hintergrund dunkel, ohne das Video dunkel zu machen"): kein Grade, keine Abdunklung, keine Vignette auf dem Video. Nur grosser weicher Schatten unter Rahmen/klein. Randabfall liegt nur auf dem Grund unter dem Inhalt.
- Grund als Verlauf mit Randabfall (`bgFill` in `theme2.ts`), Korn etwas staerker.
- Leitfarbe nur als Element (Schluesselwort mit echtem Leuchten), keine Vollflaechen mehr; `leadDeep` = dunklere Fassung fuer helle Szenen.
- Woerter mit Ueberschwingen, Fokuszug (Unschaerfe -> scharf) bei jedem Szenenwechsel, Kamera treibt leicht.
- Kleine Serifen-Kursive (Cormorant Garamond) fuer Beschriftungen: Name des Redners, Versangaben, Platznummern.
- Neue Szene `rank`: Rangliste, neue Eintraege schieben sich oben hinein, Anker (z. B. "Allah") steht unten.
- Klaenge sparsamer: Whoosh nur bei Wechsel hell/dunkel.
- `replace` mit `""` blendet ein Wort aus (z. B. zweiter Teil von "ta 'ala").
- Schnitt: nie mitten in einen Gedanken schneiden, der hoerbar weitergeht (ayman-3: "They will reply | I used to be" wirkte abgehackt, Karim). Lieber den angefangenen Satzteil ganz weglassen, Frage direkt in die Antwort.
- Koranverse im Clip (Karim findet gut, dass Stelle und Angabe dastehen, beibehalten): Text von api.quran.com (Uthmani) und Tafsir Ibn Kathir (quran.com) pruefen, in `verses` festhalten; landet im Pruefbericht.

## Einstieg und Laenge (Karim, 2026-12-15, nach Blick in die TikTok-Zahlen: die meisten gehen in den ersten Sekunden)
- **Der Redner redet ab 0,0 s.** Kein Anlauf, keine Atempause, keine Stille am Anfang. Segment 1 beginnt auf dem ersten hoerbaren Laut. `make.mjs` warnt, wenn die ersten 0,25 s fast still sind oder das erste Wort spaet kommt.
- **Wo das Video anfaengt (welcher Satz), entscheidet Karim.** Nicht von mir umstellen. Ich darf einen staerkeren Einstieg vorschlagen, aber nur als Vorschlag.
- **Laenge:** eher kuerzer, Ziel 20-30 s (alles darueber nur, wenn Karim es will oder der Gedanke sonst nicht traegt). `v2.mjs` gibt ab 30 s einen Hinweis. Bei zu langen Clips Wiederholungen, Fuellsaetze und Pausen zuerst kuerzen und Karim Kuerzungsvorschlaege machen.
- **Erstes Bild: lesbar, aber nicht ueberrumpeln.** Ab Bild 0 steht der erste Satz ruhig da (kein Anlauf mit leerem Bild), aber ohne laute Effekte: keine Slams/Blitze/Boom-Einschlaege im ersten Bild, keine Ueberladung. Name des Redners klein und dezent.
- **Nasheeds** (Karim fragte, 2026-12-15): ohne Instrumente, nur wenn Lizenz geklaert; Datei von Karim, unter der Rede leise mit Ducking, weich ein-/ausblenden. Ob "ohne Instrumente" stimmt, kann ich nicht hoeren: Karim entscheidet. Noch nicht eingebaut.
- **Hook-Check im Prüfbericht** (aus R5/R6, siehe `REFERENZEN.md`): in `clip.mjs` das Feld `hook: { context, lean, payoffAt, snapback }` ausfuellen; `make.mjs` schreibt es in den Bericht. Fehlt es, steht dort eine Erinnerung. Nur Vorschlaege machen, wenn der Anfang schwach ist; den Anfang bestimmt Karim.

## Zentral-Regel (Karim, 2026-12-15, gilt auch fuer die Prediger-Clips)
- TikTok legt oben, unten und rechts eigene Oberflaeche ueber das Bild. Redner-Rahmen, Text, Verse und Grafiken liegen deshalb **zentral** im Kern: x 140-850, y 270-1380 (nach Karims TikTok-Screenshot: Handy zeigt nur x 96-984 des Videos, Icons rechts ab x 864, Beschreibung unten ab y 1420), nicht zu weit links, dafuer etwas kleiner.
- **Kein neuer Rand, keine Farbaenderung am Rand**: nur Position und Groesse aendern. Der Grund (Verlauf, Korn) bleibt vollflaechig.
- Technik: `core: true` (Standard fuer neue Clips, `clip.mjs` kann `core: false` setzen) setzt den gesamten Vordergrund in `VideoV2.tsx` per `CORE` (Faktor 0,8, Ursprung 140/270). Im Kern gibt es kein Rand-zu-Rand-Band (Speaker `band` wird so breit wie `frame`).
- ayman-2 und ayman-3 haben `core: false` (so geliefert, bleiben unveraendert). Ein Layout-/Regelwunsch von Karim gilt nur fuer kuenftige Clips; gelieferte Clips nie neu bauen, auch nicht auf "baue es um" hin, ohne vorher nachzufragen.
- Geprueft nur an Standbildern von ayman-3 mit Overlay der TikTok-Zonen; ein voller Clip im neuen Layout wurde noch nicht gebaut. Beim naechsten Clip Standbilder aller Szenentypen ansehen (Verse, `rank`, Band, Monitor).
- **Redner zentriert** (Karim, 2026-12-15, "kommt auf TikTok besser an"): Ist der Redner eingeblendet, steht er mittig im Bild, nicht links. Im Kern sitzt `frame` ausserdem etwas tiefer (y 300 statt 210), damit Rahmen + Text zusammen mittiger stehen; Textbloecke darunter ab y ~880. Im Kern-Layout: `frame` und `tv` sind mittig, `small` sitzt jetzt auch mittig (x 302), die Kopfzeile der Liste (`ledger`) rutscht dafuer unter das Rednerbild. Gilt fuer neue Clips.

## Schwarzer Look (Karim, 2026-12-15, "ab jetzt komplett schwarz") - gilt ab dem naechsten Clip, ersetzt "dunkel"
Einschalten mit `look: "black"` in `clip.mjs` (ayman-3/4 bleiben `dark`, nichts davon neu bauen, solange Karim es nicht verlangt). Beobachtet hat Karim das auf TikTok bei aehnlichen Videos: "so wirkt es oft besser".
- **Grund komplett schwarz** (#000, kein Verlauf, keine Vignette, kein Korn). Alle Szenen schwarz; `bg: "light"` wird in diesem Look ebenfalls schwarz.
- **Schrift und Bilder weiss**, mit der Schriftgroesse spielen wie bisher. **Akzentfarbe selten** (nur fuer wichtige Woerter/Bilder), und nur **klares Rot oder Gruen** (`lead`: Rot `#FF2B2B`, Gruen `#22E07A`), je nachdem, was inhaltlich passt (Rot: Jahannam/Haram/Gefahr, Gruen: Jannah/Gutes). **Nie Orange, nie Lachs/Salz-Rot** (ayman-4 hatte `#FF5B4F`, das wirkte orange). `v2.mjs` warnt bei anderen Farben.
- **Redner mittig und gross, nicht zu oft weg.** Er steht von Bild 0 an mittig (Modus `frame`, im Kern 888x600 statt 888x500). Der Modus `small` wird im schwarzen Look zu `frame` (nicht zu klein). `hidden` nur kurz und mit Grund; Richtwert: Redner mind. 60 % der Zeit im Bild, `v2.mjs` warnt darunter und bei erster Szene ohne Redner.
- **Oefter visuelle Sachen einblenden:** Nennt der Redner einen Gegenstand/Begriff (Beispiel von Karim: Aufzaehlung "vape, weed, zina" -> Vape-Bild, Blatt, Bett), kommt dazu eine **weisse Linien-Zeichnung**, die sich zeichnet, mit dem Wort gross darunter. Szenenfeld `icons: [{ name, w: [Wortindizes], lead? }]` (ein Bild zur Zeit, naechstes ersetzt hart; Redner bleibt dabei oben im Bild). Vorhandene Zeichnungen in `src/v2/Icons2.tsx`: bottle, car, pill, syringe, vape, bed, leaf (Weed), cash, controller, phone, flame, crown, book, cigarette, glass. Neue Begriffe: dort eine Zeichnung ergaenzen (120x120, nur Gegenstaende, nie Personen/Propheten/Sahaba/Engel). Pro Clip mehrere solcher Bild-Momente einplanen, nicht nur Text.
- Vorschau-Beispiel (nur Standbilder, kein Video): `content/ayman-4b/clip.mjs` (ayman-4 im neuen Look). Geprueft nur an Standbildern; ein ganzer Clip in diesem Look wurde noch nicht gebaut. Unten im Bild bleibt im Kern viel Schwarz (Redner oben, Text/Bild darunter) - beim ersten echten Clip anschauen, ob das gut wirkt.

## Redner-Fenster im schwarzen Look: Lichtschein (Karim, 2026-12-15)
- Standard bei `look: "black"`: `rahmen: "leuchten"` = weicher weisser Lichtschein HINTER dem Fenster, kein Rand/keine Linie, Ecken stark abgerundet (rad 44), Fenster breiter (x 20, w 1100, h 640, y 440 -- 2026-12-16 um 30 px nach rechts, damit mittig; rechts ca. 70 px in der TikTok-Icon-Zone, mehr wird abgeschnitten; Icon+Wort darunter ab y 1140, Icon 280). Der dunkle Video-Schatten ist dabei aus.
- Abschaltbar mit `rahmen: null` im clip.mjs. Nur fuer neue Clips, gelieferte nicht neu rendern.

## Schnitt-Regel (Karim, 2026-12-16)
- Nicht zu viel rausschneiden. Inhalt bleibt drin, nur wenn noetig (unbelegt/falsch, Rote Linien) oder wenn Karim es sagt. Lange Pausen (> ~0,9 s) kuerzen ist ok.
- Die 20-30-s-Faustregel tritt dahinter zurueck: lieber laenger als Inhalt weglassen.

## Text-Menge (Karim, 2026-12-16)
- Nicht zu viel Text auf einmal: hoechstens 2 Zeilen pro Textblock (3 nur bei sehr kurzen Woertern). Lieber eine Szene mehr.
- Grund: mit dem Redner-Fenster bei y 440-1080 rutscht ein 3-4-zeiliger Block zu weit nach unten (TikTok-Beschreibung ab Bild-y ~1420).

## Lesbarkeit der Schrift (Karim, 2026-12-16)
- Redet der Redner schnell oder viel, kommt man beim Lesen nicht mit (z. B. letztes Wort nur einen Moment sichtbar). Dann: nur die wichtigsten Woerter zeigen (Fuellwoerter weglassen) oder, wenn es passt, mit einer passenden Animation arbeiten (Wort gross einblenden/halten) statt jedes Wort zu schreiben.
- Richtwert: letztes Wort einer Szene mind. ~0,5 s sichtbar, hoechstens ~3 Woerter/s. `v2.mjs` warnt mit `LESEN:`; Warnungen vor dem Rendern abarbeiten.
- Redner-Fenster liegt jetzt etwas weiter rechts (x 20 statt -10), damit es mittig wirkt.

## Start-Regel: Hook (Karim, 2026-12-17)
- Analyse: die meisten springen in Sekunde 1 ab. Deshalb: Frame 0 darf nicht ruhig sein, die ersten Woerter sind gross.
- Umgesetzt (schwarzer Look, `clip.opening: false` schaltet aus): Redner-Fenster zoomt in den ersten 0,5 s von 1,12 auf 1 (`Speaker2`), das erste Wort steht schon auf Bild 0, die erste Zeile wird auf mindestens `l` gesetzt, wenn sie <= 11 Zeichen hat (m bricht ab ca. 21 Zeichen um) (sonst warnt `v2.mjs` mit `START:`: Zeile kuerzen oder teilen).
- Redner spricht ab 0,0 s. Karim liefert die starke Eroeffnungsaussage, wir schneiden nicht dafuer um.
- Gilt nur fuer neue Clips, nichts neu rendern. Immer Verbesserungspotenzial suchen, kleine Justierungen.

## Modell-Routing (Karim, 2026-12-17)
- Transkript, Schnitt, Zeitplan, Mix, Render, Mux: lokale Skripte, kein Modell.
- Regelpruefung: `node clipstudio/scripts/regeln.mjs <slug>`. Rot = Regelverstoss (Zeilen, Zeichen, Arabisch, Start). Gelb "FRAGE" = offene Quelle oder Aussage, nur melden, nicht selbst blockieren; Karim wird gefragt.
- Design (clip.mjs, Hook, Szenen): nur Opus.
- Quellen (Verse, Hadith, Tafsir): immer inhaltlich geprueft, nur vom starken Modell. Sonstige Aussagen des Redners NICHT einzeln recherchieren (Karim, 2026-12-17: schneller arbeiten); `claims` nur fuer offensichtlich heikle Stellen. Ein Pruefvermerk im Feld `note` oder `status` ("geprueft ...") schliesst die Frage.
