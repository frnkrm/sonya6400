# Entwicklungsauftrag: Fachliche & strukturelle Überarbeitung von `sonya6400`

## 1. Kontext & Ziel
Überarbeite die deutschsprachige, mobil und offline nutzbare Web-App `sonya6400` (Kamera-Spickzettel für die Sony α6400 / ILCE-6400) auf Basis von Commit `777d2f8`.
Ziel ist ein schneller, widerspruchsfreier Praxis-Ablauf beim Fotografieren:
1. Motiv sehen → passenden Speicherplatz (`MR`) auf dem Smartphone erkennen → an der Kamera abrufen.
2. Wenn der bestätigte Slot passt: **null zusätzliche Einstellschritte**.
3. Wenn eine Anpassung nötig ist: maximal **2–3 verständliche Alltagsvarianten** pro Slot mit exakter Angabe, welcher einzelne Wert geändert wird.
4. Wenn nach dem ersten Foto ein Problem auftritt (zu hell, verwischt, unscharf, Farbstich, Streifen): auf einer eigenen Seite **„Tipps & Tricks“** innerhalb weniger Sekunden die erste sinnvolle Gegenmaßnahme finden.

## 2. Pflichtschritt vor jeder Codeänderung: Bestandsprüfung in `777d2f8`
Prüfe zuerst im Repository den Stand `777d2f8` (insbesondere `slot-guide.js`, `camera.js`, `legacy.js`, `lens-catalog.js`, `photo-tools.js`, `transfer-profile.js` sowie `docs/plans/` und `docs/research/`).
- Dokumentiere die vorgefundenen LocalStorage-Keys, bestehenden Slot-IDs, URL-Parameter und tatsächlich unterstützten JSON-/USB-Transferfelder in `transfer-profile.js`.
- Erfinde keine nicht unterstützten Hardware- oder Transfer-Funktionen. Halte offene Hardware-Prüfpunkte als explizite Prüfhinweise im UI erkennbar.

## 3. Verbindliche Slot-Architektur (4 Slots + 2 frei)
Ersetze die bisherige Slot-Struktur durch genau **4 belegte Speicherplätze** passend zur Speicherarchitektur der Sony ILCE-6400 (`MR` am Moduswahlrad → *Abruf (Kameraeinst.)*):

1. **Slot `1` (Interner Speicher): `Alltag & Menschen`**
   - **Gespeicherte Basis:** Modus `A`, Blende `f/2.8` (bzw. größte Offenblende des aktiven Objektivs), `ISO AUTO` (`100–3200`), `ISO AUTO Min. VS` `1/250 s`, Belichtungskorrektur `±0.0 EV`, Messmodus `Mehrfeld`, Fokusmodus `AF-C`, Fokusfeld `Erweit. Flexible Spot: M`, `Ges./Aug.AF-Einst.: Ein` (`Mensch`), Bildfolgemodus `Serienaufn.: Lo`, `SteadyShot: Ein`, Weißabgleich `Auto` (`Standard`), Dateiformat `RAW & JPEG`, `Geräuschl. Aufn.: Aus` (`e-Vorhang Verschl.: Ein`).
   - **Normalfall:** Einzelperson, Porträt, Paare, ruhige Straße bei Tageslicht.
   - **Varianten (max. 3):**
     - *Gruppe (2+ Personen):* Blende auf `f/5.6` schließen.
     - *Spontane Straße / wechselnde Motive:* `C1` drücken → Fokusfeld auf `Zone` oder `Breit`.
     - *Heller Hintergrund / Gegenlicht:* Belichtungskorrektur auf `+0.7 EV` bis `+1.0 EV`.
   - **Grenzfall:** In dunklen Innenräumen stößt ISO an `3200` → Wechsel auf Slot `M1`.

2. **Slot `2` (Interner Speicher): `Action & Bewegung`**
   - **Gespeicherte Basis:** Modus `S`, Verschlusszeit `1/1000 s` (fest), Blende automatisch (Offenblende), `ISO AUTO` (`100–6400`), Belichtungskorrektur `±0.0 EV`, Messmodus `Mehrfeld`, Fokusmodus `AF-C`, Fokusfeld `Tracking: Erw. Flex. Spot M`, `Ges./Aug.AF-Einst.: Ein` (`Mensch`), Bildfolgemodus `Serienaufn.: Hi`, `SteadyShot: Ein`, Weißabgleich `Auto`, Dateiformat `RAW & JPEG`, `Geräuschl. Aufn.: Aus`.
   - **Normalfall:** Rennende Kinder, Sport, Tiere, Fahrzeuge bei gutem Licht.
   - **Varianten (max. 3):**
     - *Haustiere / Vögel:* `C2` drücken → Motiverkennung auf `Tier` (`AF-C` aktiv lassen).
     - *Extrem schnelle Bewegung:* Hinteres Einstellrad auf `1/2000 s`.
     - *Großes, schnelles Motiv erfassen:* `C1` drücken → Fokusfeld auf `Tracking: Zone`.
   - **Grenzfall:** Bei wenig Licht erreicht ISO `6400` und die Blende blinkt → Zeit auf `1/500 s` verlängern.

3. **Slot `M1` (SD-Karte): `Nacht & Innenraum`**
   - **Gespeicherte Basis:** Modus `A`, größte Offenblende, `ISO AUTO` (`100–6400`), `ISO AUTO Min. VS` `1/125 s`, Belichtungskorrektur `±0.0 EV`, Messmodus `Lichter`, Fokusmodus `AF-C`, Fokusfeld `Erweit. Flexible Spot: M`, `Ges./Aug.AF-Einst.: Ein` (`Mensch`), Bildfolgemodus `Einzelaufnahme`, `SteadyShot: Ein`, Weißabgleich `Auto`, Dateiformat `RAW & JPEG`, `Geräuschl. Aufn.: Aus` (verhindert LED-Banding).
   - **Normalfall:** Stadt bei Nacht, Leuchtreklame, Innenräume ohne Blitz.
   - **Varianten (max. 3):**
     - *Gesicht im dunklen Raum (ohne Leuchtreklame):* Im `Fn`-Menü Messmodus auf `Mehrfeld` wechseln.
     - *Sehr dunkle Szene ohne Bewegung:* Im `Fn`-Menü `ISO AUTO Min. VS` auf `1/30 s` senken.
     - *Starker Gelbstich unter Kunstlicht:* Im `Fn`-Menü Weißabgleich auf `Kunstlicht` stellen.
   - **Grenzfall:** Unter `1/60 s` bei `ISO 6400` Verwacklungsgefahr → lichtstärkere Festbrennweite nutzen oder auf Stativ + Slot `M2` wechseln.

4. **Slot `M2` (SD-Karte): `Landschaft & Stativ`**
   - **Gespeicherte Basis:** Modus `A`, Blende `f/8`, `ISO` `100` (fest, kein Auto-ISO), Belichtungskorrektur `±0.0 EV`, Messmodus `Mehrfeld`, Fokusmodus `AF-S`, Fokusfeld `Flexible Spot: M`, `Ges./Aug.AF-Einst.: Aus`, Bildfolgemodus `Selbstauslöser: 2 Sek.`, `SteadyShot: Aus`, Weißabgleich `Tageslicht`, Dateiformat `RAW` (oder `RAW & JPEG`), `Geräuschl. Aufn.: Ein`.
   - **Normalfall:** Landschaft, Architektur, Produkte, Langzeitbelichtung vom Stativ/fester Auflage.
   - **Varianten (max. 3):**
     - *Heller Nebel oder Schnee mit Zeichnung:* Belichtungskorrektur auf `+0.7 EV` bis `+1.0 EV`.
     - *Gegenlicht / Sonnenuntergang:* Belichtungskorrektur auf `-0.7 EV`.
     - *Ohne Stativ aus der Hand:* Im `Fn`-Menü `SteadyShot: Ein` und `ISO AUTO (100–1600)` aktivieren.
   - **Grenzfall:** Bei Wind/Bewegung im Motiv `ISO` auf `400–800` erhöhen, um Belichtungszeit zu verkürzen.

5. **Slots `M3` & `M4` (SD-Karte):** Bewusst als `Frei` kennzeichnen. Bei `M1` und `M2` sichtbar hinweisen, dass SD-Karten-Slots bei Kartenwechsel oder Formatieren in der Kamera neu gespeichert/geladen werden müssen.

## 4. Vier-Status-Anzeige & Objektivabhängigkeit
- Implementiere für jeden angezeigten Einstellungswert genau einen von vier Status-Markern:
  1. `Einmal einrichten`
  2. `Nach dem Abruf bereit`
  3. `Diesen Wert ändern` (nur bei aktiver Variante; darf den gespeicherten Bestätigungsstatus des Basis-Slots **nicht** überschreiben!)
  4. `Am Kameradisplay prüfen` (für variable Offenblenden bei Zooms, physische OSS-Schalter am Objektiv und SD-Karten-Status)
- Verknüpfe `lens-catalog.js` mit der zentralen Regel-Engine:
  - Wenn ein Objektiv eine kleinere maximale Offenblende hat als im Slot vorgeschlagen (z. B. `SELP1650` mit `f/3.5–5.6` oder `SEL55210` mit `f/4.5–6.3` gegenüber `f/2.8`), berechne und zeige automatisch den real erreichbaren Blendenwert plus Hinweis `Am Kameradisplay prüfen`.
  - Weise bei Telebrennweiten (z. B. `210 mm`) darauf hin, wenn `1/250 s` unterhalb der Brennweitenregel `1 / (Brennweite × 1,5)` liegt.

## 5. Eigene Seite „Tipps & Tricks“ & Bereinigung bestehender Bereiche
- Erstelle eine eigenständige, offlinefähige Hauptseite **„Tipps & Tricks“**, geordnet nach sichtbaren Bildproblemen, mit kontextsensitiven Sprunglinks aus jedem Slot heraus.
- Jede Karte beantwortet kompakt in maximal 4 Blöcken: **Was sehe ich?**, **Kurzcheck (Ursache unterscheiden)**, **Als Erstes ändern (wo an der α6400)**, **Woran ich merke, dass es hilft**, plus eingeklapptem **`Mehr erfahren`**.
- Implementiere mindestens diese 9 Symptomkarten:
  1. *Das Bild ist zu hell (Nebel/Schnee vs. ausgebrannter Himmel)* (`-0.7 EV` bei ausgebranntem Himmel vs. `+0.7 EV` bei grauem Nebel/Schnee mit erhaltener Zeichnung)
  2. *Das Gesicht ist im Gegenlicht zu dunkel* (`+0.7` bis `+1.3 EV` oder `Spot`-Messung auf Gesicht)
  3. *Leuchtreklame oder Scheinwerfer sind komplett weiß* (`Lichter`-Messung bzw. `-1.0 EV`)
  4. *Das Bild ist verwischt (Kamerawackler vs. schnelle Person)* (Hintergrund prüfen: `SteadyShot` & Brennweitenzeit vs. `1/500–1/1000 s` / Slot `2`)
  5. *Der Hintergrund ist scharf, das Gesicht nicht* (`C1` → `Flexible Spot` auf Auge, `AF-C`, Augen-AF)
  6. *Bei einer Gruppe ist die hintere Reihe unscharf* (Blende auf `f/5.6–f/8` schließen, vorderes Drittel fokussieren)
  7. *Unter Raumlicht oder LEDs sehe ich Streifen* (`Geräuschl. Aufn.: Aus` / mechanischer Verschluss + `1/50` oder `1/100 s`)
  8. *Das Bild ist stark verrauscht / körnig* (Blende öffnen, Verschlusszeit nicht unnötig kurz wie `1/1000 s` in ruhiger Szene wählen)
  9. *Das Bild hat einen Farbstich* (`Fn` → `Weißabgleich` passend zur Lichtquelle; `RAW`-Hinweis)
- **Umbau übriger Bereiche:**
  - Alten Bereich `Wissen` auflösen und Inhalte in `Tipps & Tricks` (`Mehr erfahren`) integrieren.
  - `Lightroom-Hinweise` als kompakten Anhang *„Nach dem Import (Lightroom)“* ans Ende von `Tipps & Tricks` verschieben.
  - `Tasten- & Fn-Belegung` auf die ILCE-6400 fokussieren (kein AF-Joystick; `C1` Fokusfeld, `C2` Motiverkennung, kompaktes 12er-Fn-Menü).
  - `Fotowerkzeuge` (`photo-tools.js`) auf praxistaugliche Schnellchecks (Schärfentiefe Gruppe, Mindestverschlusszeit) verschlanken.
  - USB-/Smartphone-Hinweise korrigieren: Micro-USB (USB 2.0) mit Einstellung `Massenspeicher` für Dateizugriff; *Imaging Edge Mobile* (nicht *Creators' App*) für Smartphone-Kopplung.

## 6. Technische Architektur & Abnahmekriterien
- **Single Source of Truth:** Extrahiere Kameradaten, Slots, Objektivregeln und Symptom-Zuordnungen in ein reines, DOM-freies ES-Modul (`camera-rules.js`), damit `Slot-Ansicht`, `Kompass`, `Tipps`, `Share-Links`, `PNG-Export` und eine künftige native App dieselbe Logik nutzen.
- **Migration (`legacy.js`):** Alte URL-Parameter und gespeicherte Bestätigungen/Objektive im LocalStorage müssen ohne Datenverlust auf die neue 4-Slot-Struktur migriert werden.
- **Mobile & PWA:** Große Touch-Ziele, vollständige Offline-Fähigkeit per Service Worker mit sauberem Update-Hinweis, Tastaturbedienbarkeit und Lesbarkeit bei vergrößerter Systemschrift.
- **Tests:**
  - Unit-Tests für `camera-rules.js` (Blendenklemmung bei Zoomobjektiven, Konsistenz zwischen Slot/Kompass/Share-URL/PNG, `legacy.js`-Migration).
  - Browser-/E2E-Tests für Slot-Abruf, Varianten-Umschaltung ohne Überschreiben des Bestätigungsstatus, Offline-Betrieb und Navigation in `Tipps & Tricks`.
