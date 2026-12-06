# Sony α6400 Spickzettel

Ein deutschsprachiger Spickzettel fürs Fotografieren mit der Sony α6400. Wähle dein Motiv und rufe die angezeigte Nummer am Moduswahlrad unter **MR** ab.

**[Website](https://sonyalpha6400.frnkrm.com/)** · **[Lokaler Entwicklungsstand](docs/STATUS.md)** · **[Refactoringplan und offene Aufgaben](docs/plans/005-slot-refactoring.md)**

## Fotografieren mit drei Speicherplätzen

| Was möchtest du aufnehmen? | Am Wahlrad MR abrufen |
| --- | --- |
| Menschen, Gruppen, Mode, eine Person im Raumlicht oder auf der Straße | **1 · Menschen & Alltag** |
| Laufende Personen, Sport oder andere schnelle Bewegung | **2 · Schnelle Bewegung** |
| Landschaft, Architektur, ein Produkt oder eine ruhende Leuchtreklame | **3 · Ruhende Motive** |

Wähle die Nummer an der Kamera und drücke die Mitte des Einstellrads. Gleiche die Basis beim ersten Abruf mit der Anzeige am Gerät ab. Beim nächsten passenden Abruf kannst du sofort fotografieren. Eine Bildvariante zeigt die geänderten Werte. Bei einem Objektivwechsel oder einem unbekannten Wert nennt die Website die konkrete Displayprüfung. Die Bestätigung gilt lokal für die geprüfte Belegung.

Von **Fotografieren** gelangst du mit einem Klick zu **Tipps & Tricks**, **Kompass** oder **Einrichtung**. Alle vier Bereiche haben eine eigene Adresse. Mit der Tastatur wechselst du zwischen den Reitern über die Pfeiltasten.

**Tipps & Tricks** hilft nach der Aufnahme. Wähle das sichtbare Problem und prüfe das nächste Vergleichsbild. Der freie Kompass enthält weitere Kameraeinstellungen, neun Objektivprofile und Fotorechner. Unter **Archiv und Kartenplätze** bleiben die sieben Vorlagen aus v15 erreichbar. Die Kartenplätze M1–M4 stehen für deine eigene Belegung zur Verfügung. [Zuordnung aller Motive und Quellen](docs/research/sony-a6400-v16-pruefmatrix.md)

Über **Objektive verwalten** wählst du die Objektive für deinen Kompass aus. Klicke auf **Objektivauswahl speichern**, um die Auswahl zu übernehmen. Unter **Einstellung teilen** kannst du den Link kopieren oder die **PNG-Karte speichern**. Unterstützt dein Gerät die Systemfreigabe, kannst du die Einstellung auch an eine andere App übergeben.

## Die α6400 unter Windows per USB testen

Lade unter Windows 11 x64 das aktuelle Projekt-ZIP herunter, entpacke es in einen neuen Ordner und starte **Start-Kamera.cmd**. Schließe Sony Imaging Edge Remote und lass Windows die Kamera verwalten. Öffne in der lokalen App **Kameraverbindung & Profil → USB am Computer**. Wähle unter **USB-Zugriff** das **Windows-Profil**. Mit **Windows-Istwerte lesen** vergleichst du ISO, Blende und Zeit mit dem geladenen Profil. **Einstellungen übertragen** startet die Übertragung und zeigt das Ergebnis je Feld. Die Einzeltests erreichst du unter **USB-Zugriff → Windows-Einzeltests**. [Windows-Anleitung mit ZIP-Download](docs/WINDOWS-USB.md)

Beim Gerätetest mit v10 bestätigten die automatische Rücklesung und die α6400 übereinstimmend **ISO 500** nach dem Schritt von ISO 400. Mit v11 stimmten Kompass und Kameradisplay auch bei den beiden weiteren Einzeltests überein. Die Blende wechselte von f/8 auf **f/9**, die Belichtungszeit von 1/125 s auf **1/160 s**. [Zuerst die Blende testen](docs/WINDOWS-USB.md#zuerst-die-blende-testen) · [Belichtungszeit separat testen](docs/WINDOWS-USB.md#belichtungszeit-separat-testen)

## Eine Empfehlung an die Kamera übertragen

Wähle nach der Slotwahl **Einstellung in den Kompass übernehmen**. Du kannst dein Motiv auch direkt im Kompass zusammenstellen. Die optionale Verbindung zeigt, welche Werte für ISO, Blende und Belichtungszeit im gewählten Modus übertragen werden können. Die Rückmeldung nennt den pro Feld zurückgelesenen Wert. Fokus, Stabilisierung und weitere manuelle Schritte bleiben im Kompass sichtbar.

Öffne im Kompass **Kameraverbindung & Profil** und wähle **Empfehlung als JSON speichern**. Öffne die lokale Anwendung auf dem Rechner am USB-Kabel, wähle **Profil aus Datei laden** und verbinde deine α6400 im USB-Modus **PC-Fernbedienung**. Stelle die Verbindung in der Oberfläche auf **USB am Computer** und lies die Istwerte ein. Prüfe die Vorschau und klicke auf **Einstellungen übertragen**. Zum Ausprobieren ohne Kamera gibt es eine gekennzeichnete Simulation. Beim Test des Windows-Profils unter v12 bestätigten Kompass und Kameradisplay nach der Übertragung im Modus M alle drei Zielwerte: ISO Auto, f/3,5 und 1/125 s. [Lokale Einrichtung](docs/DEVELOPMENT.md#lokale-usb-anwendung) · [Hardwareprotokoll](docs/plans/003-kameraverbindung-und-presettransfer.md#hardwareprotokoll)

## Eine Landschaftsaufnahme vorbereiten

Wähle **3 · Ruhende Motive** für eine Landschaft. Für einen Wasserfall, Wind oder einen Sternenhimmel öffne die freien Einstellungen im Kompass und wähle dein Objektiv und die aktuelle Brennweite. Für bewegte Blätter kannst du Wind angeben. Bei einem Wasserfall entscheidest du, ob das Wasser weich oder eingefroren erscheinen soll. Der Kompass zeigt die dazugehörigen Startwerte und führt dich durch die Kontrolle am Probebild.

Zu den aufklappbaren Hilfen gehören ND-Filter, Intervallaufnahmen, Langzeitbelichtung und Schärfentiefe. Bei einem misslungenen Foto hilft die Fehlerdiagnose, den nächsten Versuch zu planen. Modellgrenzen und Herstellerquellen stehen in der [Fachreferenz](docs/research/sony-a6400-kamera-objektive.md).

## Technischer Stand

- Statische Website mit **HTML, CSS und JavaScript**, aus Netlify nach GitHub exportiert.
- Die Slotwahl startet in [index.html](index.html). Die zuständigen Regel- und Oberflächenmodule beschreibt die [Architektur](docs/ARCHITECTURE.md).
- Der Browser lädt die Projektdateien direkt. Python 3 genügt für den lokalen Webserver.
- Der Browsertab merkt sich deine ausprobierte Aufnahme und Lichtwahl für Neuladen und Zurück. Deine Objektivliste, die am Gerät geprüfte Optik und bestätigte Platzwerte bleiben lokal gespeichert. Für die Lichtschätzung werden nach deiner Standortfreigabe gerundete Koordinaten an Open-Meteo gesendet.
- Bekannte technische Befunde und noch nicht geprüfte fachliche Aussagen stehen in [STATUS](docs/STATUS.md).

## Lokal starten

Mit Git und Python 3 im Terminal:

```bash
git clone https://github.com/frnkrm/sonya6400.git
cd sonya6400
python3 -m http.server 8080 --bind 127.0.0.1
```

Unter Windows mit Python-Launcher lautet der letzte Befehl `py -m http.server 8080 --bind 127.0.0.1`.

Dann **[http://localhost:8080/](http://localhost:8080/)** öffnen. Datei bearbeiten, Browser neu laden; `Strg+C` beendet den Server. Für Offline- und Browserfunktionen über `localhost` arbeiten.

## Dokumentation und nächste Schritte

| Datei | Wofür? |
| --- | --- |
| [Verbindliche UI-Regeln](docs/UI-REGELN.md) | Checkliste für Änderungen an Bedienung, Texten, Tipps und PNG-Karte. Der Anhang dokumentiert den Ausgangsstand v16. |
| [Plan 009 · Drei interne Speicher](docs/plans/009-drei-speicherplaetze-und-tipps.md) | Umgesetzter Auftrag für v16, Einrichtungswerte und Abnahmekriterien |
| [Quellen- und Testmatrix v16](docs/research/sony-a6400-v16-pruefmatrix.md) | Motivzuordnung, Gerätebelege und praktische Prüfschritte |
| [Plan 005 · Slot-Refactoring](docs/plans/005-slot-refactoring.md) | Slotbelegung, Ergebnisse und priorisierte Folgearbeiten für Web, Hardware und spätere Clients |
| [Slotprüfung](docs/research/sony-a6400-slotpruefung.md) | Historische sieben Vorschläge aus v15 und Datenblätter aller neun Objektive |
| [STATUS](docs/STATUS.md) | Bestandsaufnahme, konkrete Befunde und Grenzen der bisherigen Prüfung |
| [ROADMAP](docs/ROADMAP.md) | Arbeitsstand, Prüfgrenzen und Ideen für spätere Vorhaben |
| [Erster Plan: Stabilisierung](docs/plans/001-stabilisierung.md) | Konkretes erstes Arbeitspaket mit Abnahmekriterien |
| [Plan 002: Landschaft und Kamerafunktionen](docs/plans/002-landschaft-und-kamerafunktionen.md) | Anforderungen und Abnahmekriterien für die 26 Punkte K-01 bis K-26 |
| [Plan 003: Kameraverbindung und Presetübertragung](docs/plans/003-kameraverbindung-und-presettransfer.md) | C-01 bis C-08: Übertragungsprofil, USB-Adapter, Rücklesung, Oberfläche und Abnahme |
| [Plan 004: Schnellfoto-Tab](docs/plans/004-schnellfoto-tab.md) | Umgesetzte direkte Kameraempfehlungen und Abnahme Q-01 bis Q-08 |
| [Kamera- und Objektivrecherche](docs/research/sony-a6400-kamera-objektive.md) | Herstellerdaten, Aufnahmebeispiele, Grenzen und Quellen |
| [Verbindung und Presettransfer](docs/research/sony-a6400-verbindung-und-presettransfer.md) | Belegte Sony-/Community-Wege und offene Hardwareprüfungen H-01 bis H-10 |
| [Ursprünglicher Implementierungsauftrag](docs/CODEX-AUFTRAG.md) | Ausgangsauftrag der USB-Erweiterung |
| [Planvorlage](docs/plans/TEMPLATE.md) | Neue Ideen in umsetzbare Vorhaben übersetzen |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Dateien, Funktionen, Zustand, Wetter und Service Worker |
| [DEVELOPMENT](docs/DEVELOPMENT.md) | Einrichtung, Arbeitsablauf, gezielte Prüfungen und Netlify-Veröffentlichung |
| [AGENTS](AGENTS.md) | Projektregeln für spätere Entwicklungsaufträge und KI-Agenten |
| [CHANGELOG](CHANGELOG.md) | Nachvollziehbare Änderungen am Projekt |

Für ein neues Vorhaben zuerst STATUS und ROADMAP lesen, dann die Planvorlage verwenden. In den Ergebnisprotokollen der Pläne stehen die Abnahmekriterien und die ausgeführten Prüfungen.

## Veröffentlichung

Die Website wird auf Netlify gehostet. Änderungen am verbundenen Produktionsbranch können automatisch veröffentlicht werden. Einzelheiten und die zu prüfenden Einstellungen stehen in [DEVELOPMENT](docs/DEVELOPMENT.md#netlify).

Eine Open-Source-Lizenz wurde für dieses Repository noch nicht festgelegt.
