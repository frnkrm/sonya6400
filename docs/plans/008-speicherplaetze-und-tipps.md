# Auftrag: Neuordnung der Speicherplätze, Einrichtungsprofile und Tipps-Seite für sonya6400

**Plan 008 · Entwurf.** Die Vorlage schlägt sechs Speicherplätze vor. Die Nummer 007 ist bereits durch den [Entwurf mit vier Profilen](007-vier-slot-profile-und-tipps.md) belegt. Die Verweise auf den vorliegenden Auftrag verwenden deshalb die Nummer 008.

## RAHMEN

- Repository: frnkrm/sonya6400 (öffentlich).
- Ausgangsstand: Commit 777d2f8ce4517a6be5734d122794e1d002186ea0.
- Lege vor der ersten Änderung einen Branch an, z. B. feature/speicherplaetze-tipps, und arbeite nur dort.
- Umfang: Website und Dokumentation. Nicht ändern: die USB-Anbindung aus Plan 003, Kamerafirmware, Zugriffsregeln.
- Nicht auf main pushen. Veröffentlichung nur als Pull Request. Merge erst nach ausdrücklicher Freigabe durch den Nutzer.
- Arbeite autonom und stelle keine Rückfragen zu dieser Aufgabe. Wenn eine Entscheidung offen ist, nimm die hier genannte Annahme, dokumentiere sie im Plan und arbeite weiter.
- Erfinde keine Messungen, Beispielfotos, Nutzungszahlen oder gespeicherten Werte.

Verbindliche Vorlagen im Repository:

- AGENTS.md vollständig, besonders die Abschnitte zu Schnittstellen, Veröffentlichung und Abschlussbericht
- docs/plans/005-slot-refactoring.md und docs/plans/006-aufnahmeprofile-und-belichtung.md
- docs/research/sony-a6400-kamera-objektive.md (Abnahmekriterien K-01 bis K-26, Korrekturtabelle)
- docs/research/sony-a6400-slotpruefung.md
- docs/DEVELOPMENT.md (Auswahl der Tests)

docs/CODEX-AUFTRAG.md betrifft Plan 003 und bleibt unverändert.

## ZIEL

Die Website soll unterwegs ohne Nachdenken und ohne Suche im Kameramenü nutzbar sein:

1. Motiv sehen, passenden Aufnahmeplatz wählen.
2. Gespeicherten Platz an der Kamera abrufen. Bei einem bestätigten, passenden Platz sind keine weiteren Einstellschritte nötig.
3. Ist eine Änderung nötig, höchstens zwei bis drei verständliche Optionen anzeigen. Jede Option braucht einen erkennbaren Vorteil für das Foto.
4. Nach dem ersten Bild findet man auf der Seite „Tipps & Tricks“ das passende Problem und den ersten Schritt.

## SCHRITT 1: INVENTUR (noch ohne Code-Änderung)

- Lies README.md, docs/STATUS.md, docs/ARCHITECTURE.md, index.html, app.js, slot-ui.js, guide-ui.js, photo-tools.js, transfer-profile.js, transfer-engine.js und transfer-ui.js.
- Erstelle eine Tabelle aller Bereiche mit heutigem Zweck, Befund und Entscheidung: behalten, korrigieren, zusammenlegen, verschieben oder entfernen. Berücksichtige: Slotansicht, freier Kompass, Objektivverwaltung, Tastenbelegung, Wissen, Lightroom-Hinweise, Fotowerkzeuge, geteilte Links, PNG-Karte, JSON-Transfer.
- Prüfe, wo dieselbe Empfehlung außerhalb der Slotansicht erscheint. Eine Korrektur muss überall gelten.
- Lege die Inventur in docs/plans/008-speicherplaetze-und-tipps.md ab.

## SCHRITT 2: SPEICHERPLÄTZE

Entscheidung: sechs Plätze statt sieben.

- Intern: 1 Straße & Alltag, 2 Porträt & Mode, 3 Drinnen oder Nacht.
- Karte: M1 Gruppe, M2 Neon & Stadt bei Nacht, M4 Sport & Bewegung.
- M3 Landschaft & Details wird kein eigener Slot. Die Landschaftsregeln liegen bereits im Kompass. Die Praxisprüfung nach Plan 006, Abschnitt 2, ist offen. Der Platz wird nicht gelöscht: Ein Link mit Slot-ID M3 öffnet den Kompass mit dem Motiv Landschaft. Eine bestätigte Basis für M3 bleibt im Speicher erhalten.

Annahme zur Zuordnung: Die drei internen Plätze sind die Alltagsfälle, weil sie bei einem Kartenwechsel erhalten bleiben. Die tatsächliche Nutzung ist unbekannt. Kennzeichne diese Annahme im Plan.

Begründung für sechs Plätze: Jeder Platz unterscheidet sich von den anderen bei Modus, Auto-ISO oder Fokus so, dass eine einzelne Änderung nicht genügt. Prüfe das für jeden Platz in einer Tabelle mit diesen Spalten: Aufnahmeziel, ähnlichster anderer Platz, geänderte Einstellungen, eingesparte Handgriffe.

## SCHRITT 3: EINRICHTUNGSPROFILE

Startwerte für das Tamron 17–70 mm bei 17 mm. Diese Werte stammen aus dem Code und sind in der Slotprüfung dokumentiert. Sie sind Startwerte, die am Probebild geprüft werden müssen.

| Platz | Modus, Blende | Zeit | Auto ISO | EV | Fokus, Bildfolge |
| --- | --- | --- | --- | --- | --- |
| 1 Straße & Alltag | A, f/4 | Schwelle 1/250 s | 100–1600 | −0,3 | AF-C, Tracking: Zone, Serienbild Mid |
| 2 Porträt & Mode | A, f/2,8 | Schwelle 1/125 s | 100–1600 | 0 | AF-C, Tracking: Flexible Spot M, Augenpriorität Mensch, Serienbild Lo |
| 3 Drinnen oder Nacht | M, f/2,8 | fest 1/60 s | 100–6400 | 0 | AF-C, Tracking: Flexible Spot M, Augenpriorität Mensch, Serienbild Lo |
| M1 Gruppe | A, f/5,6 | Schwelle 1/125 s | 100–1600 | 0 | AF-C, Zone, Serienbild Mid |
| M2 Neon & Stadt bei Nacht | M, f/2,8 | fest 1/125 s | 100–3200 | −0,7 | AF-C, Flexible Spot M, Serienbild Mid |
| M4 Sport & Bewegung | M, f/2,8 | fest 1/1000 s | 100–6400 | 0 | AF-C, Tracking: Zone, Serienbild Mid |

Optionen je Platz (höchstens zwei):

- 1: Person geht oder steht still; Hintergrund mehr zeigen oder weich zeichnen
- 2: Person geht oder steht still; Bildziel Gesicht freistellen oder ganzes Outfit
- 3: Person geht oder steht still; Licht Raumlicht oder Nacht
- M1: Licht hell oder wenig Licht
- M2: Bewegung langsam oder schnell
- M4: Licht hell oder wenig Licht

Für jeden Platz gilt:

- Basis: Einmal einrichten. Dokumentiert abrufbar sind Modus, Blende, feste Zeit, ISO-Grenzen, ISO AUTO Min. VS, Belichtungskorrektur, Fokusfeld, Bildfolge, Weißabgleich und Dateiformat. Weitere Posten kennzeichnen, wenn sie nur am Gerät zu prüfen sind.
- Normalfall: Nach dem Abruf wird ohne Änderung fotografiert. Das erste Bild zeigt, ob das Profil passt.
- Grenzfall: Wann wird es zu hell, zu dunkel, zu langsam, zu verrauscht oder zu knapp bei der Schärfentiefe? Nenne die erste sinnvolle Reaktion und den Nachteil, den sie bringt.
- Objektivabhängigkeit: Prüfe mindestens den Wechsel von der Festbrennweite Sony E 50 mm f/1,8 zum Sigma 18–50 mm f/2,8 sowie am Sony 18–135 mm den Wechsel von 18 mm auf 135 mm.
- Verwechslungen vermeiden:
  - Feste Zeit, Auto-ISO-Schwelle und Auto-ISO-Obergrenze sind unterschiedliche Dinge. Eine Schwelle ist eine Umschaltgrenze. Am ISO-Limit kann die tatsächliche Zeit länger werden.
  - Schreibe „1/125 s oder kürzer“, nicht „≥ 1/125 s“.
  - Fokusfeld und Belichtungsmessung sind getrennte Einstellungen.
  - Belichtungskorrektur wirkt je nach Modus anders. In M mit fester ISO wird korrigiert über Zeit, Blende oder ISO.
  - Zebra ist eine Helligkeitshilfe. Es beweist kein RAW-Clipping.
- Die Mindestzeit im Code richtet sich nach der Bewegungsklasse und nach zwei mal der Brennweite, aufgerundet auf volle Stufen. Die Brennweitenregel greift erst ab etwa 63 mm bei 1/125 s. Kennzeichne das als Erfahrungswert.
- Eine bewusste Einmal-Korrektur für ein einzelnes Foto ersetzt die bestätigte Grundbelegung nicht. Sie wird als Abweichung angezeigt.

## SCHRITT 4: OFFENE PUNKTE (nicht als belegt darstellen)

Kennzeichne jede Aussage als Herstellerangabe, Startwert, dokumentierter Projekttest oder offene Annahme. Offen sind:

- Anzahl der Plätze: laut Projektdokumentation drei interne und vier Kartenplätze (Quelle: Sony-Modellhilfe TP0002242297). Im deutschen Handbuch prüfen.
- Menübegriff: „ISO AUTO Min. VS“ in der Oberfläche, „Min. SS“ in der Quellenangabe von camera.js. Im deutschen Handbuch prüfen und vereinheitlichen.
- Bildfolge am Stativ: Annahme ist der Selbstauslöser 2 s, weil camera.js das am Stativ so vorgibt. Entscheidung dokumentieren.
- Sternenhimmel: `128 / mm` in camera.js hat keine Herleitung im Code. Belegen oder als Startwert kennzeichnen.
- Schnee und Nebel: „+0,3 EV testen“ ist ein Test-Startwert, keine Regel.
- Gerätetest H-07 (Abruf der Speicherplätze) ist offen. Nicht als bestanden ausgeben.
- Verhalten der Kartenplätze nach Kartenwechsel oder Formatierung. Laut Slotprüfung verliert eine Formatierung M1 bis M4.
- Live-Seite und externe Quellen sind nicht geprüft, sofern du sie im Lauf nicht tatsächlich öffnest.

## SCHRITT 5: SEITE „TIPPS & TRICKS“

- Eigene Seite, direkt erreichbar über #tipps, offline nutzbar, auf dem Handy gut lesbar.
- Bestehende Texte aus „Hilfe beim Fotografieren“ und „Wissen“ werden laut Inventur verschoben, zusammengeführt oder entfernt.
- Jede Hilfekarte hat vier Teile:
  1. Was sehe ich im Foto?
  2. Woran unterscheide ich die Ursachen?
  3. Was ändere ich zuerst, und wo am Gerät?
  4. Woran erkenne ich, dass es geholfen hat?
- Alternativen und technische Hintergründe stehen nur unter „Mehr erfahren“.
- Keine pauschalen EV-, ISO- oder Schärfungswerte, die im Gegenfall die falsche Reaktion auslösen.

Startkarten (deutsche Kurztexte, im Entwurf zu prüfen):

1. Das Bild ist zu hell oder zu dunkel
   - Prüfe die Lichter. Ohne Details in Wolken oder Himmel: nach unten korrigieren (−0,3 EV testen).
   - Schnee oder Nebel wirkt grau, die Details sind erhalten: nach oben korrigieren (+0,3 EV testen).
   - Erkennen: Die hellste Stelle zeigt wieder Details.

2. Die Person ist verwischt
   - Nur die Person unscharf, Hintergrund scharf: Bewegung. Zeit verkürzen, z. B. A mit Auto-ISO-Schwelle 1/500 s. Der Stabilisator hilft hier nicht.
   - Das ganze Bild unscharf: Verwacklung. Stabilisator einschalten, am Stativ ausschalten, Zeit verkürzen.
   - Erkennen: Die Kanten der Person sind scharf.

3. Der Hintergrund ist scharf, das Gesicht nicht
   - Fokusfeld auf das Auge legen (Tracking mit Flexible Spot M, Augenpriorität).
   - Bei geringer Schärfentiefe die Blende um eine Stufe schließen.
   - Erkennen: Das Auge ist scharf.

4. Streifen unter LED-Licht
   - Lautlose Aufnahme ausschalten.
   - Erkennen: keine horizontalen Bänder.

5. Gesicht zu dunkel bei Gegenlicht
   - Messung oder Fokus auf das Gesicht legen. Erst danach korrigieren, falls es noch zu dunkel ist.
   - Erkennen: Das Gesicht ist sichtbar, ohne dass der Himmel ausbrennt.

6. Heller Himmel verliert Details
   - Belichtungskorrektur verringern (−0,3 EV testen). Schatten suchen.
   - Erkennen: Wolken zeigen Zeichnung.

7. Bildrauschen
   - Obergrenze der Auto ISO prüfen. Mehr Licht verwenden.
   - Blende nur öffnen, wenn die Schärfe reicht.
   - Erkennen: ruhigere Flächen.

8. Gruppe: hintere Reihe unscharf
   - Gruppe in eine Ebene stellen. Blende schließen und vergleichen.
   - Erkennen: Gesichter in der hinteren Reihe sind scharf.

9. Neonlicht verliert seine Farbe
   - Belichtung verringern (Startwert −0,7 EV bei M2). Probebild machen.
   - Erkennen: Schriftzüge behalten ihre Farbe.

10. Farbstich
    - Weißabgleich prüfen, besonders bei Mischlicht.
    - Erkennen: Hauttöne wirken neutral.

## SCHRITT 6: UMSETZUNG IN ARBEITSPAKETEN

- A. Daten: slot-guide.js auf sechs Plätze umstellen. M3 als Kompass-Profil Landschaft führen. Slot-IDs in Links und gespeicherten Bestätigungen migrieren. Bestätigungen ungültig machen, wenn sich die Werte ändern (savedSetup prüft das bereits).
- B. Kompass: keine doppelten Landschaftsregeln. Die Regeln aus camera.js bleiben die gemeinsame Basis.
- C. Slotansicht: Statusanzeige „einmal einrichten“, „nach dem Abruf bereit“, „diesen Wert ändern“, „am Display prüfen“. plan() ist vorhanden. Wiederverwenden und erweitern, nicht neu bauen.
- D. Tipps-Seite nach Plan 008 mit den Karten aus Schritt 5.
- E. Abgleich mit PNG-Karte, Teilungslink und JSON-Transfer. Alle Felder müssen dem gemeinsamen Format entsprechen.
- F. Dokumentation: STATUS, ROADMAP, CHANGELOG, Status von Plan 005 und Plan 006.
- G. Service Worker: neue Dateien in SHELL aufnehmen. Cache-Version und app-release gemeinsam erhöhen, wenn gecachte Dateien sich ändern.

## SCHRITT 7: ZUSÄTZLICHE REGELN (neben AGENTS.md)

- Keine Abnahme ohne Nachweis.
- Gespeicherte Werte und Linkparameter als ungeprüfte Eingaben behandeln und gegen feste Wertemengen prüfen.
- Keine ungeprüften Werte in innerHTML.
- Keine neuen Abhängigkeiten.
- Deutsch, kurze Abschnitte, Bezeichnungen wie auf dem Kameradisplay.
- Keine Standortfreigabe für die manuelle Nutzung verlangen.

## SCHRITT 8: ABNAHME (überprüfbar)

1. `node --test tests/slot-guide.test.js tests/camera.test.js` und die übrigen Node-Tests aus docs/DEVELOPMENT.md laufen durch. Baseline vor der Änderung: 19 Tests bestanden.
2. Ein bestätigter, passender Platz liefert null Schritte und null Prüfpunkte.
3. Jeder Platz bietet höchstens zwei Optionen.
4. Keine Empfehlung widerspricht sich zwischen Slotansicht, Kompass, Tipps, Teilungslink, PNG und JSON-Transfer.
5. Alte Slot-Links und bestätigte Basen funktionieren oder werden migriert. Ungültige Werte werden abgelehnt.
6. Alle sechs Plätze ergeben gültige v1-Profile an beiden Objektivenden. Der bestehende Test dafür wird auf die neuen Plätze erweitert.
7. Die Tipps-Seite ist über #tipps erreichbar und jede Karte hat die vier Teile.
8. Browser-Prüfungen (Tastatur, sichtbarer Fokus, große Schrift, Handyansicht, Offline-Nutzung) nur ausgeben, wenn sie tatsächlich laufen. Sonst als offen markieren.
9. Nicht ausgeführte Tests und Geräteprüfungen werden nicht als bestanden dargestellt.

## SCHRITT 9: GIT UND BERICHT

- Branch feature/speicherplaetze-tipps. Commits zusammenhängend, kein Force-Push, kein Push auf main.
- Pull Request mit Verweis auf docs/plans/008-speicherplaetze-und-tipps.md.
- Abschlussbericht in Stichpunkten:
  - Umgesetzt und wie zu starten
  - Ausgeführte Tests mit Ergebnis
  - Commit und Branch
  - Offene Geräte- und Quellenprüfungen, mit konkreten Testschritten
