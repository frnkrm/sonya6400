# Architektur

Kompass, Werkzeuge, Simulation und Profil-Export laufen im Browser. Die statischen Dateien im Repository-Stamm bilden die Netlify-Site. Für eine USB-Verbindung liefert ein lokaler Node-Dienst dieselbe Bedienoberfläche auf dem Rechner am Kamerakabel aus.

## Einstieg und Verantwortlichkeiten

| Datei | Verantwortung |
| --- | --- |
| [index.html](../index.html), [app.css](../app.css), [app.js](../app.js) | Statischer Einstieg und Navigation, freier Kompass, Bag, Dialoge, Speicher sowie Browserfunktionen für Teilen und Wetter |
| [ui-controls.js](../ui-controls.js) | Browserbaustein für kurze exklusive Auswahlen und deutsches Zahlenformat bei der Anzeige. Teil des Offline-Caches. |
| [slot-ui.js](../slot-ui.js), [slot-ui.css](../slot-ui.css) | Drei Aufnahmeziele, früherer Slotkatalog, Abrufhilfe, Abgleich und Anzeige der notwendigen Änderungen |
| [camera-rules.mjs](../camera-rules.mjs) | ES-Moduleinstieg für spätere Clients, greift auf dieselben Fachregeln wie die Website zu |
| [slot-guide.js](../slot-guide.js) | Slotkatalog und zulässige Optionen, bestätigte Basis, feldweiser Vergleich und Zielprofil für die konkrete Aufnahme |
| [tips.js](../tips.js), [tips.css](../tips.css) | Direkt adressierbare Symptomkarten, kompakte Hilfe je Belichtungsmodus und Zugriff auf die weiterführenden Erläuterungen |
| [slot-archive.js](../slot-archive.js) | Früherer Siebenerkatalog für vorhandene v15-Links und Belegungen |
| [lens-catalog.js](../lens-catalog.js) | Gemeinsame Quelle für die neun Objektivmodelle samt Grenzen und fotografischen Ausgangswerten |
| [legacy.js](../legacy.js), [camera.js](../camera.js) | Ausgangsempfehlungen der klassischen Motive, Landschaftsregeln, Objektivbegrenzung und Aufbau des Aufnahmeprofils |
| [photo-calculations.js](../photo-calculations.js) | ND-, Intervall-, Schärfentiefen- und BULB-Berechnung in Sekunden und Millimetern |
| [guide-ui.js](../guide-ui.js), [guide.css](../guide.css) | Brennweite, situationsabhängige Landschaftseingaben, Begründungen und Aufnahmecheckliste |
| [photo-tools.js](../photo-tools.js), [photo-tools.css](../photo-tools.css) | Ausgabeformat und Kamerahilfen für Reihen, Verschluss, Langzeitbelichtung, ND, Intervall und Schärfentiefe |
| [sw.js](../sw.js) | Installation der Offline-Dateien, Navigation und Versionswechsel |
| [manifest.webmanifest](../manifest.webmanifest), PNG-Dateien | Startadresse, Standalone-Modus, App-Icons und Vorschaubild |
| [_headers](../_headers), [robots.txt](../robots.txt), [sitemap.xml](../sitemap.xml) | HTTP-Header für Netlify und Metadaten für Suchmaschinen |
| [tests](../tests) | Regeltests und End-to-End-Prüfungen im Browser |

## Von der Auswahl zur Aufnahme

1. Die drei Absichten für Menschen, Bewegung und ruhende Motive sind von der physischen Nummer getrennt. Das Archiv interpretiert die bisherigen sieben Speicher mit ihrer früheren Bedeutung.
2. Aus Absicht, Optik, Brennweite und Variante entstehen Zielwerte für Modus, Blende, ISO und Zeitstrategie sowie weitere Einstellungen. Eine referenzierte Basis, eine temporäre Variante und ein tatsächlich vom USB-Gerät zurückgelesener Wert haben verschiedene Aufgaben.
3. Der lokale Abgleich zeigt die nötigen Änderungen nach dem MR-Abruf. Bei unklarer Zoomblende oder einem unbekannten Schalter nennt die Ansicht die offene Displayprüfung. Beim Empfang eines geteilten Links bleibt die persönliche Belegung maßgeblich.
4. Über `#tipps` führt die Navigation vom Bildproblem zum nächsten Versuch. Der freie Kompass, das geteilte Bild und der optionale Profiltransfer greifen auf die Zielwerte der gewählten Aufnahme zurück.

**Grenze für eine spätere native Oberfläche.** Objektivdaten, Slotvergleich, Kameraempfehlungen, Profilvalidierung, Transferlogik und Fotorechnung lassen sich in Node ohne DOM laden. `localStorage`, URL-Fragmente, Canvas, Standortfreigabe und Service Worker gehören zur Website. Der getrennte lokale Dienst kapselt Windows-WPD und gphoto2. Die nächsten Trennschritte für browsergebundene Steuerung und Anzeige stehen im [Refactoringplan](plans/005-slot-refactoring.md).

Der Kleinbildvergleich beschreibt den Bildwinkel. Für Zeit- und Schärfentiefenrechnungen zählt die tatsächliche Brennweite. Die Bokeh-Anzeige drückt eine relative Wirkung bei angenommenem gleichem Motivabstand aus. Annahmen und Herstellerquellen dokumentiert die [Fachreferenz](research/sony-a6400-kamera-objektive.md).

## Bedienung im Browser

Die Hauptnavigation verknüpft vier Ansichten über `#fotografieren`, `#tipps`, `#kompass` und `#einrichtung`. Der ausgewählte Reiter ist per Tab erreichbar, Pfeiltasten wechseln das Ziel. `history.state` trägt den Aufnahme- und Kompasskontext für die Zurücknavigation. Die Regeln für Beschriftungen, Auswahlen und Rückmeldungen stehen in den [UI-Regeln](UI-REGELN.md).

`UIControls.syncChoice(select, label)` verwendet die Optionen und den aktuellen Wert des vorhandenen Selects. Bei zwei bis vier sichtbaren Alternativen erzeugt es native Radiobuttons unter derselben sichtbaren Beschriftung. Die Wahl löst am Select das übliche `change` aus. Ab fünf Optionen bleibt der native Select sichtbar. Die Mehrfachauswahl im Objektivdialog wird erst beim bewussten Speichern in `bag` übernommen. Beim Teilen bleibt der Link auch ohne Zugriff auf die Zwischenablage markierbar. Der PNG-Button löst den Download aus.

## Gespeicherte Auswahl und Links

| Schlüssel | Inhalt |
| --- | --- |
| `st` | Frühere Kompassauswahl. V17 liest den letzten vorhandenen Wert beim Start als Ausgangspunkt. |
| `bag` | Bestätigte Objektivauswahl als JSON-Liste von IDs. Eine noch offene Bearbeitung lebt im Dialog. |
| `optics` | Bestätigtes persönliches Objektiv mit Brennweite. Entfällt das Objektiv beim Speichern der Objektivliste, übernimmt die App ein Objektiv aus dieser Liste. |
| `tab` | Zuletzt geöffneter Bereich. Der historische Wert `t6` (Schnellfoto) führt zur Slotwahl. |
| `slot.v2.baseline.<Absicht>` (`people`, `action`, `still`) | Persönlich bestätigte Einrichtung der neuen Grundprofile |
| `slot.baseline.<ID>` | Frühere v15-Bestätigung mit ursprünglicher Nummer, Optik und Einzelwerten. Sie bleibt im Archiv. |
| `slot.archiveCard` | Vom Nutzer zugeordnete Momentaufnahme der Kartenbelegung. Beim Kartenwechsel wird diese Zuordnung gelöst. |
| `slot.mountedOptics` | Bewusst bestätigte montierte Optik und Brennweite, gegebenenfalls die abgelesene Offenblende |
| `ck0_0` bis `ck4_3` | 20 Haken in den fünf ursprünglichen Slot-Karten |

Frühere `st`-Daten können Motiv, Licht, Bewegung, Look und Objektiv enthalten. Beim Lesen prüft die Normalisierung Felder und Modellgrenzen und ergänzt fehlende Werte. Ab v17 führt der Browsertab die aktuelle Kompassauswahl, die geschätzte oder manuelle Lichtwahl und die Aufnahmevariante in seinem Verlauf. Das Ausprobieren eines Rezepts schreibt weder `st` noch `optics`. Die Objektivliste, das tatsächlich montierte Objektiv sowie die Basis eines Kameraplatzes haben eigene, bewusste Bestätigungen. Für den zuletzt geöffneten Bereich gilt weiterhin `tab`.

Im Verlauf stehen die Slot-Detailansicht unter `history.state.slotView` und die Kompassauswahl samt Lichtherkunft unter `history.state.compassView`. Neuladen und Zurücknavigation stellen den zum Eintrag gehörenden Stand wieder her. Ein expliziter Einstellungslink transportiert die geteilte Auswahl. Ein frischer Einstieg kann die persönlich bestätigten Optik- und Basisdaten verwenden.

Neue Slotlinks kennzeichnen das Format mit `schema=2` und führen eine Absicht (`people`, `action` oder `still`) sowie die passende Nummer mit. Historische Links ohne Schema öffnen das ursprüngliche Ziel, etwa Porträt bei internem Platz 2 oder Sport bei M4. Private Basen und Kamera-Istwerte bleiben lokal. Tipps besitzen mit `#tipps` und ihren Unteradressen eigene Einstiege.

Ein bestehender Link wie `#s=portrait.tag.steh.bokeh.s50` bleibt lesbar. Neue Links hängen Zusatzfelder im selben Fragment an, beispielsweise `#s=landscape.tag.steh.sweet.tam&mm=70&scene=detail`. Ein gültiger Link öffnet den Kompass auch beim Wechsel im selben Tab. Ein verlinktes Objektiv außerhalb des Bags bleibt vorübergehend auswählbar. Beim Bearbeiten passt sich das Fragment an die neue Einstellung an. Der Speicherwrapper hält Einstellungen während der Sitzung im Arbeitsspeicher, falls der Browser den dauerhaften Zugriff verweigert.

## Wetter und Offline-Betrieb

Für die Lichtschätzung kann der Browser nach Standortfreigabe auf drei Nachkommastellen gerundete Koordinaten an Open-Meteo senden. Jede Messung ist einer Anfrage zugeordnet. Die Bedienung der Slots braucht keinen Standort. Eine manuelle Lichtwahl und eine neuere Messung haben Vorrang vor verspäteten Ergebnissen. Bei abgelehntem Standort oder fehlenden Wetterdaten schätzt die App das Licht anhand der Uhrzeit. Für eine neue Schätzung gibt es im Kompass „Licht am Standort schätzen“. Das Feld `autoLight` kennzeichnet die Herkunft der Lichtwahl. Ältere Speicherstände mit gültiger Lichtwahl gelten als manuell.

Das Manifest verwendet relative Start- und Scope-Adressen. Der Service Worker sichert die Anwendungsdateien für den Offline-Start. Die Dateiliste und Cache-Version stehen im Worker. Die zugehörige Marke `app-release` im HTML muss mit der Version übereinstimmen. Pflichtdateien werden vor Aktivierung auf HTTP-Status und Typ geprüft. Nur erfolgreiche passende HTML-Antworten für den jeweiligen App-Einstieg können den Offline-Stand aktualisieren. Beim Wechsel von v15 oder v16 auf v17 bleibt der geöffnete Tab mit seiner Aufnahmeauswahl bedienbar. Fehlt beim Installieren eine Pflichtdatei, bleibt die bisherige Offline-Fassung aktiv. Nach vollständiger Installation startet beim nächsten regulären Laden v17 und stellt die offene Auswahl aus dem Verlauf wieder her. Bei einer neuen Runtime gehören die Prüfung eines frischen Profils und der Versionswechsel eines bereits geöffneten Clients zur Abnahme. Die Entwicklungsanleitung beschreibt die Testbefehle und die getrennte Kontrolle auf der Produktionsdomain. [Entwicklung und Veröffentlichung](DEVELOPMENT.md)

## Optionale Kameraanbindung

Die Transferoberfläche führt den Verbindungszustand und die Ergebnisse je Kamerafeld getrennt. „Geschrieben“ bezeichnet den gesendeten Wert. „Zurückgelesen“ setzt den Vergleich mit dem gelesenen Zielwert voraus. Bei Abweichung, fehlender Rücklesung oder Fehler zeigt die Oberfläche den offenen Schritt. Simulation und USB sind in der Anzeige unterscheidbar. [Transferoberfläche](../transfer-ui.js) · [Vergleich und Rücklesung](../transfer-engine.js)

Für einen Slot liefert `SlotGuide.plan` die Aufnahmeabsicht. Im freien Kompass berechnet `CameraGuide.recommend(selection)` die Werte aus der Auswahl. Die Eintrittspunkte sind über die gemeinsame ES-Modulschnittstelle für weitere Clients erreichbar. Neben den deutschen Anzeigetexten liefert die Regel strukturierte Zielwerte. Die gespeicherten Einstellungen des Kompasses und seine Einstellungslinks beschreiben weiterhin die gewünschte Aufnahme. Die Rücklesung einer angeschlossenen Kamera erscheint separat als Istwert.

### Profil für Export und Import

[transfer-profile.js](../transfer-profile.js) prüft die JSON-Struktur beim Import. Version 1 enthält `version`, `model`, `mode`, `lens`, `focalMm`, `aperture`, `iso` und `shutter`. Die Brennweite in Millimetern stammt aus der manuellen Objektivauswahl. Das Modell ist `ILCE-6400`, der Modus A oder M. Unbekannte Felder, Profilversionen und ungültige Zahlen führen zu einer Fehlermeldung.

| Aufnahmewunsch | Maschinenlesbare Angabe | Wirkung |
| --- | --- | --- |
| Feste ISO | `iso.kind = "fixed"`, `value` | Konkreter Empfindlichkeitswert |
| Auto ISO | `iso.kind = "auto"`, `min` und `max` | Automatik und gewünschte Grenzen sind eigenständige Angaben |
| Feste Zeit in M | `shutter.kind = "fixed"`, `seconds` | Zielzeit in Sekunden |
| Zeitstrategie in A | `shutter.kind = "metered"` oder `"minAuto"` mit `seconds` | Kamera misst die Zeit. Bei Auto ISO kann eine Umschaltschwelle hinzukommen |

Die brennweitenabhängige Schwelle „Standard“ hat in v1 keinen Zahlenwert. Ihr Teil-Export beschreibt die in A gemessene Zeit und weist die Schwelle als manuelle Einstellung aus. Ist eine konkrete Blende ungeklärt, muss sie für den Export bestimmt werden.

Ein Beispiel für weite Berge im freien Kompass mit dem Tamron B070:

```json
{
  "version": 1,
  "model": "ILCE-6400",
  "mode": "A",
  "lens": "tam",
  "focalMm": 17,
  "aperture": 8,
  "iso": { "kind": "auto", "min": 100, "max": 3200 },
  "shutter": { "kind": "minAuto", "seconds": 0.008 }
}
```

0,008 Sekunden entsprechen 1/125 s. Diese Schwelle und die beiden ISO-Grenzen sind manuelle Schritte. Die laufende Verbindung kann Auto ISO als einzelnen Zielwert anfordern, wenn das Gerät diese Wahl anbietet. Blendenzahl und Brennweite werden gegen das gewählte Objektivprofil geprüft. Für den Schreibvorgang zählen zusätzlich die aktuell vom Gerät angebotenen Werte. Unterstützt die Verbindung eine Einstellung nicht, bleibt sie als manueller Schritt sichtbar.

### Verbindungsablauf

[transfer-ui.js](../transfer-ui.js) zeigt die Vorschau für die aktuelle Empfehlung oder ein importiertes Profil. [transfer-engine.js](../transfer-engine.js) vergleicht das Ziel mit den aktuellen Fähigkeiten und Istwerten des Adapters. Der Modus bleibt eine manuelle Voraussetzung. Bereits passende und nicht schreibbare Felder werden in der Vorschau gekennzeichnet. Beim Übertragen erfolgen Schreibversuch und Rücklesung pro Feld nacheinander. Ablehnung, Abweichung und fehlende Bestätigung erscheinen in den Teilergebnissen.

[local/server.js](../local/server.js) bedient die Loopback-Origin. Nach Sitzungsaufbau benötigt eine USB-Aktion die dazugehörige Sitzung und den lokalen Ursprung. Zum Schreiben ist zusätzlich die zu dieser Sitzung gehörende gelesene Vorschau nötig. Eine laufende Kameraaktion sperrt konkurrierende Zugriffe. [local/gphoto.js](../local/gphoto.js) startet gphoto2 mit getrennten Argumenten und wertet Modell, Modus, aktuelle Werte und verfügbare Optionen aus den tatsächlich gemeldeten Konfigurationseigenschaften aus.

### Verbindung und Dateiaustausch

- Die gekennzeichnete **Simulation** liefert kontrollierte Fähigkeiten und Istwerte im Browser. Ein Profil lässt sich auf diese Weise auch offline ausprobieren.
- Für **USB** startet der Benutzer auf dem Linux-Rechner [local/server.js](../local/server.js). Dieser Dienst hört auf Loopback und liefert die Oberfläche auf derselben Origin wie die lokale API. Die Sitzung ist lokal gebunden. Der USB-Adapter liest die gphoto2-Konfiguration des erkannten Geräts und gleicht Sollwert, angebotene Auswahl und Rücklesung je Feld ab.
- Die öffentliche Website übergibt ihre Empfehlung als JSON-Datei. Zum tatsächlichen Schreiben wird die Datei auf dem Rechner am Kabel eingelesen, geprüft und bewusst übertragen. Die Verbindungshilfe deckt auch Sonys getrennte WLAN-/NFC-Verbindung über Imaging Edge Mobile ab. [Einrichtung](DEVELOPMENT.md#lokale-usb-anwendung) · [Verbindungsrecherche](research/sony-a6400-verbindung-und-presettransfer.md)


### Windows-Profil

Unter Windows verbindet sich der lokale Dienst über WPD mit der ILCE-6400. Eine Vorschau umfasst Geräteschlüssel, Fotomodus, ISO, Blende und Zeit aus einem Sony-Eigenschaftsdatensatz. Die gemeinsame Übertragungslogik verarbeitet diese Vorschau wie die Simulation und den gphoto2-Adapter. Eine Freigabe gehört zu einer lokalen Sitzung und zum gewählten USB-Zugriff.

Für ISO berücksichtigt der Helfer die gemeldeten normalen Einzelwerte einschließlich Auto ISO. Die Blende und die feste Zeit können eine Auswahlliste oder nur die Möglichkeit zum Verstellen in Kamerastufen melden. Im zweiten Fall kennzeichnet die Vorschau den Versuch ausdrücklich. Bei einem Schreibauftrag verstellt der Helfer das betreffende Feld in Kamerastufen und liest die Antwort nach jedem Schritt. Eine fehlende Bestätigung beendet den Versuch. Ein Feld gilt erst als übertragen, wenn die Rücklesung den exakten Profilwert ergibt. Moduswahlrad, Auto-ISO-Grenzen und die Min.-SS-Schwelle in A werden von Hand eingestellt. [Prüfung am Gerät](WINDOWS-USB.md#ein-profil-mit-windows-übertragen)

### Native Einzeltests unter Windows

Unter **Windows-Test** wählt man ISO, Blende oder Belichtungszeit. Der lokale Helfer liest die gewählte Eigenschaft der α6400 über die Windows Portable Devices API (WPD). Für den Schreibschritt prüft er den aktuellen Fotomodus M, den Ausgangswert und die benötigten Geräteangaben. Die Freigabe gilt für eine Kamera, eine Einstellung und dieselbe lokale Browsersitzung. Ein Schreibklick verbraucht sie. Für eine Profilübertragung liest man eine neue Profilvorschau über den ausgewählten Adapter. [Windows-Anleitung](WINDOWS-USB.md) · [Lokaler Dienst](../local/server.js)

| Test in M | Sony-Eigenschaft | Einmaliger Auftrag | Erwartete Rücklesung |
| --- | --- | --- | --- |
| ISO | `0xD21E` | Ab fester ISO 400 eine freigegebene Stufe höher, vier Datenbytes | Feste ISO 500 |
| Blende | `0x5007` | Ab f/8 eine Stufe schließen, zwei Datenbytes | f/9 |
| Belichtungszeit | `0xD20D` | Ab 1/125 s eine Stufe verkürzen, zwei Datenbytes | 1/160 s |

Der Sony-Befehl `0x9207` übergibt die Feldkennung und einen relativen Schritt von +1. Bei Blende und Zeit lauten die Datenbytes `01 00`. Die Rücklesung der Blende ist als Blendenzahl × 100 kodiert, die Zeit als Bruch mit Zähler und Nenner. Die α6400 kann für Blende und Zeit den vollständigen Wertebereich des Datentyps oder keine Auswahlliste melden. Wenn das Feld aktiv und verstellbar ist, erlaubt die Software in diesem Fall einen einzelnen relativen Schritt. Erst das Rücklesen zeigt, welche Blende das angeschlossene Objektiv oder welche Verschlusszeit die Kamera tatsächlich erreicht hat. [SimpleAlphaDroid-Protokoll, Stand 197c206](https://github.com/qkhanhpro/simplealphadroid/blob/197c20638d414e429c4a5826b94134da91050a5a/docs/PROTOCOL.md#exposure-and-locks) · [Richtung und Datenbreite im Referenzcode](https://github.com/qkhanhpro/simplealphadroid/blob/197c20638d414e429c4a5826b94134da91050a5a/app/src/main/java/com/simplealphadroid/SonyCam.java#L769-L777)

Unmittelbar vor dem Schreibbefehl prüft der Helfer die Kamera und die Ausgangslage erneut. Er sendet den Befehl einmal. Liefert die Rücklesung in der Schreibsitzung weiterhin den Ausgangswert in M, kann der Helfer die gleiche Kamera einmal in einer frischen Lesesitzung prüfen. Nur der genaue Zielwert in M bestätigt den Versuch. Gerätewechsel, Moduswechsel und abweichende Werte bleiben als unbestätigtes Ergebnis erkennbar. [Hardwareprotokoll](plans/003-kameraverbindung-und-presettransfer.md#hardwareprotokoll)

Der Helfer durchsucht öffentliche und private WPD-Geräte sowie die von Configuration Manager als aktiv gemeldeten Schnittstellen der Klasse `GUID_DEVINTERFACE_WPD`. Mehrere Endpunkte derselben USB-Instanz werden zusammengeführt. Weitere registrierte Schnittstellen dienen ausschließlich der Fehlerdiagnose. Zur Identifikation prüft er die USB-Hersteller- und Produktkennung (VID/PID) und das Modell ILCE-6400. Bei einem indirekt gemeldeten Endpunkt wird die Zuordnung zum USB-Gerät über die Plug-&-Play-Gerätehierarchie geprüft. Erst bei eindeutiger Zuordnung beginnt die Kameraabfrage. Diagnosemeldungen unterscheiden zwischen leerer Auflistung und vorhandenen, aber nicht zuordenbaren Endpunkten. Gerätepfade bleiben lokal. [Microsofts Schnittstellenabfrage](https://learn.microsoft.com/windows/win32/api/cfgmgr32/nf-cfgmgr32-cm_get_device_interface_listw)

In der Sony-Eigenschaft `0xD21E` liegen die Empfindlichkeitsangabe in den unteren 24 Bit und die Moduskennung im oberen Byte. Die Auswertung berücksichtigt bekannte Modi einschließlich der Mehrbild-Rauschminderung und ihrer Stufen. Bei unbekannter Kodierung dient der vollständige Rohwert (`0x` und acht Hexziffern) der Diagnose. Die lokale Ansicht erhält den Kontext einer fehlgeschlagenen nativen Abfrage, auch wenn diese erst nach erfolgreichem Öffnen der Kamera scheitert.

### Profilübertragung über WSL 2

Auf Windows 11 x64 startet `Start-Kamera.cmd` den Node-Dienst auf der Windows-Seite. Der Adapter startet die Windows-Systemdatei `wsl.exe` mit `--distribution Ubuntu` und `--exec`. Im Gast setzt `/usr/bin/env` die Sprache für die gphoto2-Ausgabe und `/usr/bin/timeout` begrenzt die Laufzeit. gphoto2 erhält die einzelnen Argumente direkt. Die Ubuntu-Distribution greift über usbipd-win auf das zuvor ausgewählte USB-Gerät zu. Linux verwendet gphoto2 direkt. Beide Varianten verwenden dieselbe Fähigkeitsprüfung und Rücklesung.

**Nur ISO übertragen** begrenzt den bewussten Schreibversuch auf das ISO-Feld der aktuellen Vorschau. Die vollständige Profilübertragung bleibt eine eigene Aktion. Die [WSL-Anleitung](WINDOWS-WSL.md) führt durch die Zuordnung der Kamera über BUSID und den Vergleich von Zielwert, Rücklesung und Kameradisplay.
