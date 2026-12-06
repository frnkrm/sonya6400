/* Gemeinsames Importformat für Website, Simulation und lokalen USB-Adapter. */
(function () {
  "use strict";
  const camera = typeof module === "object" && module.exports ? require("./camera.js") : globalThis.CameraGuide;

  function fields(object, names, section) {
    if (!object || typeof object !== "object" || Array.isArray(object)) {
      throw new Error(section + " fehlt oder hat das falsche Format.");
    }
    for (const name of names) {
      if (!Object.hasOwn(object, name)) throw new Error(section + " enthält das Pflichtfeld „" + name + "“ nicht.");
    }
    for (const name of Object.keys(object)) {
      if (!names.includes(name)) throw new Error(section + " enthält das unbekannte Feld „" + name + "“.");
    }
  }

  function number(value, min, max, field, format = n => n.toLocaleString("de-DE")) {
    if (!Number.isFinite(value) || value < min || value > max) {
      const range = min === max ? format(min) : format(min) + " bis " + format(max);
      throw new Error("Prüfe „" + field + "“ in deiner Datei. Erlaubt ist " + range + ".");
    }
    return value;
  }

  function isoNumber(value, maximum) {
    if (!Number.isInteger(value)) throw new Error("Gib ISO in deiner Datei als ganze Zahl an.");
    return number(value, 100, maximum, "ISO");
  }

  function validateISO(iso) {
    if (iso?.kind === "fixed") {
      fields(iso, ["kind", "value"], "ISO");
      return {kind: "fixed", value: isoNumber(iso.value, 102400)};
    }
    if (iso?.kind === "auto") {
      fields(iso, ["kind", "min", "max"], "Auto ISO");
      const min = isoNumber(iso.min, 32000);
      const max = isoNumber(iso.max, 32000);
      if (min > max) throw new Error("Prüfe die Auto-ISO-Grenzen in deiner Datei. Die Untergrenze liegt über der Obergrenze.");
      return {kind: "auto", min, max};
    }
    throw new Error("Gib für ISO in deiner Datei „fixed“ oder „auto“ an.");
  }

  function validateShutter(shutter, mode, iso) {
    const kind = shutter?.kind;
    if (mode === "A" && kind === "metered") {
      fields(shutter, ["kind"], "Belichtungsautomatik");
      return {kind};
    }
    if (kind === "minAuto" && (mode !== "A" || iso.kind !== "auto")) {
      throw new Error("Wähle für „ISO AUTO Min. VS“ im Profil Modus A mit Auto ISO.");
    }
    if (mode === "M" && kind !== "fixed") throw new Error("Gib im Profil für Modus M eine feste Belichtungszeit an.");
    if (mode === "A" && kind !== "minAuto") throw new Error("Wähle für Modus A eine gemessene Zeit oder die Umschaltschwelle „ISO AUTO Min. VS“.");
    fields(shutter, ["kind", "seconds"], "Belichtungszeit");
    return {kind, seconds: number(shutter.seconds, 1 / 4000, 30, "Belichtungszeit", n => n < 1 ? "1/" + (1 / n) + " s" : n + " s")};
  }

  function validate(profile) {
    fields(profile, ["version", "model", "mode", "lens", "focalMm", "aperture", "iso", "shutter"], "Das Profil");
    if (profile.version !== 1) throw new Error("Unbekannte Profilversion. Wähle eine Datei mit Profilversion 1.");
    if (profile.model !== "ILCE-6400") throw new Error("Wähle ein Profil für die Sony ILCE-6400.");
    if (!["A", "M"].includes(profile.mode)) throw new Error("Gib im Profil Modus A oder M an.");
    if (typeof profile.lens !== "string" || !Object.hasOwn(camera.profiles, profile.lens)) throw new Error("Wähle eine Datei für ein Objektiv aus dem Objektivkatalog.");
    const [wide, tele] = camera.profiles[profile.lens].range;
    const focalMm = number(profile.focalMm, wide, tele, "Brennweite", n => n.toLocaleString("de-DE") + " mm");
    const limits = camera.apertureLimits(profile.lens, focalMm);
    const aperture = number(profile.aperture, limits.open, limits.closed, "Blende", n => "f/" + n.toLocaleString("de-DE"));
    const iso = validateISO(profile.iso);
    const shutter = validateShutter(profile.shutter, profile.mode, iso);
    return {version: 1, model: profile.model, mode: profile.mode, lens: profile.lens, focalMm, aperture, iso, shutter};
  }

  const api = {validate};
  if (typeof module === "object" && module.exports) module.exports = api;
  else globalThis.TransferProfile = api;
})();
