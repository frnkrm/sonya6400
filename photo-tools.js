// Aufnahmehilfen für die ILCE-6400. Rechner arbeiten in Sekunden und Millimetern.
(function () {
  "use strict";

  const numberFormat = new Intl.NumberFormat("de-DE", { maximumSignificantDigits: 5 });
  const fmt = value => numberFormat.format(value);

  const {decimal, seconds, filterPlan, intervalPlan, hyperfocal, bulbPlan} =
    typeof module === "object" && module.exports ? require("./photo-calculations.js") : globalThis.PhotoCalculations;

  function timerPhase(elapsed, plan) {
    if (elapsed >= plan.total) return "Aufnahmeplan beendet. Prüfe die Bereitschaft der Kamera.";
    if (elapsed >= plan.time) return "Rauschminderung · noch etwa " + fmt(Math.ceil(plan.total - elapsed)) + " s";
    return "Belichtung · noch " + fmt(Math.ceil(plan.time - elapsed)) + " s";
  }

  function showHDR(format, method, autoISO, moving) {
    const warn = moving ? " Bewegte Blätter oder Wasser können Doppelkonturen erzeugen. Vergleiche bei Bewegung eine gut belichtete Einzelaufnahme." : "";
    if (method === "hdr") {
      if (format !== "jpeg") return "Auto HDR erfordert JPEG. Verwende für RAW oder RAW+JPEG eine Belichtungsreihe.";
      return "Auto HDR verrechnet drei Aufnahmen in der Kamera. Halte den Bildausschnitt ruhig und verwende eine passende Belichtungsdifferenz." + warn;
    }
    return "Wähle im Bildfolgemodus eine Serien-Belichtungsreihe. Stell die Auslöseverzögerung in den Reihen-Einstellungen ein. " +
      (autoISO ? "In M mit Auto ISO variiert die ISO." : "In M mit fester ISO variiert die Belichtungszeit.") +
      " Führe die Einzelbilder später bei Bedarf zusammen." + warn;
  }

  function select(id, caption, choices) {
    const options = choices.map(([value, label]) => '<option value="' + value + '">' + label + '</option>').join("");
    return '<div class="pt-field"><label for="pt-' + id + '">' + caption + '</label><select id="pt-' + id + '">' + options + '</select></div>';
  }

  // Zwischenschritte in Sekunden dürfen auch als Bruch eingegeben werden.
  // Kleine Dezimalwerte ohne kamerabedingte Untergrenze haben nur die Grenze > 0.
  const numbers = {
    bulb: {label: "Belichtung (s)", value: "60", min: 1, max: Number.MAX_SAFE_INTEGER / 2000, hint: "Ab 1 s, zum Beispiel 60 s."},
    base: {label: "Zeit ohne Filter (s)", value: "1/125", fraction: true, min: 0, positive: true, hint: "Größer als 0 s, zum Beispiel 1/125 oder 0,008."},
    stops: {label: "ND-Filterstärke (Stufen)", value: "6", min: 0, hint: "Ab 0 Stufen. Ein ND64 entspricht 6 Stufen."},
    target: {label: "Gewünschte Zeit (s)", value: "0,5", fraction: true, min: 0, positive: true, hint: "Mindestens so lang wie die Zeit ohne Filter."},
    delay: {label: "Start nach Tastendruck (s)", value: "1", min: 1, max: 5999, step: 1, hint: "1–5999 s, in ganzen Sekunden."},
    gap: {label: "Abstand der Bildstarts (s)", value: "5", min: 1, max: 60, step: 1, hint: "1–60 s, in ganzen Sekunden."},
    count: {label: "Anzahl der Einzelbilder", value: "120", min: 1, max: 9999, step: 1, hint: "1–9999 Bilder."},
    exposure: {label: "Belichtung je Bild (s)", value: "1/125", fraction: true, min: 1 / 4000, max: 30, hint: "1/4000–30 s, zum Beispiel 1/125 oder 0,008."},
    rate: {label: "Wiedergabe (Bilder/s)", value: "25", min: 0, positive: true, hint: "Größer als 0 Bilder/s."},
    circle: {label: "Schärfetoleranz (mm)", value: "0,02", min: 0, positive: true, hint: "Größer als 0 mm. Als Startwert kannst du 0,02 mm verwenden."}
  };

  function input(id) {
    const {label, value, min, max = Number.MAX_VALUE, step = "any", hint} = numbers[id];
    const name = "pt-" + id;
    return '<div class="pt-field"><label for="' + name + '">' + label + ' (Pflicht)</label>' +
      '<input id="' + name + '" type="text" lang="de" inputmode="' + (step === 1 ? "numeric" : "decimal") +
      '" min="' + min + '" max="' + max + '" step="' + step + '" required autocomplete="off" value="' + value +
      '" aria-describedby="' + name + '-hint ' + name + '-error"><span class="pt-hint" id="' + name + '-hint">' + hint +
      '</span><span class="pt-error" id="' + name + '-error" role="status"></span></div>';
  }

  function check(id, caption) {
    return '<label class="pt-check"><input id="pt-' + id + '" type="checkbox" role="switch"> ' + caption +
      ' <span id="pt-' + id + '-state" aria-hidden="true">Aus</span></label>';
  }

  function output(id) {
    return '<output id="pt-' + id + '" role="status"></output>';
  }

  const panels = [
    ["picture", "Dateiformat und Belichtungsreihe"],
    ["shutter", "Verschluss und BULB-Timer"],
    ["filter", "ND- und Polfilter"],
    ["interval", "Intervall und Zeitraffer"],
    ["depth", "Schärfentiefe und Fokusserie"]
  ];

  function markup() {
    return '<details class="photo-workbench"><summary>Aufnahme planen und Probebild prüfen</summary><div>' +
      select("tool", "Aufnahmehilfe", panels) +
      '<section data-panel="picture">' +
      select("format", "Was möchtest du mit dem Bild machen?", [
        ["raw", "RAW für die Bearbeitung"], ["jpeg", "JPEG direkt verwenden"], ["rawjpeg", "RAW bearbeiten und JPEG direkt nutzen"]
      ]) + output("color") +
      '<p id="pt-bits">Bei lautloser Aufnahme, Serie, BULB und Langzeit-Rauschminderung speichert die α6400 komprimiertes RAW mit 12 Bit statt 14 Bit. Prüfe das Rauschen, wenn du dunkle Stellen stark aufhellst.</p>' +
      select("contrast", "Hoher Motivkontrast", [["single", "Einzelaufnahme"], ["bracket", "Belichtungsreihe für später"], ["hdr", "Auto HDR in der Kamera"]]) +
      '<p class="pt-hint" id="pt-hdr-hint">Auto HDR ist nur für JPEG verfügbar.</p>' +
      '<div id="pt-bracket-iso">' + select("iso", "Für die Belichtungsreihe in M", [["fixed", "Feste ISO"], ["auto", "Auto ISO"]]) + '</div>' +
      '<div id="pt-moving-wrap">' + check("moving", "Bewegung zwischen den Bildern") + '</div>' + output("hdr-result") +
      '</section><section data-panel="shutter">' +
      select("effect", "Was beobachtest du?", [["none", "Verschluss prüfen"], ["bands", "Streifen unter Kunstlicht"], ["rolling", "Schiefe Linien bei Bewegung"], ["bokeh", "Ungleichmäßiges Bokeh bei offener Blende"]]) +
      output("shutter-result") + '<h3>Langzeitaufnahme mit BULB</h3>' +
      '<p>Stell die Kamera aufs Stativ und wähle M, feste ISO und Einzelaufnahme. Verlängere die Zeit bis BULB. Öffne den Verschluss per Fernauslöser und starte gleichzeitig den Timer. Schließe den Verschluss nach der geplanten Zeit.</p>' +
      check("silent", "Lautlose Aufnahme aktiv") +
      select("drive", "Bildfolge / HDR an der Kamera", [["single", "Einzelaufnahme, Auto HDR aus"], ["continuous", "Serie, Selbsttimer-Serie oder Serienreihe"], ["hdr", "Auto HDR aktiv"]]) +
      input("bulb") + check("noise", "Langzeit-Rauschminderung aktiv") +
      output("bulb-result") + '<button class="slot-primary-button" type="button" id="pt-start" aria-describedby="pt-bulb-result">Timer starten</button>' +
      '<p id="pt-clock" role="timer" aria-label="Verbleibende Zeit"></p></section>' +
      '<section data-panel="filter">' + output("thread") +
      '<p>Miss zuerst die Zeit ohne Filter bei der gewünschten Blende und ISO.</p>' +
      select("direction", "ND-Rechner", [["forward", "Zeit mit Filter berechnen"], ["reverse", "Nötige ND-Stufen berechnen"]]) +
      input("base") +
      '<div id="pt-stops-wrap">' + input("stops") + '</div>' +
      '<div id="pt-target-wrap">' + input("target") + '</div>' + output("nd-result") +
      '<p>Lass Blende und ISO für beide Zeiten gleich. Achte beim variablen ND-Filter auf dunkle Kreuzmuster. Dreh den Polfilter langsam und prüfe die Spiegelung.</p></section>' +
      '<section data-panel="interval"><div class="pt-grid">' +
      input("delay") + input("gap") + input("count") +
      input("exposure") + input("rate") +
      '</div>' + output("interval-result") + '<p>Die Rechnung setzt gleich lange Belichtungen voraus. Plane Puffer für Verarbeitung und Schreiben sowie genügend Akku und Kartenspeicher ein. Setz die Einzelbilder anschließend zum Video zusammen.</p></section>' +
      '<section data-panel="depth">' + input("circle") + output("depth-result") +
      '<p>Die Toleranz hängt von Ausgabegröße und Betrachtungsabstand ab. Prüfe Vordergrund und Ferne am Probebild vergrößert. Fixiere die Kamera, wenn die Schärfentiefe fehlt. Fokussiere nacheinander auf überlappende Ebenen von nah bis fern. Nimm je ein Bild auf und füge die Serie später zusammen. Wind und bewegtes Wasser erschweren deckungsgleiche Übergänge.</p></section>' +
      '<p><a href="#tipps">Fehler am Probebild prüfen</a></p>' +
      '<p class="pt-sources"><a href="docs/research/sony-a6400-kamera-objektive.md">Fachreferenz und Herstellerquellen</a></p></div></details>';
  }

  const sessions = new WeakMap();

  function mount(root) {
    root.innerHTML = markup(); // Markup enthält ausschließlich feste Bedienelemente.
    const get = key => root.querySelector("#pt-" + key);
    const val = key => get(key).value;
    const write = (key, message) => {
      const node = get(key);
      if (node.textContent !== message) node.textContent = message;
    };
    const show = (key, visible) => { get(key).hidden = !visible; };
    const selects = [...root.querySelectorAll("select")];
    const switches = [...root.querySelectorAll('[role="switch"]')];
    const session = { state: null, result: null, change: null };
    let timer = null;
    let movementContext;
    let replacedHDR = false;

    function fieldError(id, message) {
      const field = get(id);
      field.setCustomValidity(message);
      field.setAttribute("aria-invalid", String(Boolean(message)));
      write(id + "-error", message);
    }

    function validNumber(id) {
      const field = get(id);
      const spec = numbers[id];
      const number = spec.fraction ? seconds(field.value) : decimal(field.value);
      const valid = Number.isFinite(number) && number >= spec.min && number <= (spec.max ?? Number.MAX_VALUE) &&
        (!spec.positive || number > 0) && (!spec.step || Number.isInteger(number));
      fieldError(id, valid ? "" : "Prüfe deine Eingabe. " + spec.hint);
      return valid;
    }

    function result(key, fields, calculate, correctionField) {
      if (fields.map(validNumber).includes(false)) {
        write(key, "Korrigiere das markierte Feld für die Berechnung.");
        return;
      }
      try { write(key, calculate()); }
      catch (error) {
        if (correctionField) {
          fieldError(correctionField, error.message);
          write(key, "Korrigiere das markierte Feld für die Berechnung.");
        } else {
          write(key, error.message);
        }
      }
    }

    function refresh() {
      const { state, result: r } = session;
      const format = state.format;
      const moving = state.motiv === "landscape" ? state.wind !== "calm" || state.scene === "water" : state.bew !== "steh";
      if (moving !== movementContext) get("moving").checked = moving;
      movementContext = moving;
      get("format").value = format;
      root.querySelectorAll("[data-panel]").forEach(panel => { panel.hidden = panel.dataset.panel !== val("tool"); });
      const hdr = get("contrast").querySelector('[value="hdr"]');
      hdr.disabled = format !== "jpeg";
      get("contrast").setAttribute("aria-describedby", "pt-hdr-hint");
      if (!hdr.disabled) replacedHDR = false;
      if (hdr.disabled && val("contrast") === "hdr") {
        get("contrast").value = "bracket";
        replacedHDR = true;
      }
      write("hdr-hint", replacedHDR
        ? "Auto HDR braucht JPEG. Für dein RAW-Format ist jetzt die Belichtungsreihe ausgewählt."
        : "Auto HDR ist nur für JPEG verfügbar.");
      const method = val("contrast");
      show("bracket-iso", method === "bracket");
      show("moving-wrap", method !== "single");
      show("bits", format !== "jpeg");
      const jpeg = "Wähle für das JPEG einen Kreativmodus passend zum Motiv, etwa Landschaft oder Sonnenuntergang. Prüfe, ob Tageslicht die Wärme erhält oder AWB besser zur Szene passt.";
      write("color", format === "raw" ? "RAW bewahrt Spielraum für die Bearbeitung. Weißabgleich und Kreativmodus prägen die Vorschau. Prüfe die hellen Details am Aufnahmeort." :
        (format === "rawjpeg" ? "Sichere RAW für die Bearbeitung. " : "") + jpeg);
      write("hdr-result", method === "single" ?
        "Prüfe die hellen Details mit Histogramm und Zebra. Erwäge bei zu großem Kontrast eine Belichtungsreihe." :
        showHDR(format, method, val("iso") === "auto", get("moving").checked));
      show("hdr-hint", hdr.disabled);

      const shutterAdvice = {
        none: "Lautlos liest die Kamera elektronisch aus. Der elektronische erste Verschlussvorhang (EFCS) ist eine eigene Einstellung.",
        bands: "Schalte die lautlose Aufnahme aus. Vergleiche bei flackerndem Licht mehrere Zeiten.",
        rolling: "Die zeilenweise Auslesung bei lautloser Aufnahme kann bewegte Formen verzerren. Schalte die lautlose Aufnahme aus und vergleiche.",
        bokeh: "Schalte bei sehr kurzen Zeiten und offener Blende den elektronischen ersten Verschlussvorhang aus und vergleiche. Sony empfiehlt bei Objektiven anderer Hersteller, den elektronischen ersten Verschlussvorhang auszuschalten."
      };
      write("shutter-result", shutterAdvice[val("effect")]);
      get("start").disabled = timer === null;
      result("bulb-result", ["bulb"], () => {
        const plan = bulbPlan(val("bulb"), get("noise").checked, get("silent").checked, val("drive"));
        get("start").disabled = false;
        return "Belichte " + fmt(plan.time) + " s. " + (get("noise").checked ?
          "Warte danach etwa " + fmt(plan.time) + " s auf die Rauschminderung. Geplante Gesamtdauer ca. " + fmt(plan.total) + " s." : "Du brauchst keine zusätzliche Wartezeit.");
      });

      write("thread", "Filtergewinde am Objektiv · " + fmt(CameraGuide.profiles[state.lens].filter) + " mm.");
      const reverse = val("direction") === "reverse";
      show("stops-wrap", !reverse);
      show("target-wrap", reverse);
      result("nd-result", ["base", reverse ? "target" : "stops"], () => {
        const plan = filterPlan(val("base"), val(reverse ? "target" : "stops"), reverse);
        const value = reverse ? fmt(plan.stops) + " ND-Stufen." : "Belichtung mit Filter · " + fmt(plan.time) + " s.";
        if (plan.time > 30) return value + " Wähle für mehr als 30 s in M die Einstellung BULB.";
        if (plan.time < 1 / 4000) return value + " Die kürzeste Fotozeit der α6400 ist 1/4000 s. Erhöhe die Filterdichte oder blende weiter ab.";
        return value + " Wähle die nächste Zeitstufe am Kamerarad und prüfe ein Probebild.";
      }, reverse ? "target" : "stops");
      result("interval-result", ["delay", "gap", "count", "exposure", "rate"], () => {
        const plan = intervalPlan(val("gap"), val("count"), val("exposure"), val("rate"), val("delay"));
        const clip = " Videolänge der vollständigen Serie · " + fmt(plan.movie) + " s.";
        return plan.overlap ? "Die Belichtung lässt keinen Zeitpuffer bis zum nächsten Start. Verlängere das Intervall oder belichte kürzer." + clip :
          "Erster Start " + fmt(plan.delay) + " s nach Tastendruck. Vom ersten Bild aus liegt der letzte Start bei " +
          fmt(plan.lastStart) + " s, Ende der letzten Belichtung bei " + plan.span.toLocaleString("de-DE", {maximumFractionDigits: 5}) +
          " s. Ab Tastendruck insgesamt " + plan.total.toLocaleString("de-DE", {maximumFractionDigits: 5}) + " s." + clip;
      }, "rate");
      result("depth-result", ["circle"], () => {
        const distance = hyperfocal(state.mm, r.aperture, val("circle"));
        return "Bei " + fmt(state.mm) + " mm tatsächlicher Brennweite, f/" + fmt(r.aperture) + " und " + fmt(decimal(val("circle"))) +
          " mm Toleranz liegt die hyperfokale Entfernung rechnerisch bei etwa " + fmt(distance) + " m. Fokussiere dorthin, damit der Bereich ab etwa der halben Entfernung bis unendlich scharf wirkt.";
      }, "circle");
      for (const select of selects) UIControls.syncChoice(select, select.parentElement.querySelector("label"));
      for (const toggle of switches) {
        document.getElementById(toggle.id + "-state").textContent = toggle.checked ? "Ein" : "Aus";
      }
    }

    function endTimer() {
      clearInterval(timer);
      timer = null;
      get("start").textContent = "Timer starten";
      for (const id of ["bulb", "silent", "drive", "noise"]) get(id).disabled = false;
      refresh();
    }

    get("start").addEventListener("click", () => {
      if (timer !== null) {
        endTimer();
        write("clock", "Timer beendet.");
        return;
      }
      const plan = bulbPlan(val("bulb"), get("noise").checked, get("silent").checked, val("drive"));
      const start = Date.now();
      function tick() {
        const elapsed = (Date.now() - start) / 1000;
        write("clock", timerPhase(elapsed, plan));
        if (elapsed >= plan.total) endTimer();
      }
      for (const id of ["bulb", "silent", "drive", "noise"]) get(id).disabled = true;
      UIControls.syncChoice(get("drive"), get("drive").parentElement.querySelector("label"));
      get("start").textContent = "Timer beenden";
      timer = setInterval(tick, 250);
      tick();
    });
    root.addEventListener("input", event => {
      if (event.target.matches("input") && event.target.type !== "radio") refresh();
    });
    root.addEventListener("change", event => {
      if (!event.target.matches("select")) return;
      if (event.target.id === "pt-contrast") replacedHDR = false;
      if (event.target.id === "pt-format") {
        session.change({ format: val("format") });
        return;
      }
      refresh();
    });
    session.refresh = refresh;
    return session;
  }

  function render(root, state, result, change) {
    if (!sessions.has(root)) sessions.set(root, mount(root));
    const session = sessions.get(root);
    Object.assign(session, { state, result, change });
    session.refresh();
  }

  const api = { render, seconds, filterPlan, intervalPlan, hyperfocal, bulbPlan, timerPhase, showHDR };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.PhotoTools = api;
})();
