# Lernen aus Referenzen (Clip-Studio)

Karim schickt Referenzen zum Lernen, nicht zum Kopieren. Frühere Referenzen bleiben gültig, neue kommen dazu. Jede Referenz: was sie zeigt, was wir daraus lernen, was wir schon umgesetzt haben.

## R1 + R2: Apple-artige Motion und Bento-3D (Karim, 2026-12-14)
- Riesige einzelne Wörter, die mit Skalierung und Unschärfe einschlagen; ständige Kamerabewegung (Push-ins, 3D-Kippen über ein Kachelraster); jede 1–3 s ein neues Bild.
- Umgesetzt in Stil v1 (ayman-1). Zu viel auf einmal, wirkte "KI-haft" -> Stil v2 (weniger pro Bild).

## R3: refined.motion (Mac-Monitor, Vollfarbe Grün) (Karim, 2026-12-14)
- Redner läuft in einem echten Gegenstand (Monitor), Schrift als Block aus kleinen Füllwörtern und großen kursiven Schlüsselwörtern, harte Wechsel zwischen heller Szene und einer kräftigen Vollfarbe, Linien-Grafik (Schachfigur), gesichtslose Silhouetten, Durchstreichen.
- Umgesetzt in Stil v2 (ayman-2): Typo-Blöcke, Monitor, Leitfarbe pro Video, Linien-Icons, Durchstreichen.

## R4: @maxkinzel, professioneller Motion Designer (Karim, 2026-12-15)
Drei Videos, 4:3 (768x576, 25 fps, mit TikTok-Wasserzeichen; Werte unten sind daher Näherungen). Auf Deutsch transkribiert (lokal, Whisper small; einzelne Wörter können falsch sein).

### Was er sagt (die lehrreichen Stellen)
- **Methode in drei Ebenen:** (1) alles, was sich nicht bewegt (Hintergründe, Screenshots), (2) alles, was sich bewegt, (3) **am Ende Colorgrading, Effekte und Kamerafahrten**. Teilt ein großes Projekt in kleine Schritte.
- **"Ein gutes Video zeigt nicht alles. Es zeigt so viel wie nötig und so wenig wie möglich."**
- **Rolle als Übersetzer:** "von der Sprache des Absenders in die des Empfängers". Technische Skills sind nicht das Entscheidende; es geht darum, was beim Zuschauer ankommen soll.
- **Selbstkritik an einem alten Edit:**
  - Kein echter Shape-Morph: zwei übereinanderliegende Boxen, die schnell ein-/ausgeblendet werden -> man sieht Ränder. Echte Verwandlung einer Form in die andere nötig.
  - **Glow falsch:** Standard-Glow wirkt wie "weiße Farbe hinter den Buchstaben" statt wie Leuchten. Richtig: weiche Lichtabnahme, die vom Buchstaben ausgeht.
  - **Bewegung fehlt:** Nachrichten ohne Bounce. "Bewegung fällt einem nicht direkt auf, aber wenn sie fehlt, merkt man, dass etwas nicht stimmt."

### Was man im Bild sieht
- **Zwei Welten im Wechsel:** dunkle, gefilmte Szenen (Mensch am Schreibtisch) und helle, saubere Grafik-Szenen. Harter Kontrast zwischen beiden.
- **Colorgrading der dunklen Szenen (gemessen):** Schwarz sehr tief (Schatten ca. RGB 10-11), Mitten dunkel (Luma-Median ca. 0,08), Lichter warm (ca. RGB 120-150 / 100-105 / 90-95, Hautton), Sättigung mäßig (ca. 0,23), Schatten leicht kühl/neutral. Warme Lampe (Orange) im kühlen Raum, Orange als kleiner Akzent (Mauspad, Lampe, Button).
- **Helle Grafik-Szenen (gemessen):** nie reines Weiß (Lichter ca. 0,93), nicht flache Fläche: breite Helligkeitsverteilung (25 %-Wert 0,5-0,8) durch weiche Verläufe und Schatten; Sättigung sehr niedrig (0,07-0,15); neutral bis leicht kühl (Ref a) oder leicht warm (Ref c). Farbe nur als **ein** sattes Element (iMessage-Blau, Orange-Button, Blau der Zeitleiste).
- **Tiefe:** Makro-Kamerafahrten durch Oberflächen, starke Tiefenunschärfe im Vordergrund, Unschärfe als Übergang; weiche, große Schatten unter Karten; Mauszeiger als Handlung (klickt, zieht).
- **UI-Mockups sehr genau** (iMessage, Sperrbildschirm mit Benachrichtigungen, Zeitleiste), Elemente poppen mit Überschwingen herein; Häkchen/Kreuz-Vergleich (richtig/falsch).
- **Schrift:** kleine, elegante Kursiv-Serife für Ebenen-Beschriftungen ("Layering", "static", "movement", "stylizing"); Grotesk für UI.
- **Endkarte:** TikTok-Suchleiste mit Handle (wie R3).

### Vergleich mit unserem Ayman-2 (gemessen, 2026-12-15)
- Helle Szenen: **75 % der Pixel haben denselben Helligkeitswert (0,92)** = flache Fläche. Referenz: weiche Verläufe und Schatten. Wirkt dadurch "digital/KI".
- Kobaltblau: Sättigung 0,79, ohne jeden Verlauf; Referenz: Farbe nur als einzelnes Element auf neutralem Grund.
- Rednerbild **ungegradet** (beiges, flaches Original), in allen Szenen gleich. Referenz: das Realbild ist Teil des Looks (tief, kontrastreich, einheitliche Tönung).
- Kein Glow, keine weichen Schatten (außer kleinem Schlagschatten beim Rahmen), keine Tiefenunschärfe, Bewegung ohne Überschwingen bei den meisten Elementen, kein Morph (nur Ein-/Ausblenden).
- Zu viel Inhalt pro Bild: Schlüsselgedanke geht neben Liste, Monitor, Arabisch, Umschrift teils unter.

### Folgerungen für den nächsten Clip (ab ayman-3 größtenteils umgesetzt, siehe Punkt 9)
1. **Eigener Grade-Schritt am Ende** (Ebene 3 von Max): ein einheitlicher Look über alle Szenen, nicht pro Szene separat zusammengewürfelt.
   - Redner-Video graden: Schwarz tiefer, S-Kurve, beige Wand entsättigen, Tönung passend zur Leitfarbe; in dunklen Szenen moodier, in hellen natürlich.
   - Helle Flächen: weicher Verlauf statt Flachfarbe, leichter Randabfall, große weiche Schatten unter Rahmen/Karten, nie reines Weiß.
   - Farbe sparsam: ein sattes Element, Rest neutral; Leitfarbe nicht als Vollfläche mit Sättigung 0,8.
   - Feines Korn über alles (bei uns schon da, aber sehr schwach).
2. **Echter Glow:** weichgezeichnete Kopie der hellen Teile, additiv/Screen darübergelegt (nicht weiße Kontur). Nur dort, wo es Sinn hat.
3. **Bewegung überall leicht vorhanden:** jedes Element mit Überschwingen (Bounce) einblenden; Kamera nie ganz still.
4. **Echter Morph** (Form A wird zu Form B, per SVG-Pfad-Interpolation) statt Überblenden.
5. **Tiefenunschärfe** als Übergang oder Fokuswechsel, Makro-Kamerafahrt über eine Fläche.
6. **Weniger zeigen:** pro Szene eine Aussage, die Zuschauer*in versteht; alles andere raus ("so wenig wie möglich").
7. **Entschieden (Karim, 2026-12-15):** Kleine **Serifen-Kursive nur für Beschriftungen** kommt dazu (Hauptschrift bleibt die Grotesk). Orange nur als kleiner Akzent ist ok (nicht dunkel + Orange als Gesamtlook, wegen "schreit nach Claude").
8. Arbeitsreihenfolge je Clip: Text/Schnitt -> statische Ebene -> Bewegung -> **Grade/Glow/Kamera** -> Ton.

9. **Entschieden (Karim, 2026-12-15): ab jetzt dunkel.** Überwiegend tiefes Blauschwarz (nicht reines Schwarz) mit hellen Szenen als gezielter Kontrast, ca. 70/30 wie bei Max. Umgesetzt ab ayman-3 (`look: "dark"`, siehe `CLAUDE.md`). Punkte 1-3, 5 und 7 sind damit umgesetzt; 4 (echter SVG-Morph) noch offen. **Ausnahme zu Punkt 1 (Karim, 2026-12-15):** das Rednerbild wird NICHT gegradet/abgedunkelt, nur der Hintergrund ist dunkel.

## R5: "Triple Hook Method" (Screenrecording eines Reels, kallawaymarketing, 125 s) (Karim, 2026-12-15)
Quelle: Bildschirmaufnahme (Instagram-Reels-Oberfläche). Ton lokal mit faster-whisper medium.en transkribiert, Bild in Stichproben angesehen (Ton selbst höre ich nicht). **Alle Zahlen und "wir haben Daten"-Aussagen sind Behauptungen des Sprechers, nicht von mir überprüft.** Es geht um Hooks (die ersten Sekunden) für Ersteller, nicht um Redner-Clips; relevant ist, was für unseren Schnitt und Aufbau gilt.

### Was er sagt (gekürzt)
- **Der Hook hat drei Teile: Kontext, Lean, Contrarian Snapback.**
- **1. Kontext:** Der erste Satz muss sofort sagen, worum es im Video geht. Zuschauer*innen schauen nur, wenn sie ein eigenes Interesse am Thema haben. Kontext gleichzeitig **sagen, zeigen und als Text schreiben**, am besten alle drei. Schon wenn der Kontext erst in der zweiten Satzhälfte kommt, sollen die Skip-Raten deutlich steigen ("Daten" laut Sprecher).
- **2. Lean:** Neugier in eine Richtung wecken, damit man "sich hineinlehnt": ein Beleg oder eine Zahl, ein konkreter Schmerzpunkt oder Nutzen, oder etwas Interessantes/Schockierendes/Unerwartetes. Test: die ersten ein bis zwei Sätze für sich lesen: Ist der Kontext sofort klar, und gibt es einen Grund, weiterzuschauen?
- **3. Contrarian Snapback:** Wie beim Angeln erst den Haken in eine Richtung ziehen lassen, dann in eine andere ruckeln. Etwas sagen, das den Zuschauer von der Richtung wegzieht, in die er sich lehnte. Ohne Wendung wird es vorhersehbar.

### Was man im Bild sieht (Stichproben, Beschreibung)
- **Schwarzer Grund, weiße Schrift, rot/grün nur als Bedeutungsfarbe** (rot = schlecht/Skip, grün = gut). Bestätigt unseren dunklen Look.
- **Titel als Mischung:** Kursiv-Serife (klein, elegant) + fette Grotesk ("How To Create a Killer Hook", "The Triple Hook Method" mit Serife in "Method"). Bestätigt unsere Entscheidung "Serifen-Kursive nur für Beschriftungen".
- **Redner wechselt:** klein unten (Bild-in-Bild) und vollbildig. Oben darüber wechselnde Grafik-Karten: Telefon-Mockup, Dokument mit Zeilen (HOOK / BODY / CTA, der Hook-Teil zeichnet sich grün), Rangliste, Kurve (Skip-Rate, grün gegen rot gezeichnet), Häkchen-Liste ("Is the context immediately clear? ✓"). Dieselbe Idee wie bei uns (Redner abwechselnd, Grafik zeigt, was gesagt wird).
- **Erklärung durch ein Bild/Gleichnis:** Angel-Haken als gezeichnete Bogenlinie mit Ruck, dazu "Hook-Lean-Snap" als drei Schritte. Eine Idee pro Bild, selbst gezeichnet.
- **Nummerierte Liste mit Fokus:** 01 The Context / 02 The Lean / 03 Contrarian Snapback; der Punkt, um den es gerade geht, ist scharf, die anderen unscharf/gedimmt. Entspricht unserer Rangliste (`rank`) und dem Fokuszug.
- **Untertitel:** immer **ein Wort auf einmal**, weiß, fett, feste Stelle zwischen Grafik und Redner, keine Box. Wörter wechseln im Sprechtempo.
- **Tempo:** In den ersten 4 s mindestens vier Bildwechsel (Dokumentkarte, Telefon mit Clip, Telefon mit Grafik); danach laut Stichprobe alle paar Sekunden ein neues Bild.
- **Erstes Bild:** Titel steht sofort, der erste Satz kommt gesprochen und als Wort-Untertitel ab Sekunde 0.

## R6: "Jeder gute Hook erzeugt eine Frage" (Screenrecording eines Reels, robertmckeaveney, 57 s) (Karim, 2026-12-15)
Quelle wie R5. Gelehrt wird: **Ein Hook funktioniert, weil er eine Frage im Kopf auslöst; die Antwort ist die Belohnung (Payoff).** Wer sich keine Frage stellt, schaut nicht, um die Antwort zu bekommen. Beispiele (er zeigt vier fremde Clips): eine pinke Wand wird gestrichen ("Was streicht er? Warum in der Ecke?"), ein Sprung ("Wo landet er? Wie viele Drehungen?"), "Ich gehe nicht aus diesem Raum, bis ich 100.000 $ verdient habe" ("Schafft er es? Wie?"), "Kann man mit 1 Stunde lernen eine Prüfung bestehen?" (die Frage steht direkt im Hook).
- **Bild:** Redner groß im unteren Teil, **die Beispiel-Clips klein oben** (als eigenes Fenster), Text "Great hook = question" fest über dem Redner, Wort-für-Wort-Untertitel, am Ende eine Profilkarte (Folgen). In den ersten rund 4 s spricht er noch nicht: das erste Bild ist ein stummer Clip mit der Textzeile, die den Gedanken nennt.
- Die Zahlen ("5.635 Likes" usw.) sind Oberfläche des Reels, nicht Teil der Lehre.

### Was ich für meinen Schnitt daraus mitnehme
Ehrlich vorweg: Das sind Heuristiken von Marketing-Ersteller*innen (teils mit der Behauptung, sie hätten Daten), kein bewiesenes Gesetz. Karims Regeln gehen vor (Redner redet ab 0,0 s, Karim bestimmt den Anfang, erstes Bild nicht überrumpeln).
1. **Hook-Check für jeden Clip** (kommt in den Prüfbericht): Lies die ersten 1-2 Sätze allein. (a) Ist sofort klar, worum es geht (Kontext)? (b) Weckt es eine Frage oder Neugier, in welche Richtung? (c) Wann kommt die Antwort/der Payoff? (d) Gibt es eine Wendung (Snapback), und wo? Bei schwachem Ergebnis mache ich Karim einen Vorschlag; den Anfang entscheidet er.
2. **Kontext dreifach, aber ruhig:** gesagt (Redner), gezeigt und als Text in den ersten Bildern. Idee: eine kleine Serifen-Zeile ab Bild 0 (z. B. "Koran · al-Muddaththir 74" oder "Frage an die Leute der Hölle"), dezent, nichts Lautes. Noch nicht eingebaut, wird mit Karim abgestimmt.
3. **Die Frage sichtbar machen:** Wenn der Redner eine Frage stellt, ist diese Frage der Hook; sie bekommt das größte Wort im Bild (bei ayman-3: "why are you in Jahannam?"). Antwort/Payoff nicht verzögern; die erste Antwort sollte kommen, bevor Neugier zu Frust wird.
4. **Wendung betonen:** An der Stelle, wo der Redner die Richtung dreht (bei ayman-3: von "gang/circle/boys" zu "wir beten das an, mehr als Allah"), ein Bildmittel setzen, das die Wende fühlbar macht (harter Hell/Dunkel-Wechsel, Redner kurz groß, Wort allein). Nur eine Wende pro Clip betonen.
5. **Eine Idee pro Bild, selbst gezeichnet, gerne als Gleichnis** (wie der Angelhaken). Bei uns: Linien-Grafik/Typo, keine Personen und keine Fotos.
6. **Liste mit Fokus** (aktueller Punkt scharf, andere gedimmt) bleibt unser Mittel für Aufzählungen.
7. **Wort-für-Wort-Untertitel** an fester Stelle sind bei beiden Referenzen Standard; wir mischen weiter (Typo-Block, Wort-für-Wort, ruhige Zeile), beim Einstieg lieber Wort-für-Wort an fester Stelle, weil es ruhig und sofort lesbar ist.
8. **Kleine Fenster für Belege:** Wenn der Redner etwas Konkretes nennt (Vers, Hadith, Zahl), kann der Beleg als kleine Karte erscheinen (wie die Clips oben bei R6). Bei uns: Vers-Karte mit Arabisch und Angabe (macht ayman-3 schon, Karim findet das gut).
9. **Nicht übernehmen:** Fotos/Clips fremder Menschen als Füllbild (Gesichter, Urheberrecht), Profilkarte "Folge mir" am Ende (unser Loop bleibt nahtlos, kein Outro).
