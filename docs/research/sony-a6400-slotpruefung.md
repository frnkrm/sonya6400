# Sony α6400 · Welche Einstellungen kommen aus dem Slot?

Online geprüft am 30. November 2026 für die **ILCE-6400**, Fotoaufnahme mit den neun Sony-E-Objektivprofilen des Projekts. Der Vergleich beginnt beim [Projektstand v14](https://github.com/frnkrm/sonya6400/tree/25a5594e375894191ae4f7c69388ac293b643008). Die bereits geprüften Werkzeuge und Landschaftsregeln sind in der [Fachreferenz](sony-a6400-kamera-objektive.md) dokumentiert.

Die Umsetzung und offenen Arbeitsschritte stehen in [Plan 005](../plans/005-slot-refactoring.md).

## Speicher und Abruf

Die α6400 hat **drei interne Plätze (1, 2, 3) und vier Kartenplätze (M1 bis M4)**. Am Moduswahlrad **MR** einstellen, die Nummer links/rechts am Einstellrad auswählen und die Mitte drücken. Zum Einrichten die Aufnahmeparameter einstellen und über **MENU → Kameraeinstlg.1 → Speicher → Nummer** registrieren. Erneutes Registrieren auf derselben Nummer ersetzt die dort abgelegte Fassung. [Sony-Modellhilfe](https://helpguide.sony.net/ilc/1810/v1/de/contents/TP0002242297.html) · [Sony-Anleitung zum Abruf](https://helpguide.sony.net/ilc/1810/v1/de/contents/TP0002242432.html)

Für einen Kartenplatz muss die Karte mit der entsprechenden Einrichtung eingelegt sein. Beim Formatieren dieser Karte gehen M1 bis M4 verloren. Über die Abrufansicht lassen sich die gespeicherten Werte vor Ort ansehen. [Sony-Support zu Abruf, Kartenwechsel und Formatierung](https://www.sony.de/electronics/support/e-mount-body-ilce-6000-series/ilce-6400/articles/00203863)

**Was lässt sich bestätigen?** Sony nennt Aufnahmemodus, Blende und Verschlusszeit. Die Modellhilfe verweist für weitere registrierbare Posten auf das Kameramenü. Für eine belastbare persönliche Bestätigung den eingerichteten Platz erneut abrufen und insbesondere Auto-ISO-Grenzen, ISO AUTO Min. VS, Fokusfeld, Bildfolge, EV, Weißabgleich, Dateiformat und gegebenenfalls SteadyShot mit der Vorlage vergleichen. Objektiv, mechanische Schalter, Stativ und tatsächliche Zoomstellung hängen vom Aufbau ab. [Sony-Modellhilfe](https://helpguide.sony.net/ilc/1810/v1/de/contents/TP0002242297.html) · [Sony-Support](https://www.sony.de/electronics/support/e-mount-body-ilce-6000-series/ilce-6400/articles/00203863)

Im Ausgangsprojekt sind fünf Vorschläge hinterlegt. **1** ist für Straße, **2** für Porträt, **3** für Raumlicht/Nachtporträt, **M1** für Gruppen, **M2** für City Lights vorgesehen. Alte Einrichtungs-Häkchen speichern weder die damals angezeigten Einzelwerte noch das verwendete Objektiv. Beim bisherigen USB-Gerätetest wurden einzelne Einstellungen zurückgelesen. Der MR-Abruf H-07 ist offen. Die Web-App kann sich eine Bestätigung am Gerät merken. Nach einem Kartenwechsel oder einer Änderung der gespeicherten Belegung muss die Bestätigung wieder zur verwendeten Vorlage passen. [Ausgangsoberfläche mit fünf Vorschlägen](https://github.com/frnkrm/sonya6400/blob/25a5594e375894191ae4f7c69388ac293b643008/index.html#L499-L527) · [Hardwareprotokoll H-03 und H-07](../plans/003-kameraverbindung-und-presettransfer.md#hardwareprotokoll)

## Abgleich der sieben Grundprofile

Die Tabelle zeigt die Referenz mit dem **Tamron B070 bei 17 mm** und der jeweiligen Grundeinstellung. Sie dient als überprüfbares Beispiel für den Vergleich mit einer eingerichteten Kamera. Mit einer anderen Optik können sich Blende und Zeitvorschlag ändern. Die Zahlen sind fotografische Startwerte. Sony belegt die verfügbaren Funktionen und Bereiche. Den passenden Wert für das konkrete Motiv zeigt das Probebild. Die Tabellenwerte wurden mit den Ausgaben für alle sieben Plätze abgeglichen. [Slot-Regeln](../../slot-guide.js)

| Platz und Motiv | Modus und Blende | Zeit | Auto ISO | EV | Fokus und Bildfolge |
| --- | --- | --- | --- | --- | --- |
| 1 · Straße und Alltag | A · f/4 | Schwelle 1/250 s | 100–1.600 | −0,3 | AF-C, Tracking-Zone, Serie Mid |
| 2 · Porträt und Mode | A · f/2,8 | Schwelle 1/125 s | 100–1.600 | 0 | AF-C, Tracking mit Flexible Spot M, Augenpriorität Mensch, Serie Lo |
| 3 · Innenraum und Nachtporträt | M · f/2,8 | fest 1/60 s | 100–6.400 | 0 | AF-C, Tracking mit Flexible Spot M, Augenpriorität Mensch, Serie Lo |
| M1 · Gruppe | A · f/5,6 | Schwelle 1/125 s | 100–1.600 | 0 | AF-C, Zone, Serie Mid |
| M2 · Neon und Stadtlicht | M · f/2,8 | fest 1/125 s | 100–3.200 | −0,7 | AF-C, Flexible Spot M, Serie Mid |
| M3 · Landschaft, Architektur und Produkt | A · f/8 | Schwelle 1/125 s | 100–3.200 | 0 | AF-S, Flexible Spot M, Einzelbild |
| M4 · Sport und Aktion | M · f/2,8 | fest 1/1000 s | 100–6.400 | 0 | AF-C, Tracking-Zone, Serie Mid |

- **A und M.** In A stellt die Kamera die Belichtungszeit ein. Mit Auto ISO gibt die Min.-VS-Schwelle an, ab wann die Kamera die Empfindlichkeit erhöht. An der ISO-Obergrenze darf sie länger belichten. Bei A und fester ISO 100 auf dem Stativ entfällt diese Schwelle. In M sind Zeit und Blende vorgegeben, Auto ISO gleicht die Helligkeit innerhalb seiner Grenzen aus. 1/500 s als Ausweichwert für Sport bei weniger Licht lässt mehr Bewegung im Bild zu. Der normale Zeitbereich für Fotos beträgt 30 s bis 1/4000 s, dazu kommt BULB. [Sony A](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002264645.html) · [Sony Min. VS](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002264687.html) · [Sony M](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002264646.html) · [Gehäusedaten](https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6400/specifications)
- **ISO und Korrektur.** Sony führt für Fotos ISO 100–32.000 sowie einen erweiterten Bereich bis 102.400 auf. Für Auto ISO sind Ober- und Untergrenze einstellbar. Der frühere Projektversuch bestätigte 12.800 als gewählte Obergrenze im Kameramenü. −0,3 und −0,7 EV setzen die Belichtungsstufe 0,3 EV voraus. In M steht Belichtungskorrektur bei Auto ISO zur Verfügung. Bei fester ISO in M erfolgt die Korrektur über Zeit, Blende oder ISO. [Sony ISO](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002264686.html) · [EV-Schrittweite](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002241218.html) · [Belichtungskorrektur](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002264676.html) · [Hardwareprotokoll H-03](../plans/003-kameraverbindung-und-presettransfer.md#hardwareprotokoll)
- **Fokus.** AF-S eignet sich für ruhende, AF-C für bewegte Motive. Das Tracking-Fokusfeld erfordert AF-C. Bei Motiverkennung „Tier“ sperrt die α6400 dieses Fokusfeld. Für Porträts lassen sich Gesichts-/Augenpriorität und „Mensch“ einrichten. In einer Gruppe nach dem Probebild die hintere Reihe vergrößern. Die passende Blende hängt auch von Abstand, Brennweite und Staffelung ab. [Fokusmodus](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002273481.html) · [Fokusfeld](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002264665.html) · [Gesichts-/Augen-AF](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002280329.html)
- **Bildfolge und Farbe.** Die Kamera unterstützt Einzelbild, Serie Lo/Mid und den 2-s-Selbstauslöser. Automatischer Weißabgleich ist ein praktikabler gemeinsamer Startwert. Bei direkter JPEG-Ausgabe die Lichtstimmung am Bild beurteilen. [Bildfolge und Kameradaten](https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6400/specifications) · [Serienbild](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002264680.html) · [Selbstauslöser](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002241223.html) · [Weißabgleich](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002264690.html)

## Objektivwerte

Die Spalten für offene und geschlossene Blende geben bei variablen Zooms die Werte an beiden Enden an. Die im Projekt verwendeten Brennweiten, Öffnungen, Filtergewinde und Naheinstellgrenzen stimmen für die aufgeführten Modelle mit den Herstellerdaten überein.

| Objektiv, Sony E | Offen | Geschlossen | Naheinstellgrenze | Filter | Stabilisierung | Datenblatt |
| --- | --- | --- | --- | --- | --- | --- |
| Tamron B070 · 17–70 mm | f/2,8 | f/22 | 0,19–0,39 m | 67 mm | VC | [Tamron](https://www.tamron.com/global/consumer/lenses/b070/spec.html) |
| Sony SEL50F18 · 50 mm | f/1,8 | f/22 | 0,39 m | 49 mm | OSS | [Sony](https://www.sony.co.uk/electronics/camera-lenses/sel50f18/specifications) |
| Sony SEL55210 · 55–210 mm | f/4,5–6,3 | f/22–32 | 1,00 m | 49 mm | OSS | [Sony](https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel55210/specifications) |
| Sony SELP1650 · 16–50 mm, erste Generation | f/3,5–5,6 | f/22–36 | 0,25–0,30 m | 40,5 mm | OSS | [Sony](https://www.sony.co.uk/electronics/camera-lenses/selp1650/specifications) |
| Sony SEL18135 · 18–135 mm | f/3,5–5,6 | f/22–36 | 0,45 m | 55 mm | OSS | [Sony](https://www.sony.co.uk/electronics/camera-lenses/sel18135/specifications) |
| Sigma C021 · 18–50 mm | f/2,8 | f/22 | 0,121–0,30 m | 55 mm | ohne OS | [Sigma](https://www.sigma-global.com/en/lenses/c021_18_50_28/) |
| Sigma C017 · 16 mm | f/1,4 | f/16 | 0,25 m | 67 mm | ohne OS | [Sigma](https://www.sigma-global.com/en/lenses/c017_16_14/) |
| Sigma C016 · 30 mm | f/1,4 | f/16 | 0,30 m | 52 mm | ohne OS | [Sigma](https://www.sigma-global.com/en/lenses/c016_30_14/) |
| Sigma C018 · 56 mm | f/1,4 | f/16 | 0,50 m | 55 mm | ohne OS | [Sigma](https://www.sigma-global.com/en/lenses/c018_56_14/) |

Für Zwischenbrennweiten der drei variablen Sony-Zooms veröffentlichen die verlinkten Datenblätter keine vollständige Offenblendenkurve. Die Empfehlung verwendet dort die sicher verfügbare Tele-Offenblende, etwa f/6,3 beim 55–210 mm. Die angezeigte Kamera kann am gewählten Zoompunkt eine größere Öffnung zulassen.

Die α6400 hat keine Stabilisierung am Sensor. Sony empfiehlt SteadyShot am festen Stativ auszuschalten. Tamron steuert VC beim B070 über das Kameramenü. Für die vier Sigma-Profile entfällt ein entsprechender Handgriff. Optische Stabilisierung gleicht Kamerabewegung aus. Ein sich bewegender Mensch braucht weiterhin eine passende Zeit. [Sony-Gehäusedaten](https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6400/specifications) · [Sony SteadyShot](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002273522.html) · [Tamron B070, Bedienungsanleitung](https://s3-ap-northeast-1.amazonaws.com/tamron-docs/consumer/support/download/inst/b070/b070x_inst_2312_de.pdf)

## Abnahme am eigenen Gerät

1. Einen bereits verwendeten internen Platz aufrufen und seine angezeigten Einzelwerte mit der Vorlage vergleichen. Passende Werte im Browser bestätigen. Bestehende Belegungen lassen sich auf diese Weise prüfen, ohne sie zu überschreiben.
2. An einem bekannten Kartenplatz mit seiner eingerichteten Karte denselben Vergleich durchführen. Besonders ISO-Obergrenze, Min. VS und Fokusfeld protokollieren. Bei einer anderen Karte den dortigen Stand separat berücksichtigen.
3. Eine Variante mit genau einer geänderten Einstellung wählen, z. B. eine kürzere feste Zeit. Prüfen, dass nur die erforderliche Abweichung erscheint und die Grundvariante nach erneutem MR-Abruf wieder passt.
4. Eine Aufnahme mit Bewegung und eine mit ruhigem Motiv vergrößert kontrollieren. Für die Bewertung von Bewegungsunschärfe, Rauschen und Schärfentiefe werden echte Probebilder benötigt.

Für dieses Arbeitspaket liegen die Online-Prüfung und das frühere USB-Messprotokoll vor. Der neue Vergleich mit den sieben tatsächlich eingerichteten Speicherplätzen und der Praxistest mit Fotos sind offen.
