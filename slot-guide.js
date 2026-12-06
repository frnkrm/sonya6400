/* Gemeinsame, browserunabhängige Aufnahmeziele für MR 1–3. */
(function () {
  "use strict";
  const commonJS = typeof module === "object" && module.exports;
  const camera = commonJS ? require("./camera.js") : globalThis.CameraGuide;
  const archive = commonJS ? require("./slot-archive.js") : globalThis.SlotArchive;
  const guide = "https://helpguide.sony.net/ilc/1810/v1/de/contents/";
  const sources = {
    memory: guide + "TP0002242297.html", iso: guide + "TP0002280556.html", threshold: guide + "TP0002275188.html",
    focus: guide + "TP0002274961.html", field: guide + "TP0002274913.html", eye: guide + "TP0002280585.html",
    metering: guide + "TP0002242334.html", ev: guide + "TP0002274893.html", drive: guide + "TP0002274897.html",
    steady: guide + "TP0002275066.html", curtain: guide + "TP0002242248.html",
    silent: guide + "TP0002277868.html", format: guide + "TP0002279512.html", wb: guide + "TP0002275176.html"
  };
  function variants(choices) {
    return [{key: "variant", label: "Für dieses Foto", choices: [["base", "Basis"], ...choices]}];
  }
  const slots = [
    {id: "1", intent: "people", medium: "internal", name: "Menschen & Alltag", description: "Straße, Porträt, Mode und Gruppen",
      base: {motiv: "portrait", licht: "tag", bew: "geh", look: "bokeh"},
      tip: "Stell die Gruppe möglichst gleich weit von der Kamera entfernt auf. Prüfe Augen und Hände im Foto.",
      options: variants([["rows", "Mehrere Reihen"], ["open", "Hintergrund weicher / mehr Licht"]])},
    {id: "2", intent: "action", medium: "internal", name: "Schnelle Bewegung", description: "Sport und laufende Menschen",
      base: {motiv: "street", licht: "tag", bew: "act", look: "sweet"},
      tip: "Leg das Startfeld auf die Person. Drück den Auslöser halb und zieh die Kamera mit. Bei Serie Mid kann die Bildrate variieren.",
      options: variants([["faster", "Hände oder Füße verwischen"], ["indoor", "In der Halle zu dunkel"], ["highlights", "Weiße Kleidung verliert Zeichnung"]])},
    {id: "3", intent: "still", medium: "internal", name: "Ruhende Motive", description: "Landschaft, Architektur, Produkte und Stadtlichter",
      base: {motiv: "landscape", licht: "tag", bew: "steh", look: "sweet"},
      tip: "Fokussiere auf das wichtigste Detail. Bei langer Zeit können Blätter oder Menschen auch auf dem Stativ verwischen.",
      options: variants([["hand", "Wenig Licht aus der Hand"], ["near", "Nah bis fern"], ["tripod", "Festes Stativ"]])}
  ];
  const formats = {raw: "RAW", jpeg: "JPEG", rawjpeg: "RAW + JPEG"};
  const numberLabel = value => String(value).replace(".", ",");
  const fLabel = value => "f/" + numberLabel(value);
  const shutterLabel = seconds => "1/" + Math.round(1 / seconds) + " s";
  const own = (obj, key) => Boolean(obj && Object.hasOwn(obj, key));
  const object = value => value !== null && typeof value === "object" && !Array.isArray(value);

  function selectionFor(slot, input, previous) {
    const lens = typeof input.lens === "string" && own(camera.profiles, input.lens) ? input.lens : "tam";
    const extras = camera.normalize({mm: input.mm}, {lens});
    const sameOptics = previous && previous.lens === lens && previous.mm === extras.mm;
    const candidate = own(input, "displayOpen") ? input.displayOpen : sameOptics ? previous.displayOpen : null;
    const choices = camera.displayOpenChoices(lens, extras.mm);
    const displayOpen = choices.find(n => candidate === n || candidate === String(n));
    const format = [input.format, previous?.values.format].find(v => typeof v === "string" && own(formats, v)) || "rawjpeg";
    const variant = slot.options[0].choices.find(([id]) => id === input.variant)?.[0] || "base";
    const s = {...slot.base, ...extras, lens, format, variant};
    if (displayOpen !== undefined) s.displayOpen = displayOpen;
    if (variant === "indoor") {
      s.licht = "daemm";
      if (input.keepDepth === true || input.keepDepth === "true" || input.keepDepth === "1") s.keepDepth = true;
    }
    if (variant === "rows") { s.motiv = "gruppe"; s.look = "sweet"; }
    if (variant === "near") s.depth = "near";
    if (variant === "tripod") s.support = "tripod";
    return s;
  }

  function exposure(slot, state) {
    const {open, conservative} = camera.apertureLimits(state.lens, state.mm, state.displayOpen);
    const action = slot.intent === "action";
    const still = slot.intent === "still";
    const v = state.variant;
    const tripod = v === "tripod";
    const mode = action ? "M" : "A";
    let desired = still ? 8 : action ? 4 : 2.8;
    let seconds = 1 / 1000;
    let uncertainTime = false;
    if (v === "rows") desired = 5.6;
    if (v === "open" || v === "hand") desired = 0;
    if (v === "near") desired = 11;
    if (v === "faster") seconds = 1 / 2000;
    if (v === "indoor") {
      if (!state.keepDepth && open < 4) desired = 2.8;
      else seconds = 1 / 500;
      // At a variable zoom the hall choice can flip between opening up and slowing down.
      uncertainTime = !state.keepDepth && conservative && camera.profiles[state.lens].opening[0] < 4;
    }
    if (v === "highlights") {
      const current = Math.max(4, open);
      desired = current <= 4 ? 5.6 : current <= 4.5 ? 6.3 : current <= 5 ? 7.1 : 8;
    }
    const aperture = Math.max(desired, open);
    const unknownOpen = conservative && (desired < open || (v === "highlights" && camera.profiles[state.lens].opening[0] < open));
    const iso = tripod ? {kind: "fixed", value: 100} : {kind: "auto", min: 100, max: action ? 12800 : 6400};
    const shutter = action ? {kind: "fixed", seconds} : tripod ? {kind: "metered"}
      : still ? {kind: "minAutoStandard"} : {kind: "minAuto", seconds: 1 / 250};
    return {aperture, iso, mode, shutter, tripod, unknownOpen, uncertainTime};
  }

  function fields(slot, s, e) {
    const rows = [];
    function row(key, label, code, value, source = sources.memory, unit = "") {
      rows.push({key, label, code, value, source, unit});
    }
    const people = slot.intent !== "still";
    const info = camera.profiles[s.lens];
    row("mode", "Aufnahmemodus", e.mode, e.mode);
    const apertureText = fLabel(e.aperture) + (e.unknownOpen ? " vorläufig · lies die kleinste F-Zahl am Display ab" : "");
    row("aperture", "Blende", e.aperture, apertureText, info.source, "f");
    if (e.shutter.kind === "fixed") {
      const timeText = shutterLabel(e.shutter.seconds) + (e.uncertainTime ? " falls die Blende bereits ganz offen ist" : "");
      row("time", "Feste Belichtungszeit", e.shutter.seconds, timeText, sources.memory, "s");
    }
    if (e.shutter.kind === "minAuto") row("threshold", "ISO AUTO Min. VS", e.shutter.seconds, shutterLabel(e.shutter.seconds), sources.threshold, "s");
    if (e.shutter.kind === "minAutoStandard") row("threshold", "ISO AUTO Min. VS", "standard", "Standard (brennweitenabhängig)", sources.threshold);
    if (e.iso.kind === "auto") {
      row("iso", "ISO", "auto", "Auto", sources.iso);
      row("isoMin", "Auto-ISO-Untergrenze", e.iso.min, "ISO " + e.iso.min, sources.iso, "ISO");
      row("isoMax", "Auto-ISO-Obergrenze", e.iso.max, "ISO " + e.iso.max, sources.iso, "ISO");
    } else row("iso", "ISO", e.iso.value, "ISO " + e.iso.value, sources.iso, "ISO");
    row("ev", "Belichtungskorrektur", 0, "0 EV", sources.ev, "EV");
    row("metering", "Messmodus", "multi", "Multi", sources.metering);
    row("focus", "Fokusmodus", people ? "AF-C" : "AF-S", people ? "AF-C" : "AF-S", sources.focus);
    row("field", "Fokusfeld", people ? "trackingSpotM" : "spotM", people ? "Tracking: Flexible Spot M" : "Flexible Spot M", sources.field);
    row("eye", "Ges/AugPrio. bei AF", people, people ? "Ein" : "Aus", sources.eye);
    if (people) row("subject", "Motiverkennung", "human", "Mensch", sources.eye);
    if (info.focusSwitch) row("afSwitch", "Schalter am Objektiv", "AF", "AF", info.source);
    const driveId = e.tripod ? "timer2" : slot.intent === "action" ? "continuousMid" : "single";
    row("drive", "Bildfolge", driveId, {single: "Einzelaufnahme", timer2: "Selbstauslöser 2 s", continuousMid: "Serienaufnahme Mid"}[driveId], sources.drive);
    if (slot.intent === "action") row("ael", "AEL mit Auslöser", "autoOrOff", "Auto oder Aus", sources.drive);
    row("wb", "Weißabgleich", "AWB", "Auto (AWB)", sources.wb);
    row("format", "Dateiformat", s.format, formats[s.format], sources.format);
    row("silent", "Geräuschlose Auf.", false, "Aus", sources.silent);
    row("efcs", "Elekt. 1.Verschl.vorh.", false, "Aus", sources.curtain);
    if (info.stabilizer !== "ohne") row("steady", "SteadyShot", !e.tripod, e.tripod ? "Aus" : "Ein", sources.steady);
    return rows;
  }

  function snapshot(slot, s, rows) {
    const result = {version: 2, intent: slot.intent, slot: slot.id, medium: slot.medium, lens: s.lens, mm: s.mm,
      values: Object.fromEntries(rows.map(({key, code}) => [key, code]))};
    if (s.displayOpen !== undefined) result.displayOpen = s.displayOpen;
    return result;
  }

  function savedSetup(slot, record) {
    if (!object(record) || record.version !== 2 || record.intent !== slot.intent || record.slot !== slot.id ||
        record.medium !== slot.medium || typeof record.lens !== "string" || !own(camera.profiles, record.lens) ||
        !Number.isInteger(record.mm) || !object(record.values) || !own(record.values, "mode")) return null;
    const input = {lens: record.lens, mm: record.mm, format: record.values.format, displayOpen: record.displayOpen};
    const s = selectionFor(slot, input, null);
    if (s.mm !== record.mm || s.displayOpen !== record.displayOpen) return null;
    const rows = fields(slot, s, exposure(slot, s));
    // Keep known elements of a partial local observation. Never render raw storage or accept
    // a foreign intent as a new confirmation. Versioned historical records have their own reader.
    if (!Object.entries(record.values).every(([key, code]) => rows.some(row => row.key === key && row.code === code))) return null;
    return {state: s, rows: rows.filter(row => own(record.values, row.key)), record};
  }

  function recommendation(slot, s, e, rows) {
    const byKey = Object.fromEntries(rows.map(row => [row.key, row]));
    const v1Shutter = e.shutter.kind === "minAutoStandard" ? {kind: "metered"} : {...e.shutter};
    const supported = !e.unknownOpen && !e.uncertainTime && e.aperture >= camera.apertureLimits(s.lens, s.mm).open;
    const transferNote = (e.unknownOpen || e.uncertainTime) ? "Lies bei diesem Zoom die kleinste wählbare F-Zahl am Display ab."
      : !supported ? "Das v1-Profil kann die abgelesene Zwischenöffnung nicht belegen. Stell die Blende an der Kamera ein."
      : e.shutter.kind === "minAutoStandard" ? "Die Kamera misst die Zeit in A. Stell für das Teilprofil „ISO AUTO Min. VS“ an der Kamera auf „Standard“." : "";
    const profile = supported ? {version: 1, model: "ILCE-6400", mode: e.mode, lens: s.lens, focalMm: s.mm,
      aperture: e.aperture, iso: {...e.iso}, shutter: v1Shutter} : null;
    const t = e.shutter.kind === "fixed" ? byKey.time.value : e.shutter.kind === "minAuto" ? byKey.threshold.value
      : e.shutter.kind === "minAutoStandard" ? "Standard" : "Gemessen";
    const how = e.mode === "M" ? "Stell die Zeit auf " + t + ". Auto ISO gleicht die Helligkeit innerhalb seiner Grenzen aus."
      : e.tripod ? "Die Kamera misst die Zeit in A bei ISO 100." : "Die Kamera misst die Zeit in A. ISO AUTO Min. VS: " + t +
        ". Am ISO-Maximum kann die tatsächliche Zeit länger werden.";
    const stability = byKey.steady ? (e.tripod ? "Schalte OSS oder VC auf dem festen Stativ aus." : "Schalte OSS oder VC für die Aufnahme aus der Hand ein.")
      : "Dieses Objektiv hat keinen optischen Stabilisator.";
    const warning = [];
    if (e.unknownOpen || e.uncertainTime) warning.push("Die Öffnung bei diesem Zoom ist noch unbekannt. " + fLabel(e.aperture) + " ist ein vorläufiger Startwert. Lies die kleinste F-Zahl am Display ab.");
    if (slot.intent === "people" && s.mm * 1.5 > 250) warning.push("Prüfe bei " + s.mm + " mm die tatsächliche Zeit. 1/250 s kann aus der Hand zu lang sein.");
    return {slot: "MR " + slot.id, mode: e.mode, aperture: e.aperture, f: numberLabel(e.aperture), fl: s.mm + " mm",
      shutter: e.shutter, actualTime: null, t, ss: t, how,
      isoTarget: e.iso, iso: e.iso.kind === "auto" ? "Auto " + e.iso.min + "–" + e.iso.max : e.iso.value + " (fest)",
      evn: 0, ev: "0 EV", metering: byKey.metering.value, meteringId: byKey.metering.code,
      focus: byKey.focus.code, fs: byKey.field.value, field: byKey.field.value, fieldId: byKey.field.code,
      drive: byKey.drive.value, drs: byKey.drive.value, driveId: byKey.drive.code, wb: "AWB", formatLabel: byKey.format.value,
      tripod: e.tripod, stability, w: warning, reason: slot.tip, tip: [slot.tip], steps: [], profile, transferNote,
      sources: [{name: "Sony · Speicherabruf", url: sources.memory}, {name: "Sony · ISO AUTO Min. VS", url: sources.threshold},
        {name: "Hersteller · Objektiv", url: camera.profiles[s.lens].source}]};
  }

  function plan(id, input = {}, record = null, oldRecord = null) {
    const slot = slots.find(item => item.id === id);
    if (!slot) return null;
    const prefs = object(input) ? input : {};
    const saved = savedSetup(slot, record);
    const historical = !saved && oldRecord && archive.plan(id, {}, oldRecord).confirmed ? oldRecord : null;
    const prior = saved?.record || historical;
    const selection = selectionFor(slot, prefs, prior);
    const defaults = selectionFor(slot, {...selection, variant: "base"}, prior);
    const baseExposure = exposure(slot, defaults);
    const baseRows = fields(slot, defaults, baseExposure);
    const e = exposure(slot, selection);
    const targetSettings = fields(slot, selection, e);
    const recommended = recommendation(slot, selection, e, targetSettings);
    const previous = prior?.values || {};
    const limits = camera.apertureLimits(selection.lens, selection.mm, selection.displayOpen);
    const opticsChanged = prior && (selection.lens !== prior.lens || selection.mm !== prior.mm);
    for (const row of targetSettings) {
      const uncertain = row.key === "aperture" && (e.unknownOpen || (opticsChanged &&
        (previous.aperture < limits.open || previous.aperture > limits.closed))) ||
        row.key === "time" && e.uncertainTime;
      if (uncertain) row.status = "check";
      else if (!prior) row.status = "setup";
      else if (!own(previous, row.key)) row.status = "check";
      else row.status = previous[row.key] === row.code ? "ready" : "change";
    }
    const checks = targetSettings.filter(row => row.status === "check");
    if (prefs.opticsKnown === false) checks.unshift({key: "optics", label: "Montiertes Objektiv", code: selection.lens,
      value: camera.profiles[selection.lens].s + " · " + selection.mm + " mm", status: "check"});
    const steps = targetSettings.filter(row => row.status === "change");
    const confirmed = Boolean(saved);
    const status = !confirmed ? "setup" : steps.length ? "change" : checks.length ? "check" : "ready";
    recommended.steps = [...steps.map(row => "Stell „" + row.label + "“ auf " + row.value + "."),
      ...checks.map(row => "Vergleiche „" + row.label + "“ mit " + row.value + ".")];
    const targetBaseline = snapshot(slot, defaults, baseRows);
    return {version: 2, intent: slot.intent, archived: false, slot, selection, defaults, recommendation: recommended, status, confirmed,
      baseline: saved?.record || targetBaseline, targetBaseline, canConfirm: !baseExposure.unknownOpen && selection.variant === "base",
      settings: saved?.rows || baseRows, targetSettings, steps, checks};
  }

  const api = {slots, plan, archiveSlots: archive.slots, archivePlan: archive.plan};
  if (commonJS) module.exports = api;
  else globalThis.SlotGuide = api;
})();
