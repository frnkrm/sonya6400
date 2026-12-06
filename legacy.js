/* Motive im freien Kompass. Das Archiv rekonstruiert frühere Aufnahmeziele. */
(function () {
  "use strict";
  const profiles = typeof module === "object" && module.exports ? require("./lens-catalog.js") : globalThis.LensCatalog;

  function calculate(s, {historical = false} = {}) {
    const lens = profiles[s.lens];
    const dark = ["daemm", "nacht"].includes(s.licht);
    const sunny = s.licht === "tag";
    const group = s.motiv === "gruppe";
    const portrait = s.motiv === "portrait";
    const city = s.motiv === "city";
    const arch = city && s.look === "sweet";
    const mode = dark && !arch && !group ? "M" : "A";
    const slot = !historical ? "Freie Einstellungen" : arch ? "Stativ-Modus (kein MR)" : group ? "SD M1 (Slot 4)"
      : dark ? (city ? "SD M2 (Slot 5)" : "MR 3 (Slot 3)")
      : portrait ? "MR 2 (Slot 2)" : "MR 1 (Slot 1)";
    const aperture = arch ? 8 : group ? (sunny ? 5.6 : 4)
      : s.look === "bokeh" ? lens.open : dark ? lens.dim : sunny ? lens.daylight : lens.cloudy;
    const movement = {steh: 0, geh: 1, act: 2}[s.bew];
    const tele = s.lens === "t210";
    let denominator = null;
    if (mode === "M") {
      denominator = tele ? [250, 500, 1000][movement]
        : city ? [30, 60, 250][movement] : [60, 125, 250][movement];
    } else if (!arch) {
      denominator = (group && dark ? [60, 125, 250] : tele ? [250, 500, 1000] : [125, 250, 500])[movement];
    }
    const maxISO = mode === "A" ? (dark ? 6400 : sunny ? 1600 : 3200)
      : city && movement < 2 ? 3200 : movement === 2 || s.licht === "nacht" ? 12800 : 6400;
    const isoTarget = arch ? {kind: "fixed", value: 100} : {kind: "auto", min: 100, max: maxISO};
    const evn = !historical || arch ? 0 : city ? (dark ? -0.7 : -0.3)
      : sunny && s.motiv === "street" ? -0.3 : portrait && s.licht === "wolke" ? 0.3 : 0;
    const driveId = arch ? "timer2" : portrait ? "continuousLo"
      : city && dark && !movement ? "single" : "continuousMid";
    const drive = {timer2: "Selbstauslöser 2 s", continuousLo: "Serienbild Lo", single: "Einzelbild", continuousMid: "Serienbild Mid"}[driveId];
    const fieldId = portrait ? "trackingSpotM" : group ? "zone" : city ? "spotM" : "trackingZone";
    const field = {trackingSpotM: historical ? "Tracking: Spot M + Augen-AF" : "Tracking: Flexible Spot M",
      zone: historical ? "Zone auf die vordere Reihe" : "Zone", spotM: "Flexible Spot M", trackingZone: "Tracking: Zone"}[fieldId];
    return {
      framingSuggestion: typeof lens.framing === "string" ? lens.framing : lens.framing[s.motiv],
      groupDistance: group ? lens.groupDistance : null,
      mode, arch, dark, slot, aperture, denominator, isoTarget, evn, ev: (evn > 0 ? "+" : "") + evn.toLocaleString("de-DE").replace("-", "−") + " EV",
      driveId, drive, drs: drive, focus: arch ? "AF-S" : city && !movement ? "DMF oder AF-S" : "AF-C",
      fs: historical ? (portrait ? "Spot M" : city ? "Flex. Spot M" : "Zone") : field,
      fieldId, field,
      wb: sunny ? "Tageslicht / AWB" : s.licht === "wolke" ? "Wolkig / AWB" : "AWB"
    };
  }
  const compass = {profiles, calculate};
  if (typeof module === "object" && module.exports) module.exports = compass;
  else globalThis.LegacyCompass = compass;
})();
