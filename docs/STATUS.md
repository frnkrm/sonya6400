# Projektstand

Version 17.

## Bedienung nach den UI-Regeln (v17)

Die vier Reiter sind direkt erreichbar. Die Platzübersicht zeigt den lokalen Status je Basis. Kurze exklusive Auswahlen lassen sich mit den Pfeiltasten ändern. Die Objektivverwaltung speichert eine Auswahl erst nach Bestätigung. Beim Teilen haben Link, PNG und Systemfreigabe getrennte Aktionen. Eine USB-Rücklesung mit passendem Wert bestätigt das betroffene Feld. Eine fehlende oder abweichende Rückmeldung lässt das Ergebnis offen. [Verbindliche UI-Regeln und v16-Ausgangsbefunde](UI-REGELN.md)

| Prüfung für v17 | Beobachtung |
| --- | --- |
| Node-Gesamtlauf | 91 von 91 Tests bestanden, ohne übersprungene Fälle. Enthalten sind Kamera- und Slotregeln, importierte Profile, Transferlogik mit Metadaten zur Rücklesung sowie der lokale Dienst und seine Adapter. |
| Chromium-Gesamtlauf | 66 von 66 Fällen bestanden, darunter sieben neue Bedienprüfungen. Geprüft wurden unter anderem Tastaturnavigation, sichtbare Feldfehler, bewusstes Speichern der Objektivliste, der markierbare Link bei gesperrter Zwischenablage sowie Abbruch und Fehler beim System-Teilen. |
| Offline-Start und Update | 14 von 14 PWA-Fällen bestanden. Bei einer fehlenden Pflichtdatei blieb die geöffnete v16-Variante offline nutzbar. Nach vollständigem Download startete derselbe Tab offline mit v17, der bestätigten MR-2-Basis und der ausgewählten 1/2000-s-Variante. |
| Mobile Bedienung | Bei 320 CSS-Pixeln Ansichtsbreite erreichten in fünf geprüften Ansichten alle 120 sichtbaren Klickziele mindestens 44 × 44 CSS-Pixel, bei 100 % wie bei 200 % Schriftgröße. Die Ansichten liefen seitlich nicht über. |
| Textkontrast | 352 geprüfte Kombinationen aus sichtbarem Text und Hintergrund in fünf Ansichten erreichten mindestens 4,5 zu 1. Texte auf Farbverläufen waren von dieser Messung ausgenommen. |

Die [Entwicklungsanleitung](DEVELOPMENT.md) enthält die Befehle und die Referenzfälle für die Prüfung.

Der Abgleich der persönlichen MR-Belegung an der Kamera (H-07), Vergleichsaufnahmen, System-Teilen auf einem physischen Mobilgerät und eine Prüfung der Screenreader-Sprachausgabe sind offen. [Geräteprotokoll](plans/003-kameraverbindung-und-presettransfer.md#hardwareprotokoll)

Der Verlauf der Integration und die zugehörigen Prüfungen sind bei GitHub einsehbar. Den aktuell ausgelieferten Stand kennzeichnet die HTML-Marke `app-release` auf der Produktionsseite. [Pull Request #2](https://github.com/frnkrm/sonya6400/pull/2) · [GitHub Actions](https://github.com/frnkrm/sonya6400/actions) · [Produktionsseite](https://sonyalpha6400.frnkrm.com/)

## Drei interne Speicher und Tipps & Tricks (v16)

MR 1 führt zu Menschen und Alltag, MR 2 zu schneller Bewegung und MR 3 zu ruhenden Motiven. Die bisherigen sieben Belegungen bleiben als frühere Rezepte mit ihren physischen Nummern erhalten. Die vier Kartenplätze sind für persönliche Profile frei. Der Ableitungsweg, die neun Objektive und die Gegenprobe an der Kamera sind in der [Quellen- und Testmatrix](research/sony-a6400-v16-pruefmatrix.md) dokumentiert.

| Prüfung für v16 | Beobachtung |
| --- | --- |
| Node-Gesamtlauf | 90 von 90 Tests bestanden, ohne übersprungene Fälle. Enthalten sind Regelkern und ES-Einstieg, Profilvalidierung, Transferlogik, lokale Anwendung und Adapter. |
| Chromium und PWA | 57 von 57 Browserfällen bestanden, einschließlich Tipps-Direktadressen und Offline-Betrieb, Tastatur/großer Schrift, Wiederherstellung der Bildvariante sowie unterbrochenem und erfolgreichem Update eines v15-Clients mit alter Porträtbelegung. Beim geprüften Action-Ziel stimmten Link, PNG und Profil-Export überein. |
| Archiv gegen v15 | 456 von 456 errechneten Aufnahmeprofilen aus `777d2f8` mit dem v16-Archiv verglichen. Die geprüften Profile stimmten überein. |
| Abgleich der Grund- und Variantenwerte | 209 Kombinationen aus den drei Profilen, allen Varianten und neun Objektiven an den Zoomenden und in der Mitte geprüft. Bildziel, ISO-Art, Zeitart, Blendenbegrenzung und leere Änderungsliste bei passender Basis stimmten. Bei den Sigma-Objektiven erschien keine Stabilisierungsänderung. |
| Grenzfälle im Regelkern | Bestätigtes v15-Porträt auf Platz 2 blieb im Archiv bestätigt. Die neue Bewegungsvorlage 2 verlangte einen eigenen Abgleich. MR 3 erzeugte ein v1-Teilprofil mit gemessener Zeit und manueller Standard-Schwelle. Bei ungeklärter Offenblende des 55–210 mm bei 140 mm blieb der Export des betroffenen Ziels gesperrt. |
| ES-Moduleinstieg | Der dokumentierte Import unter Node lieferte für MR 1 mit Tamron bei 50 mm `kind: "minAuto"` und 0,004 s als Schwelle. |
| Dokumentation | Die relativen Dateilinks der aktualisierten Projektdokumente und der neuen Quellenmatrix waren lokal auflösbar. |

Der Nutzerabgleich am Gerät (H-07), Vergleichsbilder der neuen drei Profile, ein Versuch am Mobilgerät mit System-Teilen und ein Abgleich mit der Produktionsauslieferung sind offen. Die historischen Windows-Rücklesungen unten beziehen sich auf die dort genannten Gerätefelder und Versionen.

## Offener Praxisbefund zur Landschaftsbelichtung

Eine Landschaftsaufnahme wirkte deutlich zu hell, möglicherweise bei dichtem Nebel. Bilddatei, Aufnahmedaten und tatsächlicher MR-Abruf stehen für die Diagnose aus. In v15 startet M3 bei 0 EV und erfasst den Messmodus der Kamera nicht. Der geplante Vergleich prüft, ob eine knappere Belichtung bildwichtige Details zurückbringt und in welchen Fällen der geringe Kontrast zum Nebel gehört. [Plan 006](plans/006-aufnahmeprofile-und-belichtung.md)

## Archivierte Softwareprüfung v15

Die Slotwahl löst die beiden bisherigen Schnellwege ab. Die sieben Vorschläge decken die Aufnahmearten aus v14 ab, wobei die ersten fünf ihre bisherige Nummer behalten. Für das Urteil „Bereit zum Fotografieren“ zählt die ausdrücklich bestätigte Belegung des jeweiligen Slots. Die Geräteversuche früherer Versionen haben die persönliche MR-Belegung nicht ermittelt. Ein physischer Abruf inklusive Kartenwechsel, ein Test auf realen Mobilgeräten und die Produktionsprüfung sind offen. [Plan und Aufgabenliste](plans/005-slot-refactoring.md) · [Herstellerprüfung](research/sony-a6400-slotpruefung.md)

| Prüfung für v15 | Beobachtung |
| --- | --- |
| JavaScript-Regeln, Profilimport, Übertragung und lokaler Dienst | 80 von 80 Node-Tests bestanden. Die Slotfälle prüfen unter anderem alle angebotenen Varianten an beiden Brennweitenenden der neun Objektive, beschädigte Bestätigungen und den Unterschied zwischen Ändern und Prüfen. |
| Chromium und PWA | 48 von 48 Browserfällen bestanden. Geprüft sind unter anderem die Migration aus v14, ältere installierte Clients, blockierter Speicher, Tastaturfokus, Slotlinks, PNG, der JSON-Export und die USB-Oberfläche mit simuliertem Gerät. |
| Mobile Darstellung | Bei 390 × 800 Pixeln sind alle sieben Motive ohne Scrollen sichtbar. Bei 320 Pixeln Breite und doppelter Grundschrift bleiben die geprüften Ansichten einschließlich der aufgeklappten Einrichtung innerhalb des Bildschirms. |
| Lokaler USB-Webserver | Seine echte statische Auslieferung im Browser geladen, den Service Worker aktiviert und offline aus M4 ein Profil mit fester 1/1000 s exportiert. Bei diesem Versuch wurde keine Kamera angeschlossen. |

Die Browserprüfungen liefen in Chromium 156 mit Playwright 1.62. Safari/WebKit, System-Teilen auf einem Telefon und die Aufnahme an einer realen Kamera gehören zur praktischen Folgeabnahme. [Prüfbefehle](DEVELOPMENT.md) · [Aufgaben und Abnahmekriterien](plans/005-slot-refactoring.md)

## Schnellfoto-Erweiterung vom 30. November 2026

In v14 bietet **Schnellfoto** neun Aufnahmearten und zwei Lichtstufen. Alle 18 Kombinationen, die Offline-Nutzung und der Wechsel von v13 auf v14 sind lokal in Chromium geprüft. [Plan und Abnahme Q-06 bis Q-08](plans/004-schnellfoto-tab.md)

Mit v13 kam der Tab **Schnellfoto** hinzu. Er zeigte kurze Startempfehlungen für Landschaft, bewegtes und ruhiges Porträt, Produkt und Gruppe. Er verwendet AUTO, A oder S und höchstens eine vorrangige Einstellung. Die Kompass-Auswahl und die übrigen Bereiche bleiben über ihre bisherigen Wege bedienbar. [Plan und Abnahme Q-01 bis Q-05](plans/004-schnellfoto-tab.md)

Die lokale Browserprüfung bestand aus drei Integrationsfällen einschließlich des neuen 320-Pixel- und Offline-Falls, 13 Stabilitätsfällen und neun PWA-Fällen. Dabei wurden die sechs Navigationsschaltflächen, Tastaturwahl, gespeicherter Bereich, Offline-Neustart und ältere App-Clients geprüft. Ein Gerätetest an der α6400 sowie die Prüfung der Produktionsseite stehen für diese Erweiterung aus.

## Technische Befunde

| ID | Fehler im Ausgangsstand | Korrektur und zugehöriger Prüfpfad |
| --- | --- | --- |
| F-01 | Ungültige Werte im Speicher oder Einstellungslink konnten den Start abbrechen. | Kernfelder und Zusatzwerte validieren, gültige Teilwerte erhalten. Tests mit beschädigtem JSON, leerem Bag, ungültiger Bereichs-ID sowie alten und erweiterten Links. |
| F-02 | Fremde Dokumente und HTTP-Fehler konnten die Startseite im Offline-Cache ersetzen. | Nur App-Einstiege mit passender HTML-Fassung aktualisieren den Eintrag. Navigation über ein anderes Dokument und eine Fehlerseite vor dem Offline-Start prüfen. |
| F-03 | Eine verspätete Wetterantwort überschreibt die manuelle Lichtwahl. | Anfragegeneration und Abbruchsignal verwenden. Manuelle Wahl, Schnellstart, neue Messung, Timeout und fehlerhafte Daten prüfen. |
| F-04 | Schneeschauer erschienen als Gewitter. | Open-Meteo-Codes 85/86 als Schneeschauer, 95/96/99 als Gewitter, unbekannte Codes neutral ausgeben. |
| F-05 | Nach einer Auswahl verlor der Knopf den Tastaturfokus. | Bei unveränderten Optionen dieselben DOM-Elemente weiterverwenden. Mit Enter und Leertaste sowie Fokuswechsel prüfen. |
| F-06 | Unvollständige Installationen und Löschung fremder Caches waren möglich. | Pflichtdateien und Typen vor Aktivierung prüfen. Eigene alte Caches gezielt erkennen. Installation mit einer fehlenden Datei und einem fremden Cache prüfen. |
| F-07 | Alter HTML-Code meldete bei Controllerwechsel bereits die neue Version. | Nach dem Wechsel bringt eine Navigation den geöffneten App-Einstieg auf den installierten Stand. Test vergleicht die tatsächlich geladene Fassung. |

## Ausgeführte Prüfungen

Alle 16 Regel- und 25 Chromium-Tests bestanden am 25. November 2026. [Funktionscommit 57b8df8](https://github.com/frnkrm/sonya6400/commit/57b8df83418377e44b2fc625dd3f8fdcd75ee7b5)

Die elf Kameraregeltests prüfen unter anderem 864 ältere Auswahlkombinationen an beiden Brennweiten-Enden. Fünf Rechentests betreffen Reihen/HDR, BULB, ND, Intervall und Schärfentiefe. Die Browserfälle nutzen lokale, kontrollierte Wetter- und HTTP-Antworten. Auf der Desktop-PWA lief der Updateversuch vom importierten v3-Stand aus.

| Browserprüfung | Ergebnis |
| --- | --- |
| Zustand, Tastatur und Wetter | 13 bestanden. Einzelheiten im [Stabilisierungsplan](plans/001-stabilisierung.md) |
| Landschaft, Objektiv, Checkliste | 4 bestanden |
| Foto-Werkzeuge und Diagnose | 4 bestanden |
| Offline-Start und Update einer installierten PWA | 2 bestanden |
| Integrierte Slots, Mobilansicht und Offline-PNG | 2 bestanden |

## Qualität und Grenzen

- Die [Entwicklungsanleitung](DEVELOPMENT.md) enthält die Befehle für unabhängige Testläufe. Die Ergebnisprotokolle der Pläne nennen die beobachteten Resultate.
- Herstellerquellen belegen Gerätefunktionen und Objektivgrenzen. Vorschläge für Wind, Handhaltung, Sternspuren und Schärfentiefe bleiben Startwerte für Probebilder. Praktische Aufnahmen mit Kamera und Objektiven stehen aus.
- Native Mobilgeräte, VoiceOver/TalkBack, System-Teilen und die Installation auf einem realen Handy erfordern gesonderte Prüfungen. Die Browserprüfungen der Landschaftsansicht und Werkzeuge liefen mit 320 beziehungsweise 360 Pixeln Ansichtsbreite.
- Die drei internen Kameraspeicher und die zusätzlichen Kartenplätze entsprechen der [Sony-Hilfe](https://helpguide.sony.net/ilc/1810/v1/de/contents/TP0002242297.html).
- Die Projektlizenz ist offen.

## Kameraanbindung

Die statische Website exportiert ein eigenes JSON-Profil. Die lokale USB-Anwendung liest und überträgt ISO, Blende und feste Zeit über den nativen Windows-Treiber oder gphoto2. Sie prüft die gemeldeten Fähigkeiten und zeigt das Ergebnis der Rücklesung je Feld. Die Simulation ist ausdrücklich als solche gekennzeichnet. Für H-01 stimmten unter Windows feste ISO 400, feste ISO 500 und ISO Auto jeweils mit der ISO-Anzeige der α6400 überein. Für H-02 bestätigten Rücklesung und Display alle drei nativen Windows-Einzelschritte in M. Mit v10 wurde ISO 400 → 500 geprüft, mit v11 f/8 → f/9 und 1/125 s → 1/160 s. Für H-06 zeigte die α6400 im Modus M vor dem Abziehen des USB-Kabels, danach und nach dem Aus- und Einschalten jeweils ISO 500, f/9 und 1/160 s. Der optionale MR-Abruf (H-07) wurde übersprungen. Für H-08 wurde ein Profil von der Produktionsseite exportiert und unter Windows erfolgreich in den lokalen Kompass importiert. Nach manueller Einstellung stimmten die nativen Windows-Einzelabfragen für ISO Auto, f/3,5 und 1/125 s mit Profil und Kameradisplay überein. Mit v12 bestätigten Kompass und Kameradisplay dieselben drei Werte nach der automatischen Übertragung über Windows-WPD. Für H-03 bestätigte der Gerätetest nach der Übertragung des Landschaftsprofils in A ISO Auto und f/8. In A zeigte das Display 5 s. Nach Wechsel auf M erkannte der Kompass den neuen Modus und sperrte die Übertragung des A-Profils. Im Kameramenü in A wurden ISO 100–12.800 und Min. VS 1/125 s abgelesen. Das Landschaftsprofil empfiehlt als manuelle Obergrenze ISO 3.200. Damit ist H-03 für den nativen Windows-Weg abgeschlossen. Die Hardwareabnahme über gphoto2, weitere Fähigkeiten aus H-01 sowie H-04, H-05, H-09 und H-10 sind offen. Die frühere Softwareabnahme für Landschaft, Werkzeuge und PWA ist oben dokumentiert. [Plan 003](plans/003-kameraverbindung-und-presettransfer.md#ergebnisprotokoll) · [Anleitung am Gerät](plans/003-kameraverbindung-und-presettransfer.md#hardwareprotokoll)

Für den v5-Ausbau bestanden im gemeinsamen Lauf **45 von 45 Node-Tests und 28 von 28 Chromium-Tests**, jeweils ohne übersprungene Fälle. Beim abschließenden Nachtest der Übertragungsansicht bestanden alle drei Browserfälle, darunter ein zusätzlicher Fall für teilweise übernommene Werte. Damit umfasst die Suite 29 Browserfälle. Der Versionswechsel von v4 auf v5 mit Offline-Profilansicht ist abgedeckt. Beim kontrollierten Zugriff aus einer zweiten lokalen Origin war die Kamerasitzung für diese Seite gesperrt. Der JSON-Dateiweg blieb nutzbar. Der anschließend gestartete echte gphoto2-Adapter fand erwartungsgemäß keine angeschlossene Kamera.

### Windows-USB-Prüfstand

Mit v12 wurde das importierte M-Profil über den Windows-Treiber an der ILCE-6400 geprüft. Nach **Einstellungen übertragen** stimmten Rücklesung und Display bei ISO Auto, f/3,5 und 1/125 s überein. [Anleitung](WINDOWS-USB.md#ein-profil-mit-windows-übertragen)

**Am Gerät beobachtet.** Sony Imaging Edge Remote zeigte an der angeschlossenen α6400 **ISO 400**. Windows meldete für die WPD-Klasse den Dienst `WUDFWpdMtp` mit Status **OK**. In WSL erreichte die Erkennung `gphoto2 --auto-detect`. Der erste 16-Byte-USB-OUT-Transfer zum Öffnen der PTP-Sitzung (`OpenSession`) endete bei beiden getesteten Anschlussreihenfolgen mit Timeout. Auch eine frische Sitzung erreichte keine ISO-Abfrage. Das grenzt den beobachteten Ausfall auf den Sitzungsaufbau dieses Setups ein.

**Nativer Versuch am Gerät mit Stand `5b6454c`.** Trotz des CIM-Eintrags mit Status **OK** konnte der Helfer keinen WPD-Endpunkt der α6400 zuordnen. Der Versuch endete vor der ersten ISO-Abfrage. Mit `b10226a` lieferten die reguläre und die private WPD-Managerliste keinen Eintrag. PnPUtil führte beim Gerät die reguläre WPD-Schnittstellenklasse auf. Der Helfer ermittelt die aktiven Schnittstellen dieser Klasse zusätzlich direkt über Windows Plug & Play. Mit dem Stand `ca5aac4` öffnete der Helfer die Kamera, durchlief den Sony-Verbindungsaufbau und las die vollständige Eigenschaftsliste mit ISO-Feld `0xD21E`. Die damalige Auswertung lehnte dessen unbekannten Wert ab. Es wurde keine ISO-Zahl angezeigt und keine Einstellung geschrieben. [Nativer Lesetest](WINDOWS-USB.md) · [Hardwareprotokoll](plans/003-kameraverbindung-und-presettransfer.md#hardwareprotokoll)

**Hardwarelesung mit v8.** Die lokale Windows-App meldete über WPD für die physische ILCE-6400 **ISO 400**. Das Kameradisplay bestätigte den gelesenen Wert als **feste ISO 400**. Die Aktion war rein lesend.

**Windows-Schreibversuch mit v9 (H-02).** Nach dem einzelnen Klick von ISO 400 auf 500 zeigte die α6400 am Display ISO 500. Die drei unmittelbaren Abfragen des Kompass in der Schreibsitzung lieferten weiterhin ISO 400. Die separate Abfrage über „ISO über Windows lesen“ meldete anschließend für die ILCE-6400 ebenfalls ISO 500. Damit stimmen Display und nachträglich gelesener Wert überein. Beim anschließenden Gerätetest mit v10 meldete der Kompass direkt nach dem Schreibklick „ISO 500 bestätigt zurückgelesen“. Das Kameradisplay zeigte 500. [Ablauf für den Vergleich](WINDOWS-USB.md#optionaler-hardwaretest-von-iso-400-auf-500)

**Windows-Gerätetest mit v11 (H-02).** Nach dem Blendenschritt von f/8 auf f/9 las der Kompass automatisch f/9 zurück. Die α6400 zeigte ebenfalls f/9 am Display. Beim separaten Zeittest verkürzte der Kompass die Belichtungszeit von 1/125 s auf 1/160 s. Die automatische Rücklesung und das Display bestätigten beide 1/160 s. [Blendentest](WINDOWS-USB.md#zuerst-die-blende-testen) · [Zeittest](WINDOWS-USB.md#belichtungszeit-separat-testen)

**Softwareprüfung v12.** Auf Linux bestanden 71 Node-Tests, neun Chromium-Fälle für den Transfer und neun PWA-Fälle einschließlich des Updates von v11. Der x64-Helfer kompilierte unter Mono mit C# 5. 183 Protokoll- und Geräteprüfungen sowie zehn Prüfungen zur USB-Kennung bestanden. In einem zusätzlichen Durchlauf vom Browser über den lokalen Server bis zum kompilierten Helfer lieferte ein WPD-Testgerät simulierte Antworten. Bei zunächst veralteten Lesungen in der Schreibsitzung erreichte der Helfer das importierte M-Profil in acht einmalig gesendeten Stufen. Die anschließende Vorschau zeigte ISO Auto, f/3,5 und 1/125 s. Ein weiterer Durchlauf am Programmeinstieg prüfte, dass eine zwischenzeitlich geänderte Kameraeinstellung den Schreibauftrag sperrt.

**Softwareprüfung v11.** 62 Node-Tests und 16 Chromium-Tests (acht für die Übertragungsansicht, acht für die PWA einschließlich des Upgrades von v10) bestanden. Der x64-Windows-Helfer kompilierte mit C# 5 unter Mono. Dort bestanden 147 Prüfungen für Protokoll, Geräteauswahl und Einzelschritte sowie zehn Prüfungen der USB-Kennung. 27 Aufrufe des kompilierten Programmeinstiegs mit simuliertem WPD prüften unter anderem Gerätewechsel und verspätete Rückmeldung. Ein zusätzlicher Test über HTTP, den Node-Dienst und den kompilierten Helfer verwendete die generischen Sony-Datenbereiche für Blende und Zeit. Beide Versuche sendeten genau einen Schreibbefehl und bestätigten den Zielwert in einer neuen Lesesitzung.

**Softwareprüfung v10.** Der x64-Helfer kompilierte unter Mono. 81 ISO-/WPD-Prüfungen, zehn Prüfungen der USB-Kennung und 13 Node-Tests für Windows-Aufruf und lokalen Server bestanden. Am kompilierten Programmeinstieg mit simuliertem WPD wurden sofortige und verspätete Bestätigung, weiterhin gemeldete ISO 400 und ein Gerätewechsel geprüft. Jeder Versuch sendete genau einen Schreibbefehl. Sechs Chromium-Übertragungstests und sieben PWA-Tests bestanden. Der Wechsel von v9 auf v10 mit anschließendem Offline-Neustart wurde zusätzlich geprüft.

**Softwareprüfung v9.** Unter Linux bestanden 59 Node-Tests sowie sechs Chromium-Fälle zur Übertragung und sieben zur PWA, einschließlich des Updates von v8 auf v9. Der x64-Helfer kompilierte mit C# 5 unter Mono. Dort bestanden 74 ISO- und WPD-Prüfungen sowie zehn Prüfungen der USB-Gerätekennung. In einem zusätzlichen Test mit simulierten WPD-Antworten durchlief der Auftrag den lokalen HTTP-Dienst, den Node-Aufruf und den kompilierten C#-Helfer. Auf die Vorschau mit ISO 400 folgten genau ein Schreibaufruf und die bestätigte Rücklesung von ISO 500. Eine abweichende Gerätekennung sowie eine zweite Verwendung derselben Freigabe wurden abgewiesen.

Für die direkte Schnittstellensuche bestanden unter Linux/Mono acht zusätzliche Fälle, darunter leere Managerlisten, doppelte Einträge, abweichende Modelle und inaktive Registrierungen. Ein kontrollierter nativer Aufruf prüfte außerdem GUID, Suchflags, erneute Abfrage bei Gerätezuwachs und UTF-16-Pfadlisten. Der x64-Helfer kompilierte, und alle acht Node-Tests des Windows-Wrappers und des lokalen Dienstes bestanden.

**Softwareprüfung v8.** Unter Linux bestanden 55 Node-Tests, fünf Chromium-Fälle zur Übertragung und sechs zur PWA einschließlich Wechsel von v7 auf v8. Der Windows-Helfer kompilierte als x64-Programm unter Mono. Ein kontrolliertes Sony-Datenpaket durchlief den C#-Helfer und den Node-Leser mit ISO-Anteil 400 und einer unbekannten Moduskennung. Der genaue Rohwert der physischen Kamera im gemeldeten Versuch ist offen.

**Softwareprüfung v7.** Auf Linux bestanden 54 von 54 Node-Tests sowie jeweils 5 von 5 Chromium-Fällen für Übertragung und PWA, einschließlich des Clientwechsels von v6 auf v7. Der 64-Bit-Lesehelfer ließ sich mit C# 5 unter Mono kompilieren. 21 Sony-Protokollprüfungen mit konstruierten Daten bestanden. Der spätere Lauf mit `ca5aac4` bestätigte die Windows-Treibersitzung. Mit v8 wurde der Vergleich für feste ISO 400 bestätigt.

Für die frühere WSL-Erweiterung v6 bestanden unter Linux **50 von 50 Node-Tests** sowie im Chromium-Nachtest **4 von 4 Übertragungsfällen** und **4 von 4 PWA-Fällen**. Dazu gehörten kontrollierte WSL-Argumente, Fehler bei der WSL-Ausführung und eine ISO-Einzelaktion mit kontrolliertem gphoto2-Prozess. Eine Prüfung mit dem veröffentlichten ILCE-6400-Konfigurationsdump ergab Modus M, Istwert ISO 1250 und die angebotene Wahl ISO 100. Der [Windows-Workflow](../.github/workflows/windows-usb.yml) startet den Dienst über die CMD-Datei und öffnet eine Sitzung. Das Ergebnis auf dem Windows-Runner ist gesondert zu prüfen.

## Veröffentlichung

Am 25. November 2026 bestätigte GitHub den Fast-Forward von `fb99192` auf den [Funktionscommit 3449a1f](https://github.com/frnkrm/sonya6400/commit/3449a1f2819b8b1b97279861746efd06050038bf). `git ls-remote origin refs/heads/main` bestätigte den Commit auf `main`.

Der zugehörige Netlify-Deploy und die ausgelieferte Fassung sind offen (C-08/OPS-01). Beim Zugriff auf `sonyalpha6400.frnkrm.com` und beim Abruf des Commitstatus über `api.github.com` antwortete der Cloud-Proxy auch nach dem Push mit HTTP 403. Für die Live-Abnahme im Netlify-Deploy den veröffentlichten Git-Commit prüfen, die Startseite mit der Marke `app-release=v12` laden und unter **Kameraverbindung & Profil** eine Empfehlung exportieren. [Produktionsseite](https://sonyalpha6400.frnkrm.com/)
