# Plan 004 — Schnellfoto-Tab

## Eckdaten

- **Status:** Erledigt. Lokal im Browser geprüft.
- **Erstellt / umgesetzt:** 30. November 2026
- **Roadmap-Punkt:** Q-01 bis Q-05 in der [Roadmap](../ROADMAP.md)
- **Ausgangscommit:** `15968bbe2067a1d3fb8968d605cdc34bed51a68e`

## Problem und Ziel

Der [Kompass](../../index.html) bietet sechs Schnellstarts, verlangt danach aber die Arbeit mit Motiv, Licht, Bewegung, Look und gegebenenfalls Objektiv sowie den Blick auf eine ausführliche Bedienfolge. Die [Slots](../../index.html) sind für gespeicherte Einstellungen gedacht. Für ein spontanes Foto fehlt eine kurze, direkt am Moduswahlrad umsetzbare Empfehlung.

Ein eigener Tab **Schnellfoto** soll nach der Wahl eines Aufnahmeziels sofort den Kameramodus, höchstens eine vorrangige Einstellung und einen knappen Kontrollhinweis zeigen. Er wird als Spickzettel gelesen. Die Website stellt dabei keine Kamerawerte ein. Die Auswahl verlangt weder Profil noch Bag, Speicherplatz, USB-Verbindung oder den manuellen Modus.

## Fachliche Prüfung

Das Vorhaben ist sinnvoll, wenn die Empfehlungen als **Startpunkte** erkennbar bleiben. Die α6400 bietet mit AUTO, A und S passende Wege für wenig Bedienaufwand. Die Beispiele des Nutzers lassen sich so präzisieren:

- **Landschaft in AUTO** ist der schnellste Einstieg für einen Schnappschuss. AUTO entscheidet selbst über die Belichtung. Eine scharfe Landschaft vom nahen Vordergrund bis zum Horizont ist dadurch nicht zugesichert. Für dieses Ziel ist A mit etwa f/8 geeigneter. Die vorhandene [Fachreferenz](../research/sony-a6400-kamera-objektive.md#ein-einfacher-einstieg-für-berge-und-bäume) behandelt f/8 als Startwert.
- **Porträt in S** passt, wenn ein Mensch sich bewegt und eine kurze Zeit Vorrang hat. 1/250 s ist ein einfacher Startwert für gehende Personen. Die Kamera wählt die Blende, weshalb der Hintergrund nicht gezielt unscharf wird. Für ein ruhiges Porträt mit unscharfem Hintergrund passt **A** mit einer kleinen verfügbaren Blendenzahl besser.
- **Produkt in A** erlaubt eine bewusst gewählte Schärfentiefe. f/8 ist ein Startwert für ein ruhendes, ausreichend beleuchtetes Produkt. Bei wenig Licht kann die automatisch gewählte Zeit aus der Hand zu lang werden. Dann helfen mehr Licht oder ein abgestützter Stand. Sehr kleine Produkte können zusätzliche Schärfentiefe verlangen.

Eine kurze Zeit in S bleibt vorgegeben, auch wenn zu wenig Licht für eine passende Belichtung vorhanden ist. Bei A mit Auto ISO ist „ISO AUTO Min. VS“ nur eine Umschaltschwelle und keine garantierte kürzeste Zeit. [Sony-Hilfe zu ISO AUTO Min. SS](https://helpguide.sony.net/ilc/1810/v1/en/contents/TP0002264687.html) · [Fachreferenz zu Zeit und Modus](../research/sony-a6400-kamera-objektive.md#regeln-die-daraus-folgen)

## Konzept der Ansicht

Ein neuer Navigationseintrag öffnet eine eigene Seite innerhalb der bestehenden Tab-Navigation. Alle Ziele sind auf einen Blick als Schaltflächen oder kurze Karten erreichbar. Nach Antippen steht oben eine Anweisung in der Form **„Wahlrad: S · Zeit: 1/250 s“**. Darunter folgt genau ein Satz zur Kontrolle. Die anderen Ziele bleiben direkt erreichbar. Die Ansicht soll auf schmalen Mobilbildschirmen ohne horizontales Scrollen funktionieren und per Tastatur bedienbar sein.

Die vorhandene feste Navigation verteilte fünf Schaltflächen gleichmäßig. Bei höchstens 360 Pixeln Breite stehen die sechs Einträge nun in zwei Reihen mit je drei Schaltflächen. So bleiben Beschriftungen und Touch-Flächen bei 320 Pixeln lesbar.

| Ziel | Modus | Einzige vorrangige Einstellung | Kurzer Kontrollhinweis |
| --- | --- | --- | --- |
| Landschaft als Schnappschuss | AUTO | Keine | Fokus auf die Landschaft legen und Bild prüfen. |
| Bewegtes Porträt | S | 1/250 s als Startwert | Helligkeit und Bewegungsschärfe am Foto prüfen. |
| Ruhiges Porträt mit unscharfem Hintergrund | A | Kleine am Objektiv verfügbare Blendenzahl | Auf das Auge fokussieren und die Schärfe prüfen. |
| Ruhendes Produkt | A | f/8 als Startwert | Wichtige Produktteile auf Schärfe und Verwacklung prüfen. |
| Gruppe | A | f/5,6 als Startwert | Fokus und Schärfe der vorderen und hinteren Personen prüfen. |

Die Zahlen sind fotografische Faustregeln für die ersten Aufnahmen, keine kameraseitig garantierten Ergebnisse. Die Karten setzen voraus, dass die Kamera bereits für die persönliche Nutzung vorbereitet ist, insbesondere mit sinnvoller ISO-Einstellung und funktionierendem Autofokus. Falls die Kamera auf feste ISO oder manuellen Fokus gestellt ist, kann mehr als ein Handgriff nötig sein. Diese Voraussetzung erscheint als **ein** knapper Hinweis im Tab; sie wird nicht als weitere Auswahl abgefragt. Für eine komplizierte Szene kann ein Link zum Kompass führen, ohne dessen Auswahl zu verändern.

Der Tab verwendet statische, geprüfte Texte. Für diese fünf Ziele wird keine neue Motivberechnung und keine Objektivliste benötigt. Die Empfehlungen sollen keine präzisen Blendenwerte versprechen, die das angesetzte Objektiv nicht anbietet. Ein Produkt wird als neues Schnellfoto-Ziel beschrieben, ohne es als neues Kompass-Motiv auszugeben.

## Umfang und technische Einordnung

- **Q-01:** Eigenen Tab und Navigationseintrag ergänzen. Bestehende Tabs, Inhalte und Funktionen erhalten.
- **Q-02:** Die fünf Zielkarten und jeweils eine vorrangige Kameraeinstellung sowie einen Kontrollsatz bereitstellen.
- **Q-03:** AUTO, A und S sowie die Grenzen bei Bewegung, Schärfentiefe und wenig Licht korrekt beschreiben.
- **Q-04:** Tabzustand, Tastaturfokus, Mobilansicht und Offline-Nutzung mit dem vorhandenen Navigationsmuster abgleichen.
- **Q-05:** Gezielt prüfen und dokumentieren, einschließlich bestehender Tab-Navigation und alter gespeicherter Werte.

Betroffen sind [index.html](../../index.html) für Navigation, Tab und Zielwahl sowie [sw.js](../../sw.js) für die Versionsmarke. Die bestehende Speicherung `tab` akzeptiert den neuen Wert und liest weiterhin alte Werte von `t1` bis `t5`. Das `#s=`-Format beschreibt Kompass-Einstellungen und bleibt für diesen Spickzettel unverändert. Die fünf festen Empfehlungen brauchen keine Änderung der Regelmodule, Slots oder USB-Übertragung. Eine zusätzliche Anwendungsdatei wurde nicht benötigt.

## Umsetzungsschritte

1. Navigation und neuen Tab mit den fünf Zielkarten und knappen Texten ergänzen. Die Standardansicht des neuen Tabs soll sofort eine nutzbare Empfehlung zeigen.
2. Wahl und Anzeige der Karten mit sichtbarem Fokus und Tastaturbedienung umsetzen. Die bisherige Tab-Speicherung einschließlich ungültiger oder alter Werte prüfen.
3. Fachtexte mit AUTO, A und S auf der α6400 abgleichen. Zeiten und Blenden als Startwerte kennzeichnen und die Voraussetzungen knapp anzeigen.
4. Mobilansicht, Offline-Start und Wechsel zwischen allen Tabs prüfen. Bei Runtime-Änderungen `app-release` und Service-Worker-Version gemeinsam erhöhen.
5. Tatsächliche Prüfergebnisse und Implementierungsstand in Plan, Roadmap, Status und bei Bedarf Changelog festhalten.

## Abnahme

| Fall | Aktion | Erwartetes Ergebnis | Stand |
| --- | --- | --- | --- |
| Q-01 | Schnellfoto über die Navigation öffnen | Eigener Tab ist erreichbar und zeigt direkt eine Empfehlung | lokal bestanden |
| Q-02 | Jedes der fünf Ziele wählen | Modus, höchstens ein vorrangiger Wert und ein kurzer Kontrollhinweis erscheinen | lokal bestanden |
| Q-03 | Bewegtes und ruhiges Porträt vergleichen | S steuert die Zeit, A die Blende; die Grenzen werden korrekt benannt | lokal bestanden |
| Q-04 | Mit Tastatur und 320-Pixel-Mobilbildschirm bedienen; Seite offline neu öffnen | Sechs Navigationsziele bleiben lesbar und berührbar; Auswahl, Fokus und Inhalte bleiben erreichbar | lokal bestanden |
| Q-05 | Alte `tab`-Werte und alle bisherigen Tabs öffnen | Vorhandene Navigation, gespeicherte Auswahl und Funktionen arbeiten weiter | lokal bestanden |

## Ergebnis und Prüfgrenze

Der Tab und die Auswahl stehen in [index.html](../../index.html). Der neue `t6`-Wert läuft über die vorhandene Tab-Speicherung. Die App-Marke und der [Service Worker](../../sw.js) verwenden v13. Die fünf Ziele verändern weder `st` noch das Einstellungslink-Format.

Lokal bestanden drei [Integrationsfälle](../../tests/integration.py) einschließlich der neuen Prüfung für fünf Ziele, Tastatur, 320 Pixel, gespeichertes `t6`, Offline-Neustart und Rückweg zum Kompass. Zusätzlich bestanden 13 [Stabilitätsfälle](../../tests/stability.py) und neun [PWA-Fälle](../../tests/pwa.py) mit älteren Clients. `git diff --check` ergab keine Formatfehler. Ein direkter Abruf der Sony-Hilfe war durch HTTP 403 gesperrt; die fachlichen Startwerte stützen sich auf die vorhandene [Fachreferenz](../research/sony-a6400-kamera-objektive.md). Aufnahmen an einer α6400, echte Mobilgeräte und die Produktionsseite wurden für v13 noch nicht geprüft.
