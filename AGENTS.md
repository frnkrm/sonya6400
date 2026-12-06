# Hinweise für die Arbeit an diesem Repository

Diese Hinweise gelten für das gesamte Projekt. Konkrete aktuelle Nutzeraufträge und übergeordnete Vorgaben beachten.

## Vor einer Änderung

1. [README](README.md), [Bestandsaufnahme](docs/STATUS.md) und [Architektur](docs/ARCHITECTURE.md) lesen.
2. Die betroffenen Quelldateien im aktuellen Branch prüfen; Dokumentation kann hinter dem Code liegen.
3. Passende Punkte in [ROADMAP](docs/ROADMAP.md), [Plan 001](docs/plans/001-stabilisierung.md), [Plan 002](docs/plans/002-landschaft-und-kamerafunktionen.md), [Plan 003](docs/plans/003-kameraverbindung-und-presettransfer.md) und [Plan 005](docs/plans/005-slot-refactoring.md) beachten. Bereits abgenommene Arbeit anhand des aktuellen Codes erhalten; nicht erneut aufbauen.
4. Nur den beauftragten Umfang umsetzen. Ein dokumentierter Vorschlag ist kein Auftrag zur sofortigen Implementierung.
5. Bei jeder Änderung an nutzersichtbaren Inhalten (Oberfläche, Texte, Hilfe, PNG-Karte, Fehlermeldungen) docs/UI-REGELN.md lesen und einhalten. Eine konkrete Nutzeranweisung hat Vorrang. Abweichungen werden im Abschlussbericht begründet.

## Technischer Rahmen

- Statische App ohne Build-System. Die Dateizuständigkeiten für Oberfläche, Objektivdaten, Regeln und Werkzeuge stehen in [ARCHITECTURE](docs/ARCHITECTURE.md).
- `sw.js` verwaltet den Offline-Cache; `manifest.webmanifest` die Installation.
- `_headers`, `robots.txt`, `sitemap.xml` und Bilddateien liegen im Stammverzeichnis.
- Für Regeländerungen die Node-Tests, für betroffene Browserabläufe die Playwright-Tests aus [DEVELOPMENT](docs/DEVELOPMENT.md) verwenden.
- Neue Abhängigkeiten oder eine neue Architektur nur einführen, wenn der Auftrag das erfordert und der Nutzen klar ist.
- Kleine, zusammenhängende Änderungen bevorzugen; fachliche Korrekturen und größere Umstrukturierungen getrennt halten.

## Bestehende Schnittstellen erhalten

- DOM-IDs, Objektiv-IDs und Auswahlwerte werden an mehreren Stellen verwendet.
- `localStorage`: `st`, `bag`, `tab`, die frühen Checklistenwerte `ck0_0` bis `ck4_3` und die bestätigte Basis je Slot. Aktuelle Schlüssel und Linkfelder stehen in der [Architektur](docs/ARCHITECTURE.md#gespeicherte-auswahl-und-links).
- Einstellungslinks: `#s=<motiv>.<licht>.<bew>.<look>.<lens>` mit optionalen Zusatzfeldern. Bei einem Slotlink gehört die Slot-ID zum Aufnahmeziel. Eine persönliche Kamerabestätigung wird nur lokal gespeichert.
- Gespeicherte Werte und Linkparameter als ungeprüfte Eingaben behandeln. Erlaubte Werte über eigene Objekteigenschaften beziehungsweise explizite Wertemengen prüfen.
- Bei Umbenennungen oder Formatänderungen vorhandene Links und gespeicherte Daten kompatibel übernehmen oder eine nachvollziehbare Migration ergänzen.
- Nach Änderungen an Kameraempfehlungen Slotabruf, freie Einstellungen, Handgriffe, Wissen, PNG-Karte und JSON-Transfer auf Übereinstimmung prüfen. Die [Slotprüfung](docs/research/sony-a6400-slotpruefung.md) nennt bestätigte Gerätefunktionen und fotografische Startwerte.
- Neue Objektivprofile gegen alle betroffenen Motive, Lichtklassen und Blendenregeln prüfen.

## Fachliche Inhalte und Oberfläche

- Für nutzersichtbare Inhalte gelten die [UI-Regeln](docs/UI-REGELN.md).
- Kameraspezifikationen, Menüwege und Objektivgrenzen anhand passender primärer Herstellerquellen verifizieren; Quellen in der Dokumentation festhalten.
- Bei Kamera- und Objektivänderungen die [Fachreferenz](docs/research/sony-a6400-kamera-objektive.md) und die zugehörigen Abnahmekriterien K-01 bis K-26 verwenden. Die Kennungen bei späteren Teilumsetzungen erhalten; geplante Funktionen nicht als vorhanden darstellen.
- Vorhandene Aussagen und heuristische Empfehlungen nicht als unabhängig bestätigte Fakten darstellen.
- Die relative Bokeh-Anzeige nicht als exakte Messung der Schärfentiefe bezeichnen.
- Deutsch, klare Bezeichnungen und kurze Abschnitte verwenden.
- Mobile Bedienbarkeit, sichtbaren Fokus, Tastatursteuerung, Dialogfokus und reduzierte Bewegung erhalten.
- Standortfreigabe darf für die manuelle Nutzung nicht erforderlich werden. Fehlerfälle verständlich anzeigen.
- Neue externe oder frei eingegebene Inhalte validieren und sicher ausgeben; keine ungeprüften Werte in `innerHTML` übernehmen.

## Kameraverbindung und Übertragungsauftrag

- Für die Kameraanbindung [Plan 003](docs/plans/003-kameraverbindung-und-presettransfer.md) und die [Verbindungsrecherche](docs/research/sony-a6400-verbindung-und-presettransfer.md) verwenden. Die erwarteten Nachweise am Gerät stehen im [Hardwareprotokoll](docs/plans/003-kameraverbindung-und-presettransfer.md#hardwareprotokoll).
- Die statische Website liefert Empfehlungen und JSON-Profile. USB-Schreibvorgänge gehören in die ausdrücklich gestartete lokale Anwendung. Herstellerbelege, kontrollierte Softwaretests und eigene Hardwareprüfungen getrennt führen.
- Nur tatsächlich unterstützte Werte schreiben und anschließend zurücklesen. Auto ISO, feste ISO, Belichtungszeit und ISO AUTO Min. SS nicht gleichsetzen; Empfehlungen aus der gemeinsamen Regelbasis ableiten.
- Fehlende Kamera oder externer Zugriff: unabhängig umsetzbare Software fertigstellen, konkrete Hardwareprüfung offen dokumentieren. Keine erfundenen Erfolge und keinen reinen Dummy als fertigen USB-Adapter ausgeben.
- Der Übertragungsauftrag umfasst keine Firmwareänderung und keinen Service-Modus. Browser- und Geräteberechtigungen bleiben wirksam; keine Zugriffsregeln oder Branchschutz umgehen.
- Bei aktiviertem Codex-Auftrag übliche Entscheidungen eigenständig treffen, vorhandene Recherche wiederverwenden, gezielt testen und den bereits autorisierten Veröffentlichungsweg ohne zusätzliche Freigaberunde nutzen.

## Prüfen und dokumentieren

- Lokal mit `python3 -m http.server 8080 --bind 127.0.0.1` starten; unter Windows gegebenenfalls `py` verwenden.
- Relevante Prüfungen aus [DEVELOPMENT](docs/DEVELOPMENT.md) auswählen, statt für jede kleine Änderung die gesamte Liste abzuarbeiten.
- Reine Markdown-Änderungen auf Richtigkeit, Pfade und Links prüfen; dafür keine unnötige App-Testserie aufbauen.
- Bei Änderungen an Regeln, Speicherung oder Links gezielte Regressionstests vorsehen; bei Offline-Änderungen auch Netzfehler und bestehende Clients prüfen.
- Bei Änderungen an gecachten Anwendungsdateien die Service-Worker-Version und die HTML-Marke `app-release` zusammen erhöhen. Neue Pflichtdateien in `SHELL` aufnehmen. Dokumentationsänderungen allein benötigen das nicht.
- Ausgeführte Prüfungen und verbleibende Grenzen ehrlich benennen. Nicht ausgeführte Browser-, Mobilgeräte- oder Live-Prüfungen nicht als bestanden ausgeben.
- Bestandsaufnahme, Architektur, Planstatus und Changelog aktualisieren, soweit die Änderung sie betrifft.

## Git und Veröffentlichung

- Den tatsächlichen Zielbranch und aktuellen Remote-Stand vor dem Push prüfen; fremde Änderungen erhalten.
- Bestehende Autorisierung nutzen: Ein ausdrücklich gewünschter direkter Push auf `main` darf direkt erfolgen, sofern keine technische Schutzregel entgegensteht.
- Bei anderen Aufträgen den gewünschten Veröffentlichungsweg beachten. Keine zusätzlichen pauschalen Freigabeschritte erfinden.
- Kein Force-Push und kein Überschreiben fremder Arbeit als Standardlösung.
- Ein Push auf den verbundenen Produktionsbranch kann Netlify auslösen. Für reine Dokumentations-Commits kann `[skip ci]` verwendet werden.
- Nur öffentliche, projektbezogene Informationen committen. Keine Tokens, persönlichen Gesprächsinhalte oder lokalen `.netlify`-Dateien ablegen.
- Keine Lizenz ohne entsprechenden Auftrag festlegen.

## Abschlussbericht

- Kurz nennen: Was wurde geändert, warum, wo und wie geprüft?
- Commit beziehungsweise Pull Request verlinken und offene Einschränkungen benennen.
- Empfehlungen und tatsächlich erledigte Arbeit klar unterscheiden.
