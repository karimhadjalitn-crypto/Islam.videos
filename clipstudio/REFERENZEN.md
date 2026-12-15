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
