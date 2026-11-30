# Sony α6400 Spickzettel

Eine deutschsprachige Web-App mit Kamera-Empfehlungen für Landschaft, Porträt, Street, Gruppenfotos und City Lights.

**[Website öffnen](https://sonyalpha6400.frnkrm.com/)** · **[Repository](https://github.com/frnkrm/sonya6400)** · **[Entwicklungsstand](docs/STATUS.md)**

## Was die App bietet

- **Kompass:** Blende, Belichtungszeit, ISO, Fokus und Bedienfolge passend zur ausgewählten Situation.
- **Schnellfoto:** Wähle eine von neun Aufnahmearten, etwa Street Photography oder Modelling / Fashion, und dazu „Viel Licht“ oder „Wenig Licht“. Du erhältst den Kameramodus und höchstens eine Einstellung.
- **9 Objektivprofile** und ein anpassbarer Kamera-Bag.
- **6 Schnellstart-Presets** sowie freie Auswahl von Motiv, Licht, Bewegung und Look.
- **6 Bereiche:** Kompass, Schnellfoto, Slots, Tasten, Wissen und Lightroom.
- Gespeicherte Auswahl und Checklisten im Browser.
- Lichtvorschlag anhand Standort und Wetter; bei Ausfällen eine Uhrzeitschätzung.
- Teilbare Einstellungslinks und eine als PNG speicherbare Karte.
- Installation als Web-App und Offline-Nutzung nach erfolgreichem Laden der benötigten Dateien.

## Die α6400 unter Windows per USB testen

Lade unter Windows 11 x64 das aktuelle Projekt-ZIP herunter, entpacke es in einen neuen Ordner und starte **Start-Kamera.cmd**. Schließe Sony Imaging Edge Remote und lass Windows die Kamera verwalten. Öffne in der lokalen App **Kameraverbindung & Profil → USB am Computer**. Wähle unter **USB-Zugriff** das **Windows-Profil**. Mit **Windows-Istwerte lesen** vergleichst du ISO, Blende und Zeit mit dem geladenen Profil. **Einstellungen übertragen** startet die Übertragung und zeigt das Ergebnis je Feld. Die Einzeltests erreichst du unter **USB-Zugriff → Windows-Einzeltests**. [Windows-Anleitung mit ZIP-Download](docs/WINDOWS-USB.md)

Beim Gerätetest mit v10 bestätigten die automatische Rücklesung und die α6400 übereinstimmend **ISO 500** nach dem Schritt von ISO 400. Mit v11 stimmten Kompass und Kameradisplay auch bei den beiden weiteren Einzeltests überein. Die Blende wechselte von f/8 auf **f/9**, die Belichtungszeit von 1/125 s auf **1/160 s**. [Zuerst die Blende testen](docs/WINDOWS-USB.md#zuerst-die-blende-testen) · [Belichtungszeit separat testen](docs/WINDOWS-USB.md#belichtungszeit-separat-testen)

## Eine Empfehlung an die Kamera übertragen

Wähle zuerst dein Motiv und die Aufnahmebedingungen. Die optionale Verbindung zeigt, welche Werte für ISO, Blende und Belichtungszeit im gewählten Modus übertragen werden können. Die Rückmeldung nennt den pro Feld zurückgelesenen Wert. Fokus, Stabilisierung und weitere manuelle Schritte bleiben im Kompass sichtbar.

Öffne im Kompass **Kameraverbindung & Profil** und wähle **Empfehlung als JSON speichern**. Öffne die lokale Anwendung auf dem Rechner am USB-Kabel, wähle **Profil aus Datei laden** und verbinde deine α6400 im USB-Modus **PC-Fernbedienung**. Stelle die Verbindung in der Oberfläche auf **USB am Computer** und lies die Istwerte ein. Prüfe die Vorschau und klicke auf **Einstellungen übertragen**. Zum Ausprobieren ohne Kamera gibt es eine gekennzeichnete Simulation. Beim Test des Windows-Profils unter v12 bestätigten Kompass und Kameradisplay nach der Übertragung im Modus M alle drei Zielwerte: ISO Auto, f/3,5 und 1/125 s. [Lokale Einrichtung](docs/DEVELOPMENT.md#lokale-usb-anwendung) · [Hardwareprotokoll](docs/plans/003-kameraverbindung-und-presettransfer.md#hardwareprotokoll)

## Eine Landschaftsaufnahme vorbereiten

Wähle im Kompass **Landschaft**, dein Objektiv und die aktuelle Brennweite. Für bewegte Blätter kannst du Wind angeben. Bei einem Wasserfall entscheidest du, ob das Wasser weich oder eingefroren erscheinen soll. Der Kompass zeigt die dazugehörigen Startwerte und führt dich durch die Kontrolle am Probebild.

Zu den aufklappbaren Hilfen gehören ND-Filter, Intervallaufnahmen, Langzeitbelichtung und Schärfentiefe. Bei einem misslungenen Foto hilft die Fehlerdiagnose, den nächsten Versuch zu planen. Modellgrenzen und Herstellerquellen stehen in der [Fachreferenz](docs/research/sony-a6400-kamera-objektive.md).

## Technischer Stand

- Statische Website mit **HTML, CSS und JavaScript**, aus Netlify nach GitHub exportiert.
- Der Kompass startet in [index.html](index.html). Die zuständigen Regel- und Oberflächenmodule beschreibt die [Architektur](docs/ARCHITECTURE.md).
- Der Browser lädt die Projektdateien direkt. Python 3 genügt für den lokalen Webserver.
- Einstellungen bleiben lokal im Browser. Für die Wetterfunktion werden nach Standortfreigabe gerundete Koordinaten an Open-Meteo gesendet.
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
