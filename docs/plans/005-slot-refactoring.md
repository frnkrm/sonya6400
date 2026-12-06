# Plan 005 · Refactoring des Sony-α6400-Spickzettels

**Arbeitsstand vom 30. November 2026.** Ausgangspunkt ist v14, Commit `25a5594e375894191ae4f7c69388ac293b643008`. Der erste Abschnitt beschreibt die neue Webfassung v15. Die offenen Kästchen im zweiten Abschnitt bilden den Arbeitsplan für das weitere Projekt. [Roadmap](../ROADMAP.md)

**Fortführung in v16.** Die Siebenerbelegung unten dokumentiert v15. Der Einstieg folgt inzwischen den drei internen Plätzen aus Plan 009. Das Archiv erhält die frühere Bedeutung von Nummern, Links und Bestätigungen. Ein [ES-Modul](../../camera-rules.mjs) stellt spätere Clients auf dieselbe Regelbasis. H-07 und die weiteren technischen Folgearbeiten bleiben in ihrem ursprünglichen Umfang nachvollziehbar. [Belegung und aktuelle Abnahme](../research/sony-a6400-v16-pruefmatrix.md)

## 1. Was sich für den Fotografen ändert

In v14 führten drei Wege zu teilweise unterschiedlichen Antworten für dasselbe Motiv. Der Kompass bot sechs Schnellstarts und frei kombinierbare Eingaben, „Schnell“ verwaltete eine separate Tabelle aus neun Aufnahmearten und zwei Lichtstufen, und die fünf Slotkarten zeigten teils dynamisch berechnete Werte als Grundbelegung. Ihre 20 lokalen Haken enthielten keine konkreten Kameraeinstellungen. [Bisheriger Schnellfoto-Plan](004-schnellfoto-tab.md)

Im Alltag beginnt die Auswahl beim Motiv und der Nummer, die sich an der Kamera abrufen lässt. Die ersten fünf Vorschläge behalten ihre Nummer. M3 und M4 ergänzen zwei deutlich verschiedene Aufgaben. Für mehrere Genres mit derselben Aufnahmetechnik genügt ein Speicherplatz.

| Kamera | Situation | Wofür die Belegung gedacht ist |
| --- | --- | --- |
| 1 · intern | Straße und Alltag | Unterwegs, Menschen im Gehen, wechselnde Motive |
| 2 · intern | Porträt und Mode | Auge scharf, Hintergrund oder Kleidung je nach Bildziel |
| 3 · intern | Innenraum | Menschen bei wenig vorhandenem Licht |
| M1 · Karte | Gruppe | Mehrere Gesichter in der Schärfeebene |
| M2 · Karte | Neon und Stadt bei Nacht | Leuchtende Schilder und nächtliche Straßenszenen |
| M3 · Karte | Landschaft, Architektur und Produkt | Ruhendes Motiv, für das Details und Schärfentiefe zählen |
| M4 · Karte | Sport und Action | Schnelle Bewegung mit einer kurzen festen Zeit einfrieren |

**Bedienfolge.** In der Website das Motiv wählen. An der α6400 das Wahlrad auf MR drehen, mit Links/Rechts den Speicher wählen und mit der Mitteltaste bestätigen. Bei M1–M4 gehört die Karte mit der gespeicherten Belegung dazu. Erst bei Bedarf die wenigen situationsabhängigen Optionen ändern. Die ausführlichen Einstellungen, Foto-Werkzeuge, Kameraübertragung und Nachschlagethemen bleiben über die Oberfläche erreichbar. [Sony zum Speicherabruf](https://helpguide.sony.net/ilc/1810/v1/de/contents/TP0002242432.html)

**Welche Handgriffe erscheinen?**

| Kenntnisstand | Ausgabe |
| --- | --- |
| Nur ein Vorschlag oder Haken aus einer alten App-Version vorhanden | Einmalig mit der Kamera abgleichen. Wer den Speicher bereits passend eingerichtet hat, kann den Vergleich bestätigen. |
| Für diesen Slot ist die abgerufene Ausgangsbelegung bestätigt und das Aufnahmeziel stimmt überein | Bereitschaftsmeldung. Keine erneute Anleitung zum Einstellen derselben Werte. |
| Ein bestätigter Wert und der Zielwert unterscheiden sich | Nur die betroffenen Felder mit dem neuen Wert anzeigen. Gleiche Werte und fotografische Tipps zählen nicht als Änderungen. |
| Der Zielwert ist bekannt, das aktuelle Ergebnis am Gerät hängt von der Optik ab | Den einzelnen Wert als „am Display prüfen“ kennzeichnen. Beim Wechsel auf ein lichtschwächeres Zoom kann die Kamera die Blende bereits selbst begrenzt haben. |
| Objektiv, Karte oder gespeicherte Kamerabelegung hat gewechselt | Neue Objektivgrenzen anwenden, passenden Kartenabruf sicherstellen und nach Änderungen den Vergleich erneuern. Ein im Browser gemerkter Stand beschreibt den letzten bestätigten Abgleich. |

Die Einrichtung und der spätere Abruf sind zwei verschiedene Vorgänge. Das Antippen eines Motivs in der Website beschreibt das gewünschte Foto. Auch eine erfolgreiche USB-Übertragung einzelner Felder belegt noch keine gespeicherte MR-Belegung. Schon v12 hat die drei Werte eines M-Profils am Gerät erfolgreich übertragen. Der separate Abrufversuch H-07 ist offen. [Hardwareprotokoll](003-kameraverbindung-und-presettransfer.md#hardwareprotokoll) · [Prüfung der Sony- und Objektivdaten](../research/sony-a6400-slotpruefung.md)

## 2. Arbeitspakete für das gesamte Projekt

| Reihenfolge | Aufgabe und betroffene Bestandteile | Fertig, wenn … |
| --- | --- | --- |
| 1 · Bedienablauf und Bestand | Schnellstarts, „Schnell“, Slots und Kompass anhand der bisherigen neun Aufnahmearten abgleichen. Slot wählen, Basis bestätigen, Abweichungen zeigen. Speicher, Fachwissen und Rechner erst bei Bedarf öffnen. | Alle bisherigen Aufnahmeziele haben einen auffindbaren Einstieg. Bei passender Basis erscheinen null Einstellschritte. |
| 2 · Fachmodell | Objektivdaten bündeln. Aufnahmeabsicht, herstellerseitige Grenzen, fotografische Startwerte und bestätigte Slotbasis getrennt halten. Für die Empfehlung dieselben Werte an Anzeige, Beispielkarte und Übertragungsprofil liefern. | Ein Test ohne Browser kann für jedes Objektiv und einen gewählten Slot die Werte bestimmen. ISO-Automatik, Grenzen, feste Zeit und Umschaltschwelle bleiben unterscheidbar. |
| 3 · Bestand und fachliche Abnahme | Nachvollziehbar prüfen, welche Felder ein MR-Abruf wiederherstellt. Herstellerwerte, praktische Startwerte und echte Gerätetests getrennt dokumentieren. | Für jeden empfohlenen Speicher und jede als gespeichert behandelte Einstellung liegen Quelle oder protokollierter Abruf vor. |
| 4 · Technische Grenzen der Web-App | Den Einstieg aus HTML, CSS und JavaScript aufteilen. Slotvergleich und Fotorechner ohne Browser-APIs verwendbar machen. Danach Navigation, Speicher, Teilen, Standort und Wetter aus der verbleibenden App-Steuerung lösen. | Fachtests laufen ohne DOM, Speicher oder Netzwerk. Browseradapter lassen sich mit einem blockierten Speicher, Offline-Gerät oder abgebrochenem Teilen gezielt prüfen. |
| 5 · Spezialfunktionen und Übertragung | Kompass, Werkzeuge und Wissen nach Nutzung prüfen. In der USB-Oberfläche Import, Vorschau, Schreiben und Rücklesung trennen. Die lokalen Adapter für Windows-WPD und gphoto2 über dieselben Ergebnisfälle prüfen. | Der gewählte Slot exportiert dieselben Belichtungswerte wie die Anzeige. Eine fehlende Fähigkeit oder Rücklesung erzeugt einen nachvollziehbaren Teilstatus. |
| 6 · Kompatibilität und Auslieferung | Links, lokale Daten, PWA-Installation, Cache, lokale USB-Auslieferung, Hostingdateien und Hilfetexte auf jeder Etappe zusammen prüfen. | Alter Link, bestehender Client, Mobilansicht, Offline-Start und lokaler USB-Start funktionieren auf demselben Release. |
| 7 · Option auf eine native App | Stabile IDs, Maßeinheiten, Versionskennungen und Ein-/Ausgabeformate der Fachmodule festschreiben. Referenzbeispiele für eine mögliche zweite Oberfläche pflegen. | Ein späterer Client kann Szenario, Profil, Vergleich und Fotorechnung anhand derselben Testdaten nachbilden. Die Entscheidung für Betriebssystem, UI-Technik und Veröffentlichung kann bis zu einem eigenen Auftrag warten. |

### In v15 bearbeitet

- [x] Die beiden Auswahlwege für schnelle Aufnahmen in der Slotansicht zusammenführen. Alte Schnellfoto-Navigation zur Slotwahl führen.
- [x] Die fünf Projektvorlagen erhalten, zwei zusätzliche Kartenspeicher vorschlagen und die Herkunft der Vergleichswerte kenntlich machen.
- [x] Objektivkatalog, Fotorechnung, Slotregeln und Browserdarstellung in eigenständige Dateien aufteilen.
- [x] PWA-Version und lokale Dateiauslieferung gemeinsam anpassen. Dokumentation und Abnahme mit der aktuellen v14-Ausgangsfassung vergleichen.
- [x] Geräteangaben und Startwerte anhand der verlinkten Modellunterlagen überprüfen. Die fachlichen Grenzen stehen in der [Slotprüfung](../research/sony-a6400-slotpruefung.md) und der [Fachreferenz](../research/sony-a6400-kamera-objektive.md).

### Danach in dieser Reihenfolge

Der praktische Abgleich der sieben Grundprofile beginnt mit dem gemeldeten Landschaftsfall. Die Bildvergleiche und die Entscheidung über neue Startwerte stehen in [Plan 006](006-aufnahmeprofile-und-belichtung.md).

1. [ ] **Abruf am Gerät protokollieren.** Je einen internen und einen Kartenplatz zuerst mit dem real verwendeten Objektiv abrufen. Modus, Blende, ISO samt Grenzen, Zeit oder Min. VS, Fokusmodus, Fokusfeld, Bildfolge und weitere verwendete Felder mit der Anzeige vergleichen. Für die übrigen Plätze wiederholen. Karte und Objektiv im Protokoll vermerken. Die vorhandene Belegung zuerst ablesen und erhalten. Ergebnis je Feld in der Slotprüfung und unter H-07 nachtragen.
2. [ ] **Mit Einsteigern und auf dem Handy prüfen.** Die Aufgaben „ruhiges Porträt aufnehmen“, „schnelle Bewegung einfrieren“ und „anderen Kartenplatz abrufen“ ohne Einweisung ausprobieren. Beobachten, ob Motiv, MR-Nummer und erforderliche Änderung gefunden werden. Auf iOS/Safari und Android/Chrome bei großer Schrift sowie mit VoiceOver bzw. TalkBack testen. Texte nur bei beobachteter Unklarheit erweitern.
3. [ ] **Browserzustand und Teilen aus der App-Steuerung lösen.** Zuerst eine Referenz für alte und neue Fragmentlinks, gespeicherte Werte, gesperrten Speicher und fremde Eingaben festhalten. Dann Speicherzugriff, Standort/Wetter und Link-/PNG-Ausgabe jeweils hinter kleine eigenständige Funktionen ziehen. Nach jedem Schritt dieselben Fälle ausführen. Link-Priorität, bewusst gewähltes Licht und Rückkehrfokus erhalten.
4. [ ] **Den individuellen Kompass fachlich weiter vereinheitlichen.** Verbleibende Anzeigetexte in den Rechenregeln von den numerischen Einstellungen lösen. Alte Motivregeln und Landschaftssonderfälle gegen dieselben Objektiv- und Zeitgrenzen laufen lassen. Erst danach nicht mehr benötigte Altregeln entfernen. Abnahme an bewegten Personen, wenig Licht, Tele, Stativ, Sternen und weichem Wasser sowie mit dem bestehenden Kombinationstest.
5. [ ] **Kameraverbindung in kleineren Teilen wartbar machen.** Zuerst Import und Geräteerkennung von der Vorschauansicht trennen, dann Fortschritt und Rücklesung aus der UI-Steuerung lösen. Sitzung, Vorschauticket, Mehrfachklick, Abbruch, Adapterwechsel und Teilfehler mit den bestehenden Tests durchgehen. Die Windows-Einzeltests und den bestehenden lokalen Startbefehl als Diagnoseweg erhalten.
6. [ ] **Web-Abnahme und Veröffentlichung.** Nach einer freigegebenen Veröffentlichung den tatsächlich ausgelieferten Stand, Header und aktiven Service Worker auf der Domain prüfen. Die installierte v14-App aktualisieren lassen, offline einen Slot wählen und den Moduswechsel an einer physischen α6400 gegenprüfen. Bei einem Fehler den vorigen Git-Stand als konsistentes Paket mit eigener neuer Cache-Kennung ausliefern.
7. [ ] **Bei einem späteren App-Auftrag** anhand der Fachtests entscheiden, welche Module die gewählte Laufzeit direkt verwenden kann. Für Speicher, Betriebssystem-Teilen, Dateiimport und Geräteschnittstellen dann nur die benötigten plattformspezifischen Adapter entwerfen. USB-Fähigkeiten pro Zielplattform gesondert nachweisen.

## Beobachtete Bedienung

Bei 390 × 800 CSS-Pixeln waren im Chromium-Test alle sieben Motive ohne Scrollen zu sehen. Nach der Wahl lag der Status bei rund 232 Pixeln vom oberen Bildschirmrand. Im freien v14-Kompass begann das erste Ergebnis bei rund 1.447 Pixeln. Bei 320 CSS-Pixeln und doppelter Grundschrift blieben die geprüften Ansichten innerhalb der Bildschirmbreite.

Mit M3 und Tamron bei 17 mm zeigte der bestätigte Grundzustand null Änderungen. „Nah bis fern“ ergab genau einen Handgriff von f/8 auf f/11. Beim Wechsel von einer lichtstarken Festbrennweite zu einem lichtschwächeren Zoom konnte die App die mögliche automatische Blendenbegrenzung als Displayprüfung ausweisen. Bei M4 mit wenig Licht enthielten die Anzeige, der geöffnete Einstellungslink und der JSON-Export dieselbe feste Zeit von 1/500 s. Der separate Offline-Test über den lokalen Node-Dienst exportierte die helle Variante mit 1/1000 s.

## Kompatibilität und Abnahme

Für eine Rückkehr zu v14 bleiben deren Quellstand und Datenformate nachvollziehbar. Historische `#s=`-Links, Bag, freie Auswahl und bestehende Haken sind eigene Migrationsfälle. Ein bestätigter Slotstand ist lokal im jeweiligen Browser gespeichert. Beim Teilen eines Aufnahmeziels darf der Empfänger keine lokale Kamerabestätigung des Absenders erben. Der JSON-Transfer bleibt bei `version: 1` für die ILCE-6400. [Architektur](../ARCHITECTURE.md) · [Testanleitung](../DEVELOPMENT.md)

Die Softwareprüfung, die Ergebnisse der Herstellerrecherche sowie die offenen praktischen Versuche sind im [Projektstand](../STATUS.md) zusammengeführt. Der nächste Nachweis mit der größten Auswirkung auf die Bedienung ist der echte MR-Abruf aus Schritt 1.
