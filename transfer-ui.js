/* Die Verbindung wird nur hier bedient. Änderungen im Kompass lösen keine Kamerabefehle aus. */
const TransferUI = (() => {
  "use strict";

  const fields = {iso: "ISO", aperture: "Blende", shutter: "Belichtungszeit"};
  // Die Belichtungszeit ist hier als Kehrwert des Start- bzw. Zielbruchs angegeben.
  const windowsTests = {
    iso: {
      start: 400, end: 500, action: "ISO-Schritt", target: "ISO 500", button: "ISO von 400 auf 500 ändern",
      setup: "Wähle M und feste ISO 400. Prüfe, ob die Kamera ISO 500 als nächste Stufe anbietet."
    },
    aperture: {
      start: 800, end: 900, action: "Blendenschritt", target: "f/9", button: "Blende ab f/8 um eine Stufe schließen",
      setup: "Stell im Modus M am elektronisch steuerbaren Objektiv f/8 ein. Der Test prüft nach einer Stufe auf f/9."
    },
    shutter: {
      start: 125, end: 160, action: "Zeitänderung", target: "1/160 s", button: "Belichtungszeit ab 1/125 s um eine Stufe verkürzen",
      setup: "Stell im Modus M an der Kamera 1/125 s ein. Der Test prüft nach einer Stufe auf 1/160 s."
    }
  };
  const rowStates = {
    ready: "Übertragbar", already: "Bereits eingestellt", manual: "Manuell",
    verified: "Rücklesung bestätigt", rejected: "Abgewiesen", mismatch: "Rücklesung weicht ab",
    unverified: "Rücklesung fehlt", interrupted: "Unterbrochen", skipped: "Übersprungen"
  };
  const resultStates = {
    confirmed: "Bestätigt übernommen (übertragbare Werte)", partial: "Teilweise übernommen",
    failed: "Übertragung fehlgeschlagen", unchanged: "Bereits eingestellt", manual: "Manuell einstellen"
  };
  const local = ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname);
  const maxFileSize = 32 * 1024;
  let root;
  let recommendation;
  let recommendationKey;
  let usesSlotGuide = false;
  let transferNote = "";
  let imported;
  let disabledProfile = false;
  let snapshot;
  let simulation;
  let token;
  let connecting;
  let windowsIso = false;
  let windowsExposure = false;
  let windowsProfile = false;
  let stepTicket;
  let expiryTimer;
  let revision = 0;
  let busy = false;
  let pendingRead = false;
  let lastTransfer;
  let phase = "Nicht verbunden";
  const problems = new Map();
  const pendingVerification = new Map();

  const el = id => root.querySelector("#transfer-" + id);
  const profile = () => disabledProfile ? null : (imported ? imported.profile : recommendation);
  const isSim = () => el("source").value === "simulation";
  const usesWindowsProfile = () => !isSim() && windowsProfile && el("transport").value === "windows";
  const sourceLabel = () => isSim() ? "Simulation" : usesWindowsProfile() ? "Windows" : "USB";
  const deviceKey = (native = false) => {
    if (isSim()) return "simulation-" + el("mode").value;
    if (native) return "windows-test-" + el("test").value;
    return usesWindowsProfile() ? "windows-profile" : "gphoto";
  };
  const fmt = n => n.toLocaleString("de-DE", {maximumFractionDigits: 6});
  function feedback() {
    const keys = new Set([deviceKey()]);
    if (!isSim() && !el("native").hidden) keys.add(deviceKey(true));
    const messages = [...keys].flatMap(key => [problems.get(key), pendingVerification.get(key)?.message]).filter(Boolean);
    const fileError = problems.get("file");
    el("file-problem").textContent = fileError ? "Fehler · " + fileError : "";
    el("file-problem").hidden = !fileError;
    el("import").setAttribute("aria-invalid", String(Boolean(fileError)));
    el("problem").textContent = messages.length ? "Fehler · " + messages.join(" ") : "";
    el("problem").hidden = !messages.length;
    el("state").textContent = (fileError || messages.length) && phase !== "Geschrieben" ? "Fehler" : phase;
  }
  function recordProblem(key, text) {
    problems.set(key, text);
    feedback();
  }
  function resolveReading(key, values, deviceId) {
    problems.delete(key);
    const problem = pendingVerification.get(key);
    const confirmed = Boolean(problem?.targets.length && problem.deviceId === deviceId &&
      problem.targets.every(({field, target}) => values[field] === target));
    if (confirmed) pendingVerification.delete(key);
    feedback();
    return confirmed;
  }
  function node(tag, text) {
    const result = document.createElement(tag);
    result.textContent = text;
    return result;
  }
  function seconds(n) {
    if (n < 1 && n > 0 && Math.abs(1 / n - Math.round(1 / n)) < 0.00001) {
      return "1/" + Math.round(1 / n) + " s";
    }
    return fmt(n) + " s";
  }
  function value(field, v) {
    if (v === "auto") return "Auto";
    if (typeof v !== "number" || !Number.isFinite(v)) return "—";
    if (field === "aperture") return "f/" + fmt(v);
    return field === "shutter" ? seconds(v) : fmt(v);
  }

  function init(container) {
    root = container;
    root.innerHTML = `
      <details id="transfer-panel" class="transfer-body">
        <summary>Kameraverbindung &amp; Profil</summary>
        <section>
          <h3>Dateiprofil</h3>
          <p id="transfer-profile"></p>
          <p id="transfer-note" hidden></p>
          <div class="transfer-actions">
            <button type="button" id="transfer-export" class="chip" aria-describedby="transfer-file-hint">Empfehlung als JSON speichern</button>
            <label class="transfer-file">Profil aus Datei laden
              <input id="transfer-import" type="file" accept=".json,application/json" aria-describedby="transfer-file-hint transfer-file-problem">
            </label>
            <button type="button" id="transfer-current" class="chip" hidden>Aktuelle Empfehlung verwenden</button>
          </div>
          <p id="transfer-file-hint" class="mu"></p>
          <p id="transfer-file-problem" class="transfer-problem" role="alert" hidden></p>
          <p id="transfer-file-status" role="status" aria-live="polite"></p>
        </section>
        <section>
          <h3>Istwerte und Übertragung</h3>
          <div class="transfer-inputs">
            <div><label id="transfer-source-title" for="transfer-source">Verbindung</label><select id="transfer-source" aria-describedby="transfer-action-hint">
              <option value="simulation">Simulation</option><option value="usb">USB am Computer</option>
            </select></div>
            <div id="transfer-mode-label"><label id="transfer-mode-title" for="transfer-mode">Simulierter Kameramodus</label><select id="transfer-mode">
              <option value="A">A · Blendenpriorität</option><option value="M">M · Manuell</option>
            </select></div>
            <div id="transfer-transport-label" hidden><label id="transfer-transport-title" for="transfer-transport">USB-Zugriff</label><select id="transfer-transport" aria-describedby="transfer-action-hint">
              <option value="windows">Windows-Profil</option><option value="gphoto">gphoto2 über WSL</option><option value="tests">Windows-Einzeltests</option>
            </select></div>
            <div id="transfer-test-label" hidden><label id="transfer-test-title" for="transfer-test">Windows-Test</label><select id="transfer-test" aria-describedby="transfer-action-hint">
              <option value="iso">ISO</option><option value="aperture">Blende</option><option value="shutter">Belichtungszeit</option>
            </select></div>
          </div>
          <div id="transfer-usb-help" hidden>
            <p>Starte unter Windows <code>Start-Kamera.cmd</code>, unter Linux <code>node local/server.js</code>.
              Öffne am Kameracomputer <code>http://127.0.0.1:8765/</code>.</p>
            <a href="https://github.com/frnkrm/sonya6400/blob/main/docs/WINDOWS-USB.md" rel="noopener" target="_blank">Windows-Anleitung (extern auf GitHub)</a> ·
            <a href="https://github.com/frnkrm/sonya6400/blob/main/docs/DEVELOPMENT.md#lokale-usb-anwendung" rel="noopener" target="_blank">Linux-Anleitung (extern auf GitHub)</a>
          </div>
          <div class="transfer-actions">
            <button type="button" id="transfer-read" class="chip" aria-describedby="transfer-action-hint">Simulationswerte lesen</button>
            <button type="button" id="transfer-apply" class="chip" aria-describedby="transfer-action-hint" disabled>Einstellungen übertragen</button>
            <button type="button" id="transfer-iso" class="chip" aria-describedby="transfer-action-hint" disabled>Nur ISO übertragen</button>
          </div>
          <p id="transfer-action-hint" class="mu"></p>
          <div id="transfer-native" hidden>
            <h4>Windows-Einzeltest</h4>
            <p id="transfer-native-help"></p>
            <div class="transfer-actions">
              <button type="button" id="transfer-windows" class="chip">ISO über Windows lesen</button>
              <button type="button" id="transfer-windows-step" class="chip" aria-describedby="transfer-step-hint" disabled>ISO von 400 auf 500 ändern</button>
            </div>
            <p id="transfer-step-hint" class="mu"></p>
          </div>
          <div role="status" aria-live="polite" aria-atomic="true">
            <strong id="transfer-state">Nicht verbunden</strong><p id="transfer-status"></p>
          </div>
          <p id="transfer-problem" class="transfer-problem" role="alert" hidden></p>
          <p id="transfer-device" hidden></p>
          <div id="transfer-rows"></div>
          <div id="transfer-manual"></div>
        </section>
      </details>
      <div id="transfer-extras" class="transfer-body" hidden>
        <details id="transfer-capabilities" hidden><summary>Gemeldete Kamerafähigkeiten</summary><div></div></details>
        <details id="transfer-history" hidden><summary>Letzte Übertragung</summary><div></div></details>
        <details id="transfer-hand"><summary>Profil von Hand einstellen</summary><div></div></details>
        <details><summary>USB und WLAN einrichten</summary><div>
          <p>Wähle für USB unter „USB-Verbindung“ die Option „PC-Fernbedienung“. Schließe andere Fernsteuerungsprogramme, verwende ein Datenkabel und lies die Istwerte in der lokalen Anwendung.</p>
          <p>Lade das JSON-Profil in dieser Anwendung. Wähle an der Kamera den angegebenen Modus. Speicherplätze registrierst du im Menü der Kamera.</p>
          <p>Schalte für Imaging Edge Mobile unter MENU → Netzwerk „Strg mit Smartphone“ ein. Verbinde dein Smartphone per QR-Code oder SSID und stell die Aufnahmeparameter in der App ein.</p>
        </div></details>
      </div>`;
    el("panel").addEventListener("toggle", () => { el("extras").hidden = !el("panel").open; });
    el("export").onclick = exportFile;
    el("import").onchange = importFile;
    el("current").onclick = () => {
      imported = null;
      disabledProfile = false;
      problems.delete("file");
      invalidate("Du verwendest die aktuelle Empfehlung. Lies die Istwerte neu.");
    };
    el("source").onchange = el("mode").onchange = el("transport").onchange = () => {
      simulation = null;
      invalidate("Lies die Istwerte für diese Verbindung.");
      if (!isSim() && local) {
        // Nur die Fähigkeiten der lokalen Anwendung erfragen. Geräte werden erst auf Klick gelesen.
        const key = deviceKey();
        connect().then(controls, error => {
          recordProblem(key, error.message + " Starte die lokale USB-Anwendung und lies die Istwerte erneut.");
          controls();
        });
        controls();
      }
    };
    el("test").onchange = () => invalidate(fields[el("test").value] + " gewählt. Lies den Istwert über Windows.");
    el("read").onclick = () => read();
    el("windows").onclick = () => read(true);
    el("windows-step").onclick = stepWindows;
    el("apply").onclick = () => apply();
    el("iso").onclick = () => apply("iso");
  }

  function describeProfile() {
    const p = profile();
    const note = el("note");
    note.hidden = !transferNote || Boolean(imported) || disabledProfile;
    note.textContent = note.hidden ? "" : transferNote;
    el("hand").hidden = !p || (usesSlotGuide && !imported);
    if (!p) {
      el("profile").textContent = disabledProfile ? "Profil ungültig. Lade ein passendes Profil oder wähle die aktuelle Empfehlung."
        : "Für dieses Ziel ist noch kein vollständiges Dateiprofil verfügbar.";
      return;
    }
    const origin = imported ? "Dateiprofil „" + imported.name + "“" : "Aktuelle Empfehlung";
    const iso = p.iso.kind === "auto" ? "Auto ISO " + fmt(p.iso.min) + "–" + fmt(p.iso.max) : "ISO " + fmt(p.iso.value);
    const shutter = p.shutter.kind === "fixed" ? seconds(p.shutter.seconds) :
      p.shutter.kind === "minAuto" ? "Auto-ISO-Schwelle " + seconds(p.shutter.seconds) : "Zeit nach Kameramessung";
    el("profile").textContent = [origin, "Modus " + p.mode, CameraGuide.profiles[p.lens].model + " bei " +
      fmt(p.focalMm) + " mm (manuelle Angabe)", value("aperture", p.aperture), iso, shutter].join(" · ");

    if (el("hand").hidden) return;
    const lens = CameraGuide.profiles[p.lens];
    const steps = [
      "Stell das Moduswahlrad auf " + p.mode + ".",
      "Prüfe, ob das " + lens.n + " montiert ist."
    ];
    if (lens.range[0] !== lens.range[1]) steps.push("Stell die Brennweite auf " + fmt(p.focalMm) + " mm.");
    steps.push("Stell die Blende auf " + value("aperture", p.aperture) + ".");
    if (p.iso.kind === "auto") {
      steps.push("Wähle ISO AUTO.", "Stell die Auto-ISO-Grenzen auf " + fmt(p.iso.min) + "–" + fmt(p.iso.max) + ".");
    } else steps.push("Stell ISO auf " + fmt(p.iso.value) + ".");
    if (p.shutter.kind === "fixed") steps.push("Stell die Belichtungszeit auf " + seconds(p.shutter.seconds) + ".");
    else if (p.shutter.kind === "minAuto") steps.push("Stell die Umschaltschwelle „ISO AUTO Min. VS“ auf " + seconds(p.shutter.seconds) + ".");
    else steps.push("Prüfe vor dem Auslösen die gemessene Belichtungszeit.");
    const noteText = imported ? "Fokus, Bildfolge und Weißabgleich wählst du passend zu deinem Motiv." :
      "Fokus, Bildfolge und Weißabgleich findest du in den Schritten im Kompass.";
    const list = document.createElement("ol");
    list.append(...steps.map(text => node("li", text)));
    el("hand").querySelector("div").replaceChildren(list, node("p", noteText));
  }

  function controls() {
    const usb = !isSim();
    const chooseTransport = usb && local && windowsProfile;
    const singleTests = chooseTransport && el("transport").value === "tests";
    const showTests = usb && local && (!chooseTransport || singleTests) && (windowsIso || windowsExposure);
    el("mode-label").hidden = usb;
    el("usb-help").hidden = !usb;
    el("transport-label").hidden = !chooseTransport;
    el("transport").options[2].disabled = !(windowsIso || windowsExposure);
    const testSelect = el("test");
    if (!windowsExposure) testSelect.value = "iso";
    else if (!windowsIso && testSelect.value === "iso") testSelect.value = "aperture";
    testSelect.options[0].disabled = !windowsIso;
    const field = testSelect.value;
    el("test-label").hidden = !showTests || !windowsExposure;
    testSelect.disabled = busy;
    el("windows").hidden = !showTests;
    el("windows").textContent = fields[field] + " über Windows lesen";
    el("windows-step").textContent = windowsTests[field].button;
    el("native").hidden = !showTests;
    el("native-help").textContent = "Schließe Imaging Edge Remote und verbinde die Kamera direkt mit Windows. " +
      windowsTests[field].setup;
    el("windows").disabled = busy || el("windows").hidden;
    el("windows-step").hidden = el("windows").hidden;
    el("windows-step").disabled = busy || el("windows-step").hidden || !stepTicket;
    el("native-help").hidden = el("windows").hidden;
    el("read").textContent = usesWindowsProfile() ? "Windows-Istwerte lesen" :
      usb ? "USB-Istwerte lesen" : "Simulationswerte lesen";
    for (const id of ["read", "iso", "apply"]) el(id).hidden = singleTests;
    el("read").disabled = busy || singleTests || !profile() || (usb && (!local || Boolean(connecting)));
    const ready = !busy && snapshot && profile()
      ? TransferEngine.preview(profile(), snapshot).rows.filter(row => row.status === "ready") : [];
    el("apply").disabled = ready.length === 0;
    el("iso").disabled = !ready.some(row => row.field === "iso");
    for (const id of ["source", "mode", "transport", "import", "current"]) el(id).disabled = busy;
    el("export").textContent = imported ? "Dateiprofil als JSON speichern" :
      transferNote && profile() ? "Teilprofil als JSON speichern" : "Empfehlung als JSON speichern";
    el("export").disabled = !profile();
    el("current").hidden = !imported && !disabledProfile;
    el("file-hint").textContent = busy ? "Warte, bis der laufende Vorgang beendet ist." : !profile()
      ? "Lade für den Export ein gültiges JSON-Profil (maximal 32 KiB) oder prüfe die Empfehlung."
      : "Zum Import wählst du ein JSON-Profil dieser App (maximal 32 KiB).";
    let hint = "";
    if (busy) hint = "Warte auf die Antwort, bevor du Werte liest oder schreibst.";
    else if (usb && !local) hint = "Öffne die lokale Anwendung am USB-Kabel, um die Kamera zu lesen.";
    else if (usb && connecting) hint = "Lädt … Die lokale Anwendung wird geöffnet.";
    else if (!profile()) hint = "Wähle ein gültiges Profil, um die Istwerte zu vergleichen.";
    else if (!snapshot) hint = "Lies die Istwerte, bevor du Einstellungen überträgst.";
    else if (!ready.length) hint = "Du kannst aktuell keinen Wert übertragen. Prüfe die Feldangaben unten.";
    else if (el("iso").disabled) hint = "Für ISO liegt kein übertragbarer Unterschied vor.";
    if (chooseTransport && el("transport").options[2].disabled) hint += " Der lokale Dienst bietet keine Windows-Einzeltests an.";
    if (showTests && testSelect.options[0].disabled) hint += " Der lokale Dienst bietet keinen ISO-Einzeltest an.";
    el("action-hint").textContent = hint;
    el("action-hint").hidden = !hint;
    el("step-hint").hidden = !el("windows-step").disabled;
    el("step-hint").textContent = busy ? "Warte auf die Antwort der Kamera." :
      "Lies den Testwert. Für den Schreibschritt brauchst du die Freigabe für diese Kamerastufe.";
    el("export").classList.toggle("on", !el("export").disabled);
    el("windows").classList.toggle("on", !el("windows").disabled && el("windows-step").disabled);
    el("read").classList.toggle("on", !el("read").disabled && !ready.length);
    el("apply").classList.toggle("on", !el("apply").disabled);
    el("windows-step").classList.toggle("on", !el("windows-step").disabled);
    for (const id of ["source", "mode", "transport", "test"]) UIControls.syncChoice(el(id), el(id + "-title"));
    feedback();
  }

  function clearStep() {
    clearTimeout(expiryTimer);
    stepTicket = null;
  }

  function invalidate(message) {
    revision++;
    clearStep();
    snapshot = null;
    el("rows").replaceChildren();
    el("manual").replaceChildren();
    el("device").hidden = true;
    el("capabilities").hidden = true;
    el("status").textContent = message;
    phase = "Nicht verbunden";
    feedback();
    describeProfile();
    showHistory();
    controls();
  }

  function showRows(result, rowArea = el("rows"), manual = el("manual")) {
    const rows = result.rows.map(row => {
      const wrapper = node("section", "");
      wrapper.className = "transfer-row";
      const heading = node("strong", fields[row.field]);
      const state = node("span", row.relative && row.status === "ready" ? "In Kamerastufen versuchen" :
        rowStates[row.status] || "Unbekannt");
      state.className = "transfer-field-status";
      const target = node("span", row.target === null ? "Kameraautomatik" : "Ziel " + value(row.field, row.target));
      target.className = "transfer-target";
      wrapper.append(heading, target, state, node("p", "Zuletzt gelesen " + value(row.field, row.current)));
      if (result.written?.includes(row.field)) {
        wrapper.append(node("p", row.status === "verified" ? "Geschrieben · zurückgelesen" : "Geschrieben · Zielwert unbestätigt"));
      }
      if (row.message) wrapper.append(node("p", row.message));
      return wrapper;
    });
    rowArea.replaceChildren(...rows);
    manual.replaceChildren();
    if (result.manual.length) {
      const list = document.createElement("ul");
      list.append(...result.manual.map(text => node("li", text)));
      manual.append(node("h3", "An der Kamera einstellen"), list);
    }
  }

  function showHistory() {
    const history = el("history");
    history.hidden = !lastTransfer || lastTransfer.revision === revision;
    if (history.hidden) return;
    const {target, time, message, result} = lastTransfer;
    const contents = history.querySelector("div");
    contents.replaceChildren(node("p", time + " · " + target), node("p", message));
    if (result) {
      const rows = document.createElement("div");
      const manual = document.createElement("div");
      showRows(result, rows, manual);
      contents.append(rows, manual);
    }
  }

  function showDevice(s) {
    const time = new Date().toLocaleTimeString("de-DE");
    el("device").textContent = [sourceLabel(), s.model, "Modus " + s.mode, "gelesen um " + time].join(" · ");
    el("device").hidden = false;
    const panel = el("capabilities");
    const list = document.createElement("dl");
    for (const [key, label] of Object.entries(fields)) {
      const field = s.fields[key];
      const choices = field?.choices || [];
      const description = choices.length ? choices.map(v => value(key, v)).join(", ") :
        field?.relative ? "Die Kamera bestimmt die einzelnen Stufen." : "Keine Auswahl gemeldet";
      list.append(node("dt", label + (field?.writable ? " · schreibbar" : " · manuell")), node("dd", description));
    }
    panel.querySelector("div").replaceChildren(list);
    panel.hidden = false;
  }

  async function request(path, body) {
    // Für bis zu drei Felder je Vorprüfung, Schreiben und drei Rücklesungen zulassen.
    const applyMinutes = body?.transport === "windows" ? 15 : 8;
    const timeout = path === "/api/apply" ? applyMinutes * 60_000 : path === "/api/session" ? 10_000 : 45_000;
    const options = {signal: AbortSignal.timeout(timeout), cache: "no-store", credentials: "same-origin", redirect: "error"};
    if (body) {
      options.method = "POST";
      options.headers = {"Content-Type": "application/json", "X-Session": token};
      options.body = JSON.stringify(body);
    }
    let response;
    try {
      response = await fetch(path, options);
    } catch (error) {
      if (error.name === "TimeoutError") throw new Error("Die lokale Anwendung hat innerhalb des Zeitlimits nicht geantwortet.");
      if (error instanceof TypeError) throw new Error("Du erreichst die lokale Anwendung gerade nicht.");
      throw error;
    }
    if (!response.headers.get("Content-Type")?.includes("application/json")) {
      throw new Error("Die lokale USB-Anwendung antwortet nicht auf dieser Adresse.");
    }
    const data = await response.json();
    if (!response.ok) {
      if (data.code === "session") token = null;
      throw new Error(data.error || "Die lokale Anwendung hat den Vorgang abgewiesen.");
    }
    return data;
  }

  async function connect() {
    if (token) return;
    if (!connecting) {
      connecting = request("/api/session").then(session => {
        if (typeof session.token !== "string" || !session.token) throw new Error("Lokale Sitzung fehlt.");
        token = session.token;
        windowsIso = session.windowsIso === true;
        windowsExposure = session.windowsExposure === true;
        windowsProfile = session.windowsProfile === true;
      }).finally(() => { connecting = null; });
    }
    await connecting;
  }

  function windowsIsoLabel(result) {
    if (result.model === "ILCE-6400") {
      const raw = typeof result.rawIso === "string" && /^0x[0-9A-F]{8}$/u.test(result.rawIso);
      if (result.iso === null && result.mode === undefined && raw) {
        return "Kamera hat geantwortet · ISO-Zuordnung offen · Rohwert " + result.rawIso;
      }
      const knownIso = result.iso === "auto" || (Number.isInteger(result.iso) && result.iso >= 25 && result.iso <= 409600);
      if (knownIso && raw && result.mode === "unknown") {
        return "ISO " + value("iso", result.iso) + " · Modus unbekannt · Rohwert " + result.rawIso;
      }
      if (knownIso && result.rawIso === undefined) {
        const label = "ISO " + value("iso", result.iso);
        if (result.mode === undefined) return label;
        if (result.mode === "mfnr") return label + " · Mehrbild-Rauschminderung";
        if (result.mode === "mfnrPlus") return label + " · Mehrbild-Rauschminderung Plus";
      }
    }
    throw new Error("Die ISO-Antwort der α6400 ist unvollständig.");
  }

  function shutterParts(raw) {
    if (!Number.isInteger(raw) || raw <= 0 || raw > 0xffffffff) return null;
    const numerator = raw >>> 16;
    const denominator = raw & 0xffff;
    if (!numerator || !denominator) return null;
    let a = numerator, b = denominator;
    while (b) [a, b] = [b, a % b];
    return [numerator / a, denominator / a];
  }

  function windowsReading(field, result) {
    if (field === "iso") return windowsIsoLabel(result);
    const raw = result.value;
    if (result.model !== "ILCE-6400" || result.field !== field) throw new Error("Unerwartete Kameraantwort.");
    if (raw === null) return fields[field] + " nicht gemeldet";
    if (field === "aperture" && Number.isInteger(raw) && raw > 0 && raw <= 65535) {
      return "Blende " + value(field, raw / 100);
    }
    if (field === "shutter") {
      if (raw === 0) return "Belichtungszeit BULB";
      const parts = shutterParts(raw);
      if (parts) return "Belichtungszeit " + (parts[1] === 1 ? parts[0] : parts.join("/")) + " s";
    }
    throw new Error("Die Kamera hat einen ungültigen Wert für " + fields[field] + " gemeldet.");
  }

  function matchesTest(field, result, target) {
    if (result.model !== "ILCE-6400") return false;
    if (field === "iso") return result.iso === target && result.mode === undefined && result.rawIso === undefined;
    if (result.field !== field) return false;
    if (field === "aperture") return result.value === target;
    const parts = shutterParts(result.value);
    return parts && parts[0] * target === parts[1];
  }

  function showWindowsReading(field, result) {
    const status = el("status");
    status.textContent = "Windows · Sony " + result.model + " · " + windowsReading(field, result) +
      " · gelesen um " + new Date().toLocaleTimeString("de-DE");
    const test = windowsTests[field];
    if (!result.stepBlock && matchesTest(field, result, test.start) &&
        typeof result.stepTicket === "string" && /^[0-9a-f]{32}$/u.test(result.stepTicket)) {
      stepTicket = result.stepTicket;
      expiryTimer = setTimeout(() => {
        clearStep();
        status.textContent += " Die Freigabe ist abgelaufen. Lies " + fields[field] + " erneut über Windows.";
        controls();
      }, 120_000);
    } else if (result.stepBlock === "mode") {
      status.textContent += " Die Kamera meldet keinen Fotomodus M. Stell das Moduswahlrad auf M und lies den Istwert erneut.";
    } else if (result.stepBlock === "access") {
      status.textContent += " Im Modus M meldet die Kamera keine Schreibfreigabe für " + fields[field] + ".";
    } else if (result.stepBlock === "choices") {
      status.textContent += field === "iso" ? " Die Kamera meldet ISO 500 nicht als eindeutige nächste Stufe nach ISO 400." :
        " Die Kamera gibt den Einzelschritt für dieses Ziel nicht frei.";
    } else if (field !== "iso" || result.iso === 400) {
      status.textContent += " Der optionale Schreibtest ist für diesen Gerätestand nicht freigegeben.";
    }
  }

  async function read(native = false) {
    if (el(native ? "windows" : "read").disabled || busy) return;
    busy = true;
    pendingRead = true;
    invalidate("Lädt … Die Istwerte werden gelesen.");
    const active = revision;
    try {
      let state;
      if (isSim()) {
        simulation ??= new TransferEngine.SimulationAdapter(el("mode").value);
        state = await simulation.read();
      } else {
        await connect();
        if (revision !== active) return;
        if (native) {
          const field = el("test").value;
          const result = await request("/api/windows-" + field, {});
          if (revision !== active) return;
          showWindowsReading(field, result);
          const current = field === "iso" ? (result.mode === undefined && result.rawIso === undefined ? result.iso : null) :
            field === "aperture" && result.value !== null ? result.value / 100 : shutterParts(result.value);
          const numeric = Array.isArray(current) ? current[0] / current[1] : current;
          const confirmed = resolveReading(deviceKey(true), {[field]: numeric});
          phase = confirmed ? "Zurückgelesen" : "Verbunden";
          feedback();
          return;
        }
        state = await request("/api/read", usesWindowsProfile() ? {transport: "windows"} : {});
        if (state.source !== "usb") throw new Error("Die lokale Anwendung meldet keine USB-Kamera.");
      }
      if (revision !== active) return;
      const preview = TransferEngine.preview(profile(), state);
      showRows(preview);
      showDevice(state);
      snapshot = state;
      const confirmed = resolveReading(deviceKey(), Object.fromEntries(preview.rows.map(row => [row.field, row.current])), state.id);
      phase = confirmed ? "Zurückgelesen" : "Verbunden";
      el("status").textContent = isSim() ? "Simulation verbunden. Vergleiche Ziel und Istwerte." :
        sourceLabel() + "-Istwerte gelesen. Vergleiche das Ziel mit deiner Kamera.";
      feedback();
    } catch (error) {
      if (revision === active) {
        const message = (native ? "Windows-Lesetest: " : "") + error.message;
        invalidate("Die Vorschau fehlt.");
        recordProblem(deviceKey(native), message + " Prüfe die Verbindung und lies die Istwerte erneut.");
      }
    } finally {
      busy = pendingRead = false;
      controls();
    }
  }

  async function stepWindows() {
    if (busy || el("windows-step").disabled || !stepTicket) return;
    busy = true;
    const ticket = stepTicket;
    const field = el("test").value;
    const test = windowsTests[field];
    invalidate("Lädt … Windows versucht den " + test.action + " und liest den Wert danach zurück.");
    const key = deviceKey(true);
    const record = {
      revision, target: "Windows · Sony ILCE-6400 · " + test.button,
      time: new Date().toLocaleTimeString("de-DE"), message: "", result: null
    };
    try {
      const result = await request("/api/windows-" + field + "-step", {ticket});
      if (!matchesTest(field, result, test.end)) throw new Error("Der zurückgelesene Wert entspricht nicht dem Testziel.");
      record.message = "Windows · Sony ILCE-6400 · " + test.target + " bestätigt zurückgelesen.";
      const target = field === "iso" ? test.end : field === "aperture" ? test.end / 100 : 1 / test.end;
      resolveReading(key, {[field]: target});
      if (record.revision === revision) phase = "Zurückgelesen";
    } catch (error) {
      record.message = "Windows · " + test.action + " unbestätigt. " + error.message + " Lies den aktuellen Wert erneut über Windows.";
      const target = field === "iso" ? test.end : field === "aperture" ? test.end / 100 : 1 / test.end;
      pendingVerification.set(key, {message: record.message, targets: [{field, target}]});
    } finally {
      lastTransfer = record;
      showHistory();
      if (record.revision === revision) {
        el("status").textContent = record.message;
      } else {
        el("history").open = true;
        el("status").textContent = "Das Ergebnis des vorherigen Windows-Schritts steht unter „Letzte Übertragung“. Lies die aktuellen Istwerte neu.";
      }
      feedback();
      busy = false;
      controls();
    }
  }

  async function apply(scope) {
    if (busy || el(scope === "iso" ? "iso" : "apply").disabled) return;
    busy = true;
    const expected = snapshot;
    const source = sourceLabel() + (scope === "iso" ? " · ISO-Einzeltest" : "");
    const record = {
      revision, target: el("profile").textContent,
      time: new Date().toLocaleTimeString("de-DE"), message: "", result: null
    };
    snapshot = null;
    const active = revision;
    const key = deviceKey();
    const requested = TransferEngine.preview(profile(), expected, scope).rows.filter(row => row.status === "ready");
    controls();
    el("status").textContent = usesWindowsProfile()
      ? "Lädt … Windows überträgt die Werte. Jede Kamerastufe wird zurückgelesen. Das kann mehrere Minuten dauern."
      : "Lädt … " + source + " prüft und überträgt die Werte.";
    try {
      const result = isSim()
        ? await TransferEngine.apply(simulation, profile(), expected, scope)
        : await request("/api/apply", {profile: profile(), expected: {ticket: expected.ticket}, scope,
          transport: usesWindowsProfile() ? "windows" : undefined});
      record.result = result;
      const fieldError = result.rows.some(row => ["unverified", "mismatch", "rejected", "interrupted"].includes(row.status));
      if (fieldError || result.status === "failed" || result.stale) {
        const reason = result.message || "Die Rücklesung bestätigt nicht alle Zielwerte.";
        pendingVerification.set(key, {deviceId: expected.id, message: reason + " Prüfe die Kamera und lies die Istwerte neu.",
          targets: requested.filter(row => !result.rows.some(item => item.field === row.field && item.status === "verified"))});
      } else {
        resolveReading(key, Object.fromEntries(result.rows.map(row => [row.field, row.current])), result.snapshot?.id);
      }
      record.message = [source + " · " + (resultStates[result.status] || "Ergebnis unklar"),
        result.message, result.stale ? "Letzter Gerätestand veraltet." : ""].filter(Boolean).join(" ");
      lastTransfer = record;
      if (revision !== active) {
        el("status").textContent = "Unter „Letzte Übertragung“ findest du das Ergebnis zur früheren Empfehlung. Lies die aktuellen Istwerte neu.";
        showHistory();
        el("history").open = true;
        return;
      }
      showRows(result);
      if (result.snapshot && !result.stale) showDevice(result.snapshot);
      else {
        el("device").hidden = true;
        el("capabilities").hidden = true;
      }
      el("history").hidden = true;
      const verified = result.rows.some(row => row.status === "verified");
      phase = !verified && result.written?.length ? "Geschrieben" : verified ? "Zurückgelesen" : "Verbunden";
      el("status").textContent = record.message;
    } catch (error) {
      record.message = source + " · Ergebnis unbestätigt. " + error.message;
      lastTransfer = record;
      invalidate("Die Übertragung ist unbestätigt.");
      pendingVerification.set(key, {deviceId: expected.id, message: record.message + " Prüfe die Verbindung und lies die Istwerte neu.", targets: requested});
    } finally {
      busy = false;
      feedback();
      controls();
    }
  }

  function exportFile() {
    const selected = profile();
    if (!selected) return;
    const file = new Blob([JSON.stringify(selected, null, 2) + "\n"], {type: "application/json"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "sonya6400-" + selected.mode.toLowerCase() + "-" + selected.focalMm + "mm.json";
    root.append(link);
    link.click();
    el("file-status").textContent = "Download angefordert: " + link.download;
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async function importFile(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file || busy) return;
    imported = null;
    el("file-status").textContent = "";
    disabledProfile = true;
    invalidate("Lädt … Das Dateiprofil wird geprüft.");
    const active = revision;
    try {
      if (file.size > maxFileSize) throw new Error("Die Datei überschreitet 32 KiB.");
      let data;
      try { data = JSON.parse(await file.text()); }
      catch { throw new Error("Die Datei enthält kein gültiges JSON."); }
      const validated = TransferProfile.validate(data);
      if (revision !== active) return;
      imported = {name: file.name, profile: validated};
      disabledProfile = false;
      problems.delete("file");
      invalidate("Dateiprofil geladen. Lies die Istwerte für die Vorschau.");
    } catch (error) {
      if (revision === active) {
        invalidate("Datei abgelehnt.");
        recordProblem("file", error.message + " Wähle eine passende JSON-Datei oder verwende die aktuelle Empfehlung.");
      }
    }
  }

  function render(container, next, fromSlot = false, note = "") {
    if (!root) init(container);
    const key = JSON.stringify(next);
    const contextChanged = usesSlotGuide !== fromSlot || transferNote !== note;
    transferNote = note;
    usesSlotGuide = fromSlot;
    if (key === recommendationKey) {
      if (contextChanged) { describeProfile(); controls(); }
      return;
    }
    const first = !recommendation;
    recommendation = next;
    recommendationKey = key;
    if (imported || disabledProfile) return;
    let message = "Wähle die Verbindung und lies die Istwerte.";
    if (!first) message = busy && !pendingRead
      ? "Der Auftrag für die vorherige Empfehlung kann weiterlaufen. Lies anschließend die Istwerte neu."
      : "Die Empfehlung hat sich geändert. Lies die Istwerte für diese Einstellung.";
    invalidate(message);
  }
  return {render};
})();
