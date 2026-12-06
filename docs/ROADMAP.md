# Roadmap

Stand 7. Dezember 2026. Die Pläne ordnen jede Anforderung ihrer Abnahme zu. Ergebnisse der veröffentlichten und der lokal geprüften Version lassen sich über den [Projektstand](STATUS.md) unterscheiden.

| Paket | Umfang | Nachweise |
| --- | --- | --- |
| Drei interne Speicherplätze und Tipps & Tricks · Entwurf | Der Vorschlag bündelt die Motive in „Menschen & Alltag“, „Schnelle Bewegung“ und „Ruhende Motive“. M1 bis M4 bleiben für die persönliche Belegung frei. Die Tipps setzen beim sichtbaren Problem im Foto an. | [Entwicklungs-Prompt · Plan 009](plans/009-drei-speicherplaetze-und-tipps.md) · [Eingereichter Recherchebericht](research/sony-a6400-recherchebericht-plan-009.md) |
| Sechs Speicherplätze und Tipps & Tricks · Entwurf | Die Vorlage sieht sechs Plätze mit je höchstens zwei Optionen vor. Landschaft wird im Kompass aufgerufen. Zehn Hilfekarten setzen beim sichtbaren Bildproblem an. | [Plan 008](plans/008-speicherplaetze-und-tipps.md) |
| Vier Slotprofile und Tipps & Tricks · Entwurf | Eingereichter Entwicklungsauftrag für die spätere Umsetzung. Die Zuordnung des internen Platzes 3 ist in der Vorlage offen. | [Plan 007 im Wortlaut](plans/007-vier-slot-profile-und-tipps.md) |
| Aufnahmeprofile · geplant | Zuerst M3 bei Nebel und Gegenlicht prüfen, danach Trefferquote und Handgriffe aller sieben Slots anhand von Vergleichsaufnahmen bewerten | [Plan 006 mit Prüfablauf und Abnahmekriterien](plans/006-aufnahmeprofile-und-belichtung.md) |
| UX-01 bis UX-07 | Slotwahl, Einrichtungsabgleich, gemeinsame Daten und etappenweiser Umbau des Gesamtprojekts | [Plan 005 mit offenen Aufgaben und Abnahme](plans/005-slot-refactoring.md) |
| F-01, F-03, F-04, F-05 | Zustand, Einstellungslinks, Wetter und Tastatur | [Stabilisierung](plans/001-stabilisierung.md), [Befundtabelle](STATUS.md) |
| F-02, F-06, F-07 | Offline-Einstieg, Cache-Installation und Clientwechsel | [Stabilisierung](plans/001-stabilisierung.md), [Befundtabelle](STATUS.md) |
| K-01 bis K-09 | Landschaft, Wind, Stativ, Nah-Fern-Fokus, Wasser, Sonne, Schnee und Sterne | [Plan 002](plans/002-landschaft-und-kamerafunktionen.md) |
| K-10 bis K-16 | Objektivmodell, Brennweite, Blendenlimits, Stabilisierung, Bildausschnitt, Modus und Belichtung | [Plan 002](plans/002-landschaft-und-kamerafunktionen.md) |
| K-17 bis K-26 | Ausgabe, HDR, Verschluss, Filter, Intervall, Fokusserie, Diagnose, Checkliste und Begründung | [Plan 002](plans/002-landschaft-und-kamerafunktionen.md) |
| DEV-01 | Wiederholbare Tests der Regeln und Browserfunktionen | [Testanleitung](DEVELOPMENT.md) |
| CONTENT-01 | Abgleich der Kamera- und Objektivhinweise über alle Ausgaben | [Fachreferenz](research/sony-a6400-kamera-objektive.md), [Plan 002](plans/002-landschaft-und-kamerafunktionen.md) |
| DEV-02 | Regelberechnung und Fachwerkzeuge als eigenständige statische Dateien | [Architektur](ARCHITECTURE.md) |
| OPS-01 | Git-Stand, Netlify-Deploy, Produktionsdateien und Header prüfen | [Veröffentlichung](STATUS.md#veröffentlichung) |

## Kameraanbindung

| Kennungen | Umfang | Nachweis |
| --- | --- | --- |
| C-01, C-02 | Gerätezustand und versioniertes Profil für ISO, Blende und Zeitstrategie | [Plan 003](plans/003-kameraverbindung-und-presettransfer.md#ergebnisprotokoll) |
| C-03, C-04 | Lokale USB-Verbindung, Schreiben und Rücklesung je Feld | [Architektur](ARCHITECTURE.md#optionale-kameraanbindung) |
| C-05, C-06 | Simulationsansicht, manuelle Restschritte und Dateiübergabe zwischen statischer und lokaler Oberfläche | [Einrichtung](DEVELOPMENT.md#lokale-usb-anwendung) |
| C-07, C-08 | Softwaretests und Nachweise für Git und Produktion | [Projektstand](STATUS.md) |
| H-01 bis H-10 | Erkennung, tatsächliche Schreibbarkeit, Persistenz, MR und ergänzende Möglichkeiten an einer α6400 | [Offenes Hardwareprotokoll](plans/003-kameraverbindung-und-presettransfer.md#hardwareprotokoll) |

Die native Windows-App und das Display der α6400 zeigten im Gerätetest übereinstimmend feste ISO 400. Nach dem einzelnen WPD-Schritt von 400 auf 500 zeigte das Display ISO 500, die sofortige Rücklesung von v9 noch ISO 400. Die separate Windows-Lesung bestätigte ISO 500. Mit v10 stimmten die automatische Rücklesung und die Anzeige der α6400 nach dem ISO-Schritt auf 500 überein. Im v11-Blendentest bestätigten Kompass und Display f/9 nach dem Schritt ab f/8. Im separaten Zeittest von 1/125 s auf 1/160 s bestätigten Rücklesung und Display ebenfalls den Zielwert. Damit sind die drei nativen Windows-Einzelschritte aus H-02 geprüft. Für den separaten WSL-Weg ist am getesteten Setup der Timeout bei PTP OpenSession reproduziert. Für H-06 blieben ISO 500, f/9 und 1/160 s nach USB-Trennung und Neustart am Display erhalten. Mit v12 ist auch die native Übertragung des importierten M-Profils an der α6400 geprüft. Rücklesung und Display bestätigten ISO Auto, f/3,5 und 1/125 s. Der manuelle MR-Test wurde übersprungen. [Blendentest](WINDOWS-USB.md#zuerst-die-blende-testen) · [Zeittest](WINDOWS-USB.md#belichtungszeit-separat-testen)

## Schnellfoto in v13 und v14

In v15 übernehmen die sieben Slots die Aufnahmearten dieses früheren Reiters. Die folgende Tabelle dokumentiert den Ausgangsstand. [Aktueller Einstieg](plans/005-slot-refactoring.md)

| Kennungen | Umfang | Stand und Nachweis |
| --- | --- | --- |
| Q-01 bis Q-05 | Neuer Tab mit fünf direkten Kameraempfehlungen, fachlichen Grenzen und gezielter Abnahme | [Plan 004 und Ergebnis](plans/004-schnellfoto-tab.md), umgesetzt und lokal geprüft |
| Q-06 bis Q-08 | Neun Aufnahmearten mit unabhängiger Lichtwahl und Offline-Abnahme | [Erweiterung in Plan 004](plans/004-schnellfoto-tab.md), umgesetzt und lokal geprüft |

## Ideenparkplatz

Mögliche Erweiterungen, **noch nicht zur Umsetzung eingeplant**:

- Eigene Presets und Favoriten speichern.
- Bag und Checklisten als Sicherung exportieren und importieren.
- Weitere geprüfte Objektive ergänzen.
- Optional einen hellen Darstellungsmodus anbieten.

Vor Beginn Nutzen, Aufwand, gewünschtes Verhalten und Abnahmekriterien in einem eigenen Plan festhalten.

Für ein neues Vorhaben gibt es eine [Planvorlage](plans/TEMPLATE.md).
