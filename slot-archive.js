/* Historische v15-Belegung für vorhandene Kameraprofile und alte Einstellungslinks. */
(function () {
  "use strict";
  const commonJS = typeof module === "object" && module.exports;
  const camera = commonJS ? require("./camera.js") : globalThis.CameraGuide;
  const compass = commonJS ? require("./legacy.js") : globalThis.LegacyCompass;

  const movement = {key: "bew", label: "Person", choices: [["steh", "Steht still"], ["geh", "Geht"]]};
  const background = {key: "look", label: "Hintergrund", choices: [["sweet", "Mehr zeigen"], ["bokeh", "Weich zeichnen"]]};
  const slots = [
    {id: "1", name: "Alltag & Straße", medium: "internal", description: "Spaziergang und Street",
      tip: "Prüfe bei gehenden Menschen die tatsächliche Zeit im Sucher. Am ISO-Limit kann sie länger werden.",
      base: {motiv: "street", licht: "tag", bew: "geh", look: "sweet"}, options: [movement, background]},
    {id: "2", name: "Porträt & Mode", medium: "internal", description: "Menschen, Posen und Outfits",
      tip: "Fokussiere auf das nähere Auge. Wähle für eine Ganzkörperaufnahme „Ganzes Outfit“.",
      base: {motiv: "portrait", licht: "tag", bew: "steh", look: "bokeh"},
      options: [movement, {key: "look", label: "Bildziel", choices: [["bokeh", "Gesicht freistellen"], ["sweet", "Ganzes Outfit"]]}]},
    {id: "3", name: "Porträt bei wenig Licht", medium: "internal", description: "Innenraum und Nacht",
      tip: "Dreh das Gesicht zur nächsten Lichtquelle. Schalte bei Streifen unter LED-Licht die lautlose Aufnahme aus.",
      base: {motiv: "portrait", licht: "daemm", bew: "steh", look: "bokeh"},
      options: [movement, {key: "licht", label: "Licht", choices: [["daemm", "Raumlicht"], ["nacht", "Nacht"]]}]},
    {id: "M1", name: "Gruppe", medium: "card", description: "Mehrere Gesichter scharf abbilden",
      tip: "Stell alle möglichst gleich weit von der Kamera entfernt auf. Vergrößere die Gesichter vorne und hinten im Foto.",
      base: {motiv: "gruppe", licht: "tag", bew: "steh", look: "sweet"},
      options: [movement, {key: "licht", label: "Licht", choices: [["tag", "Hell"], ["daemm", "Wenig Licht"]]}]},
    {id: "M2", name: "Neon & Stadt bei Nacht", medium: "card", description: "Lichter aus der Hand",
      tip: "Prüfe helle Schriftzüge im Probebild. Nimm das nächste Foto etwas dunkler auf, wenn die Schrift ihre Farbe verliert.",
      base: {motiv: "city", licht: "nacht", bew: "geh", look: "bokeh"},
      options: [{key: "bew", label: "Bewegung", choices: [["geh", "Langsam"], ["act", "Schnell"]]}]},
    {id: "M3", name: "Landschaft & Details", medium: "card", description: "Auch für Architektur und Produkte",
      tip: "Vergrößere die nächste und die fernste wichtige Kante im Foto. Wackelt das Stativ beim Auslösen, nutze den Selbstauslöser mit 2 s.",
      base: {motiv: "landscape", licht: "tag", bew: "steh", look: "sweet"},
      options: [{key: "depth", label: "Schärfebereich", choices: [["far", "Eine Entfernung"], ["near", "Nah bis fern"]]},
        {key: "support", label: "Kamera", choices: [["hand", "Aus der Hand"], ["tripod", "Auf dem Stativ"]]}]},
    {id: "M4", name: "Sport & Action", medium: "card", description: "Schnelle Bewegung einfrieren",
      tip: "Zieh die Kamera mit dem Motiv mit. Bei wenig Licht bietet 1/500 s mehr Spielraum. Schnelle Hände und Füße können verwischen.",
      base: {motiv: "street", licht: "tag", bew: "act", look: "bokeh"},
      options: [{key: "licht", label: "Licht", choices: [["tag", "Hell"], ["daemm", "Wenig Licht"]]}]}
  ];

  function selectionFor(slot, input, useOptions) {
    const lens = typeof input.lens === "string" && Object.hasOwn(camera.profiles, input.lens) ? input.lens : "tam";
    const state = {...slot.base, lens, ...camera.normalize({mm: input.mm}, {lens})};
    if (useOptions) {
      for (const {key, choices} of slot.options) {
        if (choices.some(([id]) => id === input[key])) state[key] = input[key];
      }
    }
    return state;
  }

  function recommend(slot, state) {
    const base = state.motiv === "landscape" ? null : compass.calculate(state, {historical: true});
    if (slot.id === "2" && state.look === "sweet") base.aperture = 5.6;
    // Keep several rows of faces in focus even in poor light.
    if (slot.id === "M1") base.aperture = 5.6;
    if (slot.id === "M4") {
      base.mode = "M";
      base.denominator = state.licht === "tag" ? 1000 : 500;
      base.isoTarget = {kind: "auto", min: 100, max: state.licht === "tag" ? 6400 : 12800};
      base.evn = 0;
      base.ev = "0 EV";
    }
    if (base && state.motiv === "portrait") {
      base.fs = "Tracking: Flexible Spot M";
      base.field = "Tracking: Flexible Spot M";
    }
    if (base && state.motiv === "gruppe") base.field = "Zone";
    const result = camera.recommend(state, base);
    result.slot = "MR " + slot.id;
    result.wb = "AWB";
    result.fs = result.field;
    if (slot.id === "M3") {
      result.driveId = "single";
      result.drive = result.drs = "Einzelbild";
    }
    if (slot.id === "M4") result.reason = "Die feste Zeit begrenzt Bewegungsunschärfe. Bei zu wenig Licht kann das Foto am Auto-ISO-Limit dunkel werden.";
    return result;
  }

  function settingsFor(state, r) {
    const rows = [];
    function row(key, label, code, display = String(code)) { rows.push({key, label, code, value: display}); }
    row("mode", "Aufnahmemodus", r.mode);
    row("aperture", "Blende", r.aperture, "f/" + String(r.aperture).replace(".", ","));
    if (r.shutter.kind === "fixed") row("time", "Belichtungszeit", r.shutter.seconds, r.t);
    if (r.shutter.kind === "minAuto") row("threshold", "ISO AUTO Min. VS", r.shutter.seconds, r.t);
    const iso = r.isoTarget;
    if (iso.kind === "auto") {
      row("iso", "ISO", "auto", "Auto");
      row("isoMin", "Auto-ISO-Untergrenze", iso.min);
      row("isoMax", "Auto-ISO-Obergrenze", iso.max);
    } else {
      row("iso", "ISO", iso.value);
    }
    if (r.evn !== null) row("ev", "Belichtungskorrektur", r.evn, (r.evn > 0 ? "+" : "") + String(r.evn).replace(".", ",").replace("-", "−") + " EV");
    row("focus", "Fokusmodus", r.focus);
    row("field", "Fokusfeld", r.fieldId, r.field);
    if (["trackingSpotM", "trackingZone"].includes(r.fieldId)) row("subject", "Motiverkennung", "human", "Mensch");
    if (state.motiv === "portrait") row("eye", "Gesichts-/Augenpriorität im AF", true, "Ein");
    row("drive", "Bildfolge", r.driveId, r.drive);
    row("wb", "Weißabgleich", r.wb);
    row("format", "Dateiformat", state.format, r.formatLabel);
    if (camera.profiles[state.lens].stabilizer !== "ohne") row("steady", "SteadyShot", !r.tripod, r.tripod ? "Aus" : "Ein");
    return rows;
  }

  function snapshot(slot, state, rows) {
    const options = Object.fromEntries(slot.options.map(({key}) => [key, state[key]]));
    const values = Object.fromEntries(rows.map(({key, code}) => [key, code]));
    return {version: 1, slot: slot.id, lens: state.lens, mm: state.mm, options, values};
  }

  function savedSetup(slot, record) {
    // Confirmation belongs to these exact registration values, independent of the currently mounted lens.
    if (record?.version !== 1 || record.slot !== slot.id || typeof record.lens !== "string" ||
        !Object.hasOwn(camera.profiles, record.lens) || !Number.isInteger(record.mm) ||
        !record.options || typeof record.options !== "object" || Array.isArray(record.options)) return null;
    for (const {key, choices} of slot.options) {
      if (!Object.hasOwn(record.options, key) || !choices.some(([id]) => id === record.options[key])) return null;
    }
    const state = selectionFor(slot, {...record.options, lens: record.lens, mm: record.mm}, true);
    if (state.mm !== record.mm) return null;
    const rows = settingsFor(state, recommend(slot, state));
    const values = record.values;
    if (!values || typeof values !== "object" || Object.keys(values).length !== rows.length ||
        !rows.every(({key, code}) => Object.hasOwn(values, key) && values[key] === code)) return null;
    return {state, rows};
  }

  function plan(id, input = {}, record = null) {
    const slot = slots.find(item => item.id === id);
    if (!slot) return null;
    const prefs = input && typeof input === "object" ? input : {};
    const selection = selectionFor(slot, prefs, true);
    const recommendation = recommend(slot, selection);
    const targetSettings = settingsFor(selection, recommendation);
    const saved = savedSetup(slot, record);
    const defaults = saved ? saved.state : selectionFor(slot, prefs, false);
    const settings = saved ? saved.rows : settingsFor(defaults, recommend(slot, defaults));
    const baseline = snapshot(slot, defaults, settings);
    const targetBaseline = snapshot(slot, selection, targetSettings);
    const steps = [];
    const checks = [];
    if (saved) {
      const previous = baseline.values;
      const limits = camera.apertureLimits(selection.lens, selection.mm);
      for (const row of targetSettings) {
        if (previous[row.key] === row.code) continue;
        // A newly applicable field has no confirmed prior value. A slower lens may already
        // have limited the recalled aperture. The display settles both cases.
        const apertureLimited = row.key === "aperture" && (previous.aperture < limits.open || previous.aperture > limits.closed);
        if (!Object.hasOwn(previous, row.key) || apertureLimited) checks.push(row);
        else steps.push(row);
      }
    }
    recommendation.steps = [...steps.map(row => "Stell „" + row.label + "“ auf " + row.value + "."),
      ...checks.map(row => "Vergleiche „" + row.label + "“ am Display mit " + row.value + ".")];
    return {archived: true, slot, intent: "v15-" + id, selection, recommendation, defaults, baseline, settings,
      targetBaseline, targetSettings, steps, checks, confirmed: Boolean(saved)};
  }

  const api = {slots, plan};
  if (commonJS) module.exports = api;
  else globalThis.SlotArchive = api;
})();
