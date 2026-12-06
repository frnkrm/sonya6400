# Entwicklung und Veröffentlichung

Arbeitsfassung v17. Historische Protokolle enthalten die jeweiligen Prüfversionen.

Zurück zum [Überblick](../README.md) · [Architektur](ARCHITECTURE.md) · [Befunde](STATUS.md) · [Roadmap](ROADMAP.md)

## Schnellstart

Die App besteht aus statischen Dateien. Für die Auslieferung genügt ein Webserver.

Voraussetzungen: Git, ein Texteditor, ein aktueller Browser und Python 3 für den lokalen Webserver.

```bash
git clone https://github.com/frnkrm/sonya6400.git
cd sonya6400
```

Unter Linux/macOS:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Unter Windows mit installiertem Python-Launcher:

```powershell
py -m http.server 8080 --bind 127.0.0.1
```

- Im Browser `http://localhost:8080/` öffnen.
- Nach Dateiänderungen neu laden. Der Server erzeugt keinen Build.
- Mit `Strg+C` den Server beenden.
- Für Service Worker, Teilen und Standortfunktionen über `localhost` testen; ein Doppelklick auf `index.html` bildet diese Funktionen nicht vollständig ab.
- Der Python-Server wertet Netlifys `_headers` nicht aus. Header-Verhalten auf Netlify separat prüfen.

## Testwerkzeuge

Für den statischen Testserver genügt Python 3. Regel-, Adapter- und Diensttests laufen mit dem integrierten Test-Runner von Node.js. Für die Browsertests sind Python mit Playwright und Chromium erforderlich. Die Testwerkzeuge dienen ausschließlich der Entwicklung.

Aus dem Repository-Stamm:

```bash
node --test tests/*.test.js
python3 -m unittest discover -s tests -p '*.py' -v
```

Die Browsertests nutzen einen lokalen Server und isolierte Browserprofile. Die in [pwa.py](../tests/pwa.py) benannten historischen Git-Objekte müssen lokal verfügbar sein. Dazu gehören v12 (`66724917d205f1fb9574835feed96cf32b3ae6f3`), v13 (`f9b43efed486e8b576c8db4819d9255ccae90830`), v14 (`25a5594e375894191ae4f7c69388ac293b643008`), ein bestehender v15-Client und v16 (`14bc1cef00ef96e9a4ddd1ffbf8b6018f9a34a78`). Bei einer flachen Kopie die Historie bis zum ältesten Prüffall v3 ergänzen. Die geprüfte Cloud-Umgebung verwendet Node 24.22.3, Python 3.12, Playwright 1.62.0 und Chromium 156. Die PWA-Prüfung nutzt die DevTools-Kommandos `PWA.install` und `PWA.launch` des vollständigen Chromium-Browsers. `CHROMIUM_PATH` kann auf dessen Programmdatei zeigen.

Auf einem Entwicklungsrechner ohne Playwright kann eine virtuelle Python-Umgebung außerhalb des Repositorys verwendet werden:

```bash
python3 -m venv ../a6400-testenv
. ../a6400-testenv/bin/activate
python -m pip install playwright==1.62.0
python -m playwright install chromium
export CHROMIUM_PATH="$(python -c 'from playwright.sync_api import sync_playwright; p=sync_playwright().start(); print(p.chromium.executable_path); p.stop()')"
```

Die [Architekturübersicht](ARCHITECTURE.md) ordnet Funktionen ihren Quelldateien zu. Zu Änderungen an Kamera- oder Objektivdaten gehören der Abgleich mit der [Fachreferenz](research/sony-a6400-kamera-objektive.md) und die betroffenen Kriterien in [Plan 002](plans/002-landschaft-und-kamerafunktionen.md).

## Bedienung gezielt prüfen

Lies vor Änderungen an sichtbaren Inhalten die [UI-Regeln](UI-REGELN.md) und verwende die Checkliste in der [PR-Vorlage](../.github/pull_request_template.md). Das gilt auch für Fehlertexte, Tipps und PNG-Ausgaben.

```bash
python3 -m unittest discover -s tests -p 'ui_rules.py' -v
python3 -m unittest discover -s tests -p 'pwa.py' -v
```

Die [Bedienfälle](../tests/ui_rules.py) prüfen unter anderem Reiter und Radio-Chips mit Tastatur, sichtbare Feldfehler, die bewusste Übernahme der Objektivauswahl und die Freigabe über Zwischenablage oder Systemdialog. Die [PWA-Fälle](../tests/pwa.py) laden auch einen v16-Client mit bestätigter MR-2-Basis und offener 1/2000-s-Variante. Eine fehlende Pflichtdatei muss die alte Fassung offline benutzbar lassen. Nach vollständigem Download müssen dieselbe Basis und Variante beim Neuladen in v17 erscheinen.

## Arbeitsablauf

1. Den aktuellen Stand lesen: [STATUS](STATUS.md), [ROADMAP](ROADMAP.md) und [`AGENTS.md`](../AGENTS.md).
2. Für größere Änderungen einen konkreten Plan aus der [Vorlage](plans/TEMPLATE.md) anlegen.
3. Einen kleinen, zusammenhängenden Änderungsschritt bearbeiten. Bei späteren Funktionsänderungen bietet sich ein eigener Branch an.
4. Die betroffenen Funktionen anhand der Checkliste unten prüfen.
5. Befunde, Planstatus und relevante Dokumentation im selben Commit aktualisieren.
6. Commit und Zielbranch kontrollieren, dann pushen. Ein Push auf den verbundenen Produktionsbranch kann eine Veröffentlichung auslösen.

Bestehende Schlüssel für `localStorage` und das Linkformat `#s=motiv.licht.bew.look.lens` als Schnittstellen behandeln. Änderungen brauchen eine kompatible Übernahme alter Werte und Tests mit vorhandenen Links.

Neue Objektivdaten gegen die Regelberechnung prüfen. Kameramenüs und fotografische Aussagen anhand passender Herstellerquellen kontrollieren; die vorhandenen Texte sind keine unabhängige fachliche Verifikation.

Für einen ES-Client lassen sich dieselben Regeln ohne Browser aus dem Projektstamm ausführen. Dieses Beispiel berechnet eine Basisaufnahme und liest die Auto-ISO-Schwelle in Sekunden.

```bash
node --input-type=module -e 'import {plan} from "./camera-rules.mjs"; console.log(plan("1", {lens:"tam", mm:50}).recommendation.shutter)'
```

Die modellbezogenen Referenzfälle, Herstellerbelege und offenen Fototests stehen in der [Prüfmatrix v16](research/sony-a6400-v16-pruefmatrix.md).

## Lokale USB-Anwendung

Für den nativen Profiltransfer ab v12 unter Windows **USB am Computer → Windows-Profil** auswählen und die Istwerte lesen. Der Kameraablauf für das importierte M-Profil steht in der [Schrittfolge](WINDOWS-USB.md#ein-profil-mit-windows-übertragen). Unter Windows 11 x64 sind die nativen Einzelschritte für ISO, Blende und Belichtungszeit an der α6400 geprüft. [Einrichtung und Prüfablauf](WINDOWS-USB.md) Der optionale Profiltransfer über gphoto2 hat eine eigene [WSL-Einrichtung](WINDOWS-WSL.md). Die folgenden Befehle gelten für die native Linux-Variante. Der kleine Node-Dienst läuft auf dem Rechner am USB-Kabel. Er liefert die Browseroberfläche und führt gphoto2 lokal aus. Für die statische Website und den Profil-Export genügt weiterhin ein Webserver.

1. Unter Linux Node.js ab Version 22 und das Distributionspaket `gphoto2` bereitstellen. Auf Debian-Systemen ist das Paket über `apt install gphoto2` erhältlich.
2. An der α6400 im Fotomodus unter **USB-Verbindung** die Option **PC-Fernbedienung (PC Remote)** wählen. Ein USB-Datenkabel anschließen. Andere Anwendungen wie Bildimport oder Imaging Edge, die gerade auf diese Kamera zugreifen, beenden. [Sony-Hilfe zur ILCE-6400](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002279243.html)
3. Im Repository-Stamm zunächst die Werkzeugversion und Erkennung prüfen und dann die lokale Anwendung starten:

```bash
node --version
gphoto2 --version
gphoto2 --auto-detect
node local/server.js
```

4. Im Browser `http://127.0.0.1:8765/` öffnen. Empfehlung auswählen oder die zuvor exportierte JSON-Datei importieren. Unter **Kameraverbindung & Profil** den Eintrag **USB am Computer** wählen, die Kamera lesen und die angebotenen Zielwerte und manuellen Schritte prüfen. Falls ein anderer Modus nötig ist, das Moduswahlrad umstellen und die Fähigkeiten neu einlesen.
5. **Einstellungen übertragen** bewusst anklicken. Bei einem Teilerfolg die einzeln zurückgelesenen Werte prüfen. Nach Verbindungsverlust die Kamera neu verbinden und aktuelle Istwerte lesen. `Strg+C` beendet den Dienst.

Der Profilweg von der Produktionswebsite führt über einen Dateidownload und den Import in die Oberfläche auf dem USB-Rechner. Mit der ausdrücklich gewählten Simulation lässt sich der Ablauf auch ohne Kamera erproben. Geprüfte Referenz für den lokalen Dienst ist Debian GNU/Linux 13 (amd64) mit gphoto2 2.5.28 und libgphoto2 2.5.31. Ein generischer Blendenbereich wie 0–655,35 reicht zur Freigabe einer Zielblende nicht aus. Wenn das Gerät keine passenden Wahlmöglichkeiten liefert, die Blende am Objektiv beziehungsweise Kamerarad einstellen. Der gphoto2-Profiltransfer mit physischer α6400 ist unter Linux und Windows offen. Unter Windows 11 x64 nutzt die native ISO-Abfrage den Windows-Treiber. Feste ISO 400 wurde damit am Gerät gelesen und am Display bestätigt. Beim nativen Einzelschritt zeigte das Gerät ISO 500. Die unmittelbare v9-Rücklesung meldete 400, die separat gestartete Lesung 500. Beim Gerätetest mit v10 bestätigte der Kompass ISO 500 automatisch und der Wert stimmte mit dem Kameradisplay überein. Nur der WSL-Transferweg erfordert zusätzlich usbipd-win ab 5 und Ubuntu in WSL 2. Auf macOS und Mobilgeräten wurde kein lokaler USB-Ablauf abgenommen. Die H-Fälle benennen zu jedem echten Versuch die erwartete Beobachtung. [Plan 003](plans/003-kameraverbindung-und-presettransfer.md#hardwareprotokoll)

## Prüfcheckliste für Funktionsänderungen

Diese Punkte beschreiben Prüfziele. Sie sind kein Nachweis, dass bereits alle Tests durchgeführt wurden oder bestehen. Bekannte Abweichungen stehen in [STATUS](STATUS.md).

### Grundfunktionen und Empfehlungen

- [ ] In einem frischen Browser die drei internen Plätze öffnen. Persönliche Optik und Einrichtungsbasis abgleichen. Nach erneutem Abruf der Basis muss die Änderungsliste leer sein.
- [ ] Von der bestätigten Basis eine Variante auswählen und zurückwechseln. Die Basis bleibt erhalten. Bei MR 3 Stativ mit Tamron beziehungsweise Sigma nur wirksame Änderungen zählen.
- [ ] Frühere Nummer 2 (Porträt) und M4 (Sport) per altem Link öffnen. Neue MR 2 und ein geteilter Link im frischen Browser brauchen einen eigenen Abgleich. Blockierten Speicher, fremde Optik, Kartenwechsel und alte Checklisten getrennt prüfen.
- [ ] Slot, freier Kompass, PNG und exportiertes JSON auf Zeitart und Objektivgrenze vergleichen. Ein v1-Teilprofil für die Standard-Schwelle muss die manuelle Einstellung ausdrücklich benennen.
- [ ] Tipps direkt und über das gewählte Motiv öffnen. Mit der Zurück-Funktion muss dieselbe Aufnahme wieder erscheinen. Offline-Neustart sowie fehlgeschlagene und erfolgreiche Updates aus v15 und v16 prüfen.
- [ ] Motiv, Licht, Bewegung, Look und Objektiv einzeln ändern; keine JavaScript-Fehler oder leeren Werte.
- [ ] Besonders prüfen: dunkles Gruppenfoto, bewegte Personen, City/Sweetspot als Stativmodus und lichtschwaches Teleobjektiv.
- [ ] Werte in Hauptansicht, Schrittfolge und geteiltem Bild stimmen überein.

### Gespeicherte Einstellungen

- [ ] Objektivauswahl ändern und den Dialog mit Escape schließen. Bei erneutem Öffnen gilt die bisherige Auswahl. Eine leere Auswahl erklärt den fehlenden Eintrag. Erst „Objektivauswahl speichern“ übernimmt die Änderung.
- [ ] Das aktuell verwendete Objektiv ausblenden; die App wechselt nachvollziehbar zu einem verfügbaren Objektiv.
- [ ] Auswahl, frühere Haken und bestätigte Basis je Slot nach Neuladen prüfen. Das Aufheben einer Bestätigung betrifft nur diesen Slot.
- [ ] In einem getrennten Testprofil blockierten Speicher und ungültige gespeicherte Auswahlwerte testen.
- [ ] Erwartete Wiederherstellung bei automatischer Lichtmessung prüfen: Die Messung darf eine bewusste neue Auswahl nicht überraschend überschreiben.

### Teilen und Dialoge

- [ ] Link kopieren und in einem frischen Tab öffnen; alle fünf Auswahlwerte übernehmen.
- [ ] Link mit einem Objektiv außerhalb des bisherigen Bags prüfen.
- [ ] Ungültiger Link verursacht keinen Absturz.
- [ ] Den PNG-Download ausdrücklich anklicken und Motiv, Objektiv und Zahlenformat prüfen. Ist die Zwischenablage gesperrt, muss ein markierbarer Link erscheinen. Bei Abbruch der Systemfreigabe darf kein Download starten. Die Übergabe an eine echte App auf einem unterstützten Mobilgerät separat prüfen.
- [ ] Objektiv- und Teilendialog mit der Tastatur bedienen. Beim Öffnen springt der sichtbare Fokus hinein. Tab und Umschalt+Tab bleiben im Dialog. Escape schließt ihn und gibt dem Auslöser den Fokus zurück. Die Installationshilfe unter Einrichtung mit der Tastatur aufklappen.

### Wetter und Offline-Betrieb

- [ ] Standort ablehnen; verständliche Uhrzeitschätzung und weiterhin bedienbare manuelle Lichtauswahl.
- [ ] Mit freigegebenem oder simuliertem Standort Wetterabruf prüfen; Netzwerkfehler ebenfalls testen.
- [ ] Während einer langsamen Wetterabfrage manuell Licht wählen oder einen Slot öffnen. Die verspätete Antwort darf die Auswahl nicht überschreiben.
- [ ] App einmal vollständig online öffnen, Service-Worker-Aktivierung prüfen, dann offline neu laden.
- [ ] Offline Navigation, Empfehlungen, Checklisten und Bildexport prüfen; aktuelles Wetter benötigt Netzwerk.
- [ ] Vor dem Offline-Test eine fehlende URL öffnen; der App-Cache darf dadurch nicht durch eine Fehlerseite ersetzt werden.
- [ ] Nach einer Runtime-Änderung einen bereits geöffneten Tab sowie eine installierte App aktualisieren und den tatsächlich sichtbaren Stand prüfen.

### Darstellung und Veröffentlichung

- [ ] Kleine Mobilansicht, Hoch-/Querformat und große Schrift: keine verdeckten Bedienelemente.
- [ ] Fokusmarkierung und reduzierte Bewegung prüfen; Screenreader-Verhalten bei relevanten Änderungen separat testen.
- [ ] Manifest, alle Icons und interne Dateien erreichbar; Domainangaben in Metadaten, Sitemap und `robots.txt` konsistent.
- [ ] In der Veröffentlichungsumgebung Service Worker, Header und Konsole auf Fehler prüfen.

Die Regeltests schließen die 864 ursprünglichen Kombinationen ein. Neue Szenarien brauchen eigene Prüfungen, insbesondere Zoom-Endwerte, alternative Aufnahmeziele, Formatgrenzen und ungültige Rechnereingaben. Jeder K-Kennung ist ein konkreter Abnahmefall zugeordnet. [Plan 002](plans/002-landschaft-und-kamerafunktionen.md)

## Service Worker während der Entwicklung

- Cache-Version und Offline-Dateiliste stehen in [sw.js](../sw.js).
- Bei Änderungen an gecachten Runtime-Dateien `VERSION` und die HTML-Versionsmarke `app-release` zusammen erhöhen. Neue Pflichtdateien in `SHELL` aufnehmen.
- Für reine Markdown-Änderungen ist kein Cache-Versionswechsel nötig.
- In den Browser-Entwicklerwerkzeugen unter Application/Anwendung den aktiven Service Worker und Cache prüfen. Bei veraltetem lokalen Inhalt kann „Update on reload“ helfen.
- Ein vollständiges Löschen der Website-Daten entfernt auch lokal gespeicherte Auswahl und Checklisten. Für solche Tests ein separates lokales Testprofil verwenden.
- Beim Versionswechsel zusätzlich prüfen, welche Fassung der bereits geöffnete Tab nach dem Neuladen tatsächlich zeigt.

Bei einem Update auf v11 in der lokalen Windows-Ansicht unter **Windows-Test** zwischen ISO, Blende und Belichtungszeit wechseln. Nach dem Wechsel verlangt der Schreibschritt eine aktuelle Vorschau für das gewählte Feld. Bei den Hardwareversuchen nach jedem einzelnen Schreibklick die Rückmeldung protokollieren und den Wert am Display ablesen. [Ablauf für die α6400](WINDOWS-USB.md#zuerst-die-blende-testen)

## Netlify

Website: [sonyalpha6400.frnkrm.com](https://sonyalpha6400.frnkrm.com/). Repository: [frnkrm/sonya6400](https://github.com/frnkrm/sonya6400).

Für den vorhandenen statischen Aufbau passen folgende Einstellungen. **Dies sind aus dem Repository abgeleitete Sollwerte; die aktuellen Dashboard-Einstellungen wurden für diese Dokumentation nicht vollständig geprüft.**

| Einstellung | Passender Wert |
| --- | --- |
| Produktionsbranch | `main`, sofern dieser in Netlify verbunden ist |
| Base directory | Repository-Stammverzeichnis |
| Build command | Leer; die vorhandenen Dateien brauchen keinen Build |
| Publish directory | `.` / Repository-Stammverzeichnis |
| Eigene Umgebungsvariablen | Im vorhandenen App-Code werden keine benötigt |

- Nach einem Funktions-Push den zugehörigen Deploy prüfen und anschließend die Live-Seite kontrollieren.
- Für reine Dokumentations-Commits kann `[skip ci]` im Commit-Text einen unnötigen Netlify-Deploy vermeiden.
- Nach dem Deploy einzelne Runtime-Dateien und ihre Header vom Produktionshost prüfen. Den ausgelieferten Inhalt mit dem gepushten Commit vergleichen.
- Netlify-Konfiguration und Zugangsdaten nicht mit Projektwissen verwechseln: Keine Tokens, privaten Accountdaten oder lokalen `.netlify`-Dateien committen.
- Bei Veröffentlichung des gesamten Stammverzeichnisses können auch Dokumentationsdateien öffentlich erreichbar werden. Nur für das öffentliche Repository geeignete Inhalte ablegen.

## Dokumentation mitpflegen

- **Verhalten oder Dateiaufteilung geändert:** [Architektur](ARCHITECTURE.md) und diese Anleitung anpassen.
- **Fehler behoben:** [Befund](STATUS.md) mit Nachweis aktualisieren, Roadmap-Punkt verlinken und abschließen.
- **Neues Vorhaben:** [Planvorlage](plans/TEMPLATE.md) kopieren; Ziel, Grenzen und Abnahmekriterien festhalten.
- **Änderung veröffentlicht:** [`CHANGELOG.md`](../CHANGELOG.md) ergänzen.
- Nicht durchgeführte Browser-, Geräte- oder Deployment-Prüfungen ausdrücklich als offen kennzeichnen.
