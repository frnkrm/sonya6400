/* Aufnahmeplanung mit Sekunden und Millimetern. Funktioniert ohne Browser. */
(function () {
  "use strict";

  function decimal(value) {
    const str = String(value).trim().replace(",", ".");
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(str)) return NaN;
    return Number(str);
  }

  function seconds(value) {
    const parts = String(value).trim().split("/");
    if (parts.length > 2) return NaN;
    const result = decimal(parts[0]) / (parts.length === 2 ? decimal(parts[1]) : 1);
    return Number.isFinite(result) && result > 0 ? result : NaN;
  }

  function filterPlan(baseInput, setting, reverse) {
    const base = seconds(baseInput);
    if (!Number.isFinite(base)) throw Error("Gib eine positive Ausgangszeit ein, zum Beispiel 1/125.");
    const target = reverse ? seconds(setting) : base * 2 ** decimal(setting);
    if (!Number.isFinite(target) || target < base) {
      throw Error(reverse ? "Wähle eine Zielzeit, die mindestens der Ausgangszeit entspricht." : "Gib eine gültige Anzahl ND-Stufen ab 0 ein.");
    }
    const stops = reverse ? Math.log2(target) - Math.log2(base) : decimal(setting);
    return { time: target, stops };
  }

  function intervalPlan(gapInput, countInput, timeInput, rateInput, delayInput = 1) {
    const gap = decimal(gapInput), count = decimal(countInput);
    const exposure = seconds(timeInput), rate = decimal(rateInput);
    const delay = decimal(delayInput);
    if (!Number.isInteger(delay) || delay < 1 || delay > 5999) throw Error("Wähle eine Startverzögerung von 1 bis 5999 ganzen Sekunden.");
    if (!Number.isInteger(gap) || gap < 1 || gap > 60) throw Error("Wähle einen ganzen Abstand von 1 bis 60 Sekunden.");
    if (!Number.isInteger(count) || count < 1 || count > 9999) throw Error("Wähle 1 bis 9999 Einzelbilder.");
    if (!Number.isFinite(exposure) || exposure < 1 / 4000 || exposure > 30) throw Error("Wähle für die Intervallaufnahme eine Zeit von 1/4000 s bis 30 s.");
    if (!Number.isFinite(rate) || rate <= 0) throw Error("Gib eine positive Wiedergaberate in Bildern pro Sekunde ein.");
    const lastStart = (count - 1) * gap;
    const span = lastStart + exposure, movie = count / rate;
    if (!Number.isFinite(span) || !Number.isFinite(movie)) throw Error("Wähle eine höhere Wiedergaberate, damit der Rechner die Dauer anzeigen kann.");
    return {delay, lastStart, span, total: delay + span, movie, overlap: count > 1 && exposure >= gap};
  }

  function hyperfocal(focal, aperture, tolerance) {
    const c = decimal(tolerance);
    if (![focal, aperture, c].every(n => Number.isFinite(n) && n > 0)) throw Error("Gib eine positive Schärfetoleranz in mm ein.");
    const distance = (focal * focal / (aperture * c) + focal) / 1000;
    if (!Number.isFinite(distance)) throw Error("Wähle eine größere Schärfetoleranz.");
    return distance;
  }

  function bulbPlan(timeInput, noiseReduction, silent, drive) {
    if (silent) throw Error("Schalte für BULB zuerst die lautlose Aufnahme aus.");
    if (drive !== "single") throw Error("Wähle für BULB Einzelaufnahme und schalte Auto HDR aus.");
    const time = seconds(timeInput);
    if (!Number.isFinite(time) || time < 1 || !Number.isSafeInteger(Math.ceil(time * 2000))) {
      throw Error("Gib für den Langzeit-Timer eine gültige Belichtungszeit ab 1 Sekunde ein.");
    }
    return { time, total: noiseReduction ? 2 * time : time };
  }

  const calculations = {decimal, seconds, filterPlan, intervalPlan, hyperfocal, bulbPlan};
  if (typeof module === "object" && module.exports) module.exports = calculations;
  else globalThis.PhotoCalculations = calculations;
})();
