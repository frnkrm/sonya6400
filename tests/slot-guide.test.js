"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const guide = require("../slot-guide.js");
const {archiveSlots: slots, archivePlan: plan} = guide;
const camera = require("../camera.js");
const transfer = require("../transfer-profile.js");

test("Die fünf bisherigen Plätze behalten ihre Zuordnung; M3 und M4 ergänzen Landschaft und Sport", () => {
  const expected = [
    ["1", "street", "A"], ["2", "portrait", "A"], ["3", "portrait", "M"],
    ["M1", "gruppe", "A"], ["M2", "city", "M"], ["M3", "landscape", "A"], ["M4", "street", "M"]
  ];
  assert.deepEqual(slots.map(slot => slot.id), expected.map(([id]) => id));
  for (const [id, motiv, mode] of expected) {
    const slot = slots.find(item => item.id === id);
    assert.equal(slot.medium, id.startsWith("M") ? "card" : "internal");
    const initial = plan(id);
    assert.equal(initial.confirmed, false);
    assert.deepEqual(initial.steps, []);
    assert.equal(initial.selection.motiv, motiv);
    assert.equal(initial.recommendation.mode, mode);
    assert.equal(initial.recommendation.slot, "MR " + id);
    assert.ok(slot.options.length <= 3);
    const recalled = plan(id, {}, JSON.parse(JSON.stringify(initial.baseline)));
    assert.equal(recalled.confirmed, true);
    assert.deepEqual(recalled.steps, []);
    assert.deepEqual(recalled.checks, []);
  }
});

test("Nur tatsächliche Abweichungen zur geprüften Basis erscheinen", () => {
  const {baseline} = plan("M3");
  assert.deepEqual(plan("M3", {depth: "near"}, baseline).steps, [
    {key: "aperture", label: "Blende", code: 11, value: "f/11"}
  ]);
  const tripod = plan("M3", {support: "tripod"}, baseline);
  assert.deepEqual(tripod.recommendation.shutter, {kind: "metered"});
  assert.deepEqual(tripod.steps.map(row => row.key), ["iso", "steady"]);
  assert.equal(tripod.recommendation.drs, "Einzelbild");
  const sigma = plan("M3", {lens: "sg16", support: "tripod"}, baseline);
  assert.deepEqual(sigma.steps.map(row => row.key), ["iso"]);
  assert.equal(plan("M1", {licht: "daemm"}).recommendation.aperture, 5.6);
  const dim = plan("3", {licht: "nacht"}, plan("3").baseline);
  assert.deepEqual(dim.steps.map(row => [row.key, row.value]), [["isoMax", "12800"]]);
});

test("Bei bestätigter Variante wird gegen genau diese Variante und frühere Optik verglichen", () => {
  const first = plan("2", {lens: "sg16", look: "sweet"});
  const record = JSON.parse(JSON.stringify(first.targetBaseline));
  assert.equal(first.recommendation.aperture, 5.6);
  const matching = plan("2", {lens: "sg16", look: "sweet"}, record);
  assert.equal(matching.confirmed, true);
  assert.deepEqual(matching.steps, []);
  const portrait = plan("2", {lens: "sg16", look: "bokeh"}, record);
  assert.deepEqual(portrait.steps.map(row => [row.key, row.value]), [["aperture", "f/1,4"]]);
  const tele = plan("2", {lens: "t210", mm: 210, look: "bokeh"}, record);
  assert.equal(tele.settings.find(row => row.key === "aperture").value, "f/5,6");
  assert.equal(tele.checks.find(row => row.key === "aperture").value, "f/6,3");
  assert.equal(tele.checks.find(row => row.key === "steady").value, "Ein");
  assert.deepEqual(tele.steps.map(row => row.key), ["threshold"]);
  assert.equal(tele.steps.some(row => ["lens", "mm"].includes(row.key)), false);
  assert.deepEqual(tele.baseline, record);
  assert.equal(tele.defaults.lens, "sg16");
});

test("Gespeicherte Codes sind unabhängig von Sprache und Zeilenreihenfolge", () => {
  const {baseline} = plan("2");
  const values = baseline.values;
  assert.equal(values.aperture, 2.8);
  assert.equal(values.threshold, 1 / 125);
  assert.equal(values.subject, "human");
  assert.equal(values.steady, true);
  assert.equal(values.field, "trackingSpotM");
  assert.equal(values.drive, "continuousLo");
  assert.equal(values.isoMax, 1600);
  const reordered = Object.fromEntries(Object.entries(values).reverse());
  assert.equal(plan("2", {}, {...baseline, values: reordered}).confirmed, true);
});

test("Neue Auto-ISO-Felder sowie beim Zoomen begrenzte Blende nur kontrollieren", () => {
  const tripod = plan("M3", {support: "tripod"}).targetBaseline;
  const handheld = plan("M3", {}, tripod);
  assert.deepEqual(handheld.checks.map(row => row.key), ["threshold", "isoMin", "isoMax"]);
  assert.deepEqual(handheld.steps.map(row => row.key), ["iso", "steady"]);
  const wide = plan("2", {lens: "k1650", mm: 16}).targetBaseline;
  const zoomed = plan("2", {lens: "k1650", mm: 50}, wide);
  assert.deepEqual(zoomed.checks.map(row => row.key), ["aperture"]);
  assert.deepEqual(zoomed.steps, []);
});

test("Beschädigte, veraltete und slotfremde Speicherstände bestätigen keinen MR-Abruf", () => {
  const valid = plan("2").baseline;
  for (const invalid of [true, {"ck1_3": "1"}, {...valid, version: 2}, {...valid, values: []},
    {...valid, lens: "constructor"}, {...valid, mm: 9999}, {...valid, options: {look: "__proto__"}},
    {...valid, slot: "M1"}, {...valid, values: [["mode", "<script>"]] }]) {
    assert.equal(plan("2", null, invalid).confirmed, false);
  }
  assert.deepEqual(plan("3", {lens: "__proto__", mm: "x", bew: "act", look: "sweet", licht: "tag"}).selection, plan("3").selection);
  assert.equal(plan("constructor"), null);
});

test("M4 gibt der Aufnahme eine feste Sportzeit und exportiert genau diese Zeit", () => {
  const bright = plan("M4");
  const dark = plan("M4", {licht: "daemm"}, bright.baseline);
  assert.deepEqual(bright.recommendation.shutter, {kind: "fixed", seconds: 1 / 1000});
  assert.deepEqual(dark.recommendation.shutter, {kind: "fixed", seconds: 1 / 500});
  assert.equal(dark.recommendation.t, "1/500 s");
  assert.deepEqual(dark.steps.map(row => row.key), ["time", "isoMax"]);
  assert.equal(dark.recommendation.profile.shutter.seconds, 1 / 500);
});

test("Jede angebotene Variante ist an beiden Objektivenden als v1-Profil verwendbar", () => {
  for (const slot of slots) {
    let variants = [{}];
    for (const {key, choices} of slot.options) {
      variants = variants.flatMap(old => choices.map(([id]) => ({...old, [key]: id})));
    }
    for (const variant of variants) {
      for (const [lens, info] of Object.entries(camera.profiles)) {
        for (const mm of info.range) {
          const prefs = {...variant, lens, mm};
          const {recommendation, targetBaseline, targetSettings} = plan(slot.id, prefs);
          assert.deepEqual(transfer.validate(recommendation.profile), recommendation.profile);
          assert.equal(recommendation.aperture, recommendation.profile.aperture);
          assert.deepEqual(plan(slot.id, prefs, targetBaseline).steps, []);
          if (recommendation.field.startsWith("Tracking")) {
            assert.equal(recommendation.focus, "AF-C");
            assert.ok(targetSettings.some(row => row.key === "subject" && row.value === "Mensch"));
          }
        }
      }
    }
  }
});

test("v2 · drei Aufnahmeziele, sieben getrennte Archivplätze, gleiche Nummer behält eindeutigen Ursprung", () => {
  assert.deepEqual(guide.slots.map(({id, intent}) => [id, intent]), [["1", "people"], ["2", "action"], ["3", "still"]]);
  assert.equal(guide.plan("M2"), null);
  const old = guide.archivePlan("2").targetBaseline;
  assert.equal(guide.archivePlan("2", {}, old).archived, true);
  const fresh = guide.plan("2", {}, null, old);
  assert.equal(fresh.status, "setup");
  assert.equal(fresh.confirmed, false);
  assert.equal(fresh.selection.format, "raw");
  assert.equal(fresh.targetSettings.find(row => row.key === "ev").status, "ready");
  assert.equal(fresh.targetSettings.find(row => row.key === "metering").status, "check");
  assert.equal(fresh.targetSettings.find(row => row.key === "mode").status, "change");
  assert.equal(guide.plan("2", {}, guide.plan("1").baseline).status, "setup");
});

test("v2 · persönliche geprüfte Menschenbasis, Gruppenvariante verändert nur die Blende", () => {
  const prefs = {lens: "tam", mm: 50};
  const {baseline, canConfirm} = guide.plan("1", prefs);
  assert.equal(canConfirm, true);
  assert.equal(baseline.version, 2);
  assert.equal(baseline.values.format, "rawjpeg");
  const ready = guide.plan("1", prefs, baseline);
  assert.equal(ready.status, "ready");
  assert.deepEqual(ready.steps, []);
  assert.deepEqual(ready.checks, []);
  assert.equal(ready.recommendation.actualTime, null);
  assert.deepEqual(ready.recommendation.shutter, {kind: "minAuto", seconds: 1 / 250});
  const group = guide.plan("1", {...prefs, variant: "rows"}, baseline);
  assert.deepEqual(group.steps.map(row => [row.key, row.code]), [["aperture", 5.6]]);
  assert.equal(group.canConfirm, false);
  assert.deepEqual(group.targetBaseline, baseline);
  assert.equal(guide.plan("1", {...prefs, variant: "open"}, baseline).status, "ready");
  const unknown = guide.plan("1", {...prefs, opticsKnown: false}, baseline);
  assert.deepEqual(unknown.checks.map(row => row.key), ["optics"]);
  assert.equal(unknown.status, "check");
  const partial = {...baseline, values: {...baseline.values}};
  delete partial.values.metering;
  assert.deepEqual(guide.plan("1", prefs, partial).checks.map(row => row.key), ["metering"]);
  assert.equal(guide.plan("1", prefs, {...baseline, values: {mode: "<html>"}}).confirmed, false);
});

test("v2 · Sport, harte ISO-Grenzen, wenig Licht, schnelle Glieder, Spitzenlicht", () => {
  function deltas(prefs, variant, extra = {}) {
    const saved = guide.plan("2", prefs).baseline;
    const target = guide.plan("2", {...prefs, variant, ...extra}, saved);
    assert.deepEqual(target.checks, []);
    return target.steps.map(row => [row.key, row.code]);
  }
  const fast = {lens: "sg16", mm: 16};
  assert.deepEqual(deltas(fast, "faster"), [["time", 1 / 2000]]);
  assert.deepEqual(deltas(fast, "indoor"), [["aperture", 2.8]]);
  assert.deepEqual(deltas(fast, "indoor", {keepDepth: true}), [["time", 1 / 500]]);
  assert.deepEqual(deltas(fast, "highlights"), [["aperture", 5.6]]);
  assert.deepEqual(deltas({lens: "k1650", mm: 16}, "indoor"), [["aperture", 3.5]]);
  assert.deepEqual(deltas({lens: "t210", mm: 210}, "indoor"), [["time", 1 / 500]]);
  assert.deepEqual(deltas({lens: "t210", mm: 210}, "highlights"), [["aperture", 8]]);
  const r = guide.plan("2", fast).recommendation;
  assert.deepEqual(r.profile.shutter, {kind: "fixed", seconds: 1 / 1000});
  assert.deepEqual(r.isoTarget, {kind: "auto", min: 100, max: 12800});
  assert.equal(r.focus, "AF-C");
  assert.equal(r.fieldId, "trackingSpotM");
  assert.equal(r.meteringId, "multi");
});

test("v2 · Standard-Schwelle und Stativ in A, ISO gemessen und Schwelle separat exportiert", () => {
  for (const [lens, controls] of [["tam", ["iso", "drive", "steady"]], ["sg1850", ["iso", "drive"]]]) {
    const prefs = {lens};
    const basis = guide.plan("3", prefs);
    const r = basis.recommendation;
    assert.deepEqual(r.shutter, {kind: "minAutoStandard"});
    assert.equal(r.actualTime, null);
    assert.deepEqual(r.profile.shutter, {kind: "metered"});
    assert.match(r.transferNote, /Teilprofil.*Standard/);
    const tripod = guide.plan("3", {lens, variant: "tripod"}, basis.baseline);
    assert.deepEqual(tripod.steps.map(row => row.key), controls);
    assert.deepEqual(tripod.recommendation.shutter, {kind: "metered"});
    assert.deepEqual(tripod.recommendation.isoTarget, {kind: "fixed", value: 100});
    assert.equal(tripod.recommendation.driveId, "timer2");
    assert.ok(!tripod.targetSettings.some(row => row.key === "threshold"));
    assert.deepEqual(tripod.targetBaseline, basis.baseline);
    assert.equal(guide.plan("3", prefs, basis.baseline).status, "ready");
  }
});

test("v2 · variable Zoomöffnungen, hardwarebedingte Begrenzung, Format und AF-Schalter", () => {
  const previous = guide.plan("1", {lens: "s50", format: "jpeg"}).baseline;
  const kit = guide.plan("1", {lens: "k1650", mm: 50}, previous);
  assert.deepEqual(kit.baseline, previous);
  assert.equal(kit.selection.format, "jpeg");
  assert.equal(kit.recommendation.aperture, 5.6);
  assert.deepEqual(kit.checks.map(row => row.key), ["aperture"]);
  const unknown = guide.plan("1", {lens: "k1650", mm: 25}, previous);
  assert.equal(unknown.recommendation.profile, null);
  assert.equal(unknown.canConfirm, false);
  assert.ok(unknown.checks.some(row => row.key === "aperture"));
  const seen = guide.plan("1", {lens: "k1650", mm: 25, displayOpen: 4.5});
  assert.equal(seen.recommendation.aperture, 4.5);
  assert.equal(seen.recommendation.profile, null); // v1 cannot carry the local display observation.
  assert.match(seen.recommendation.transferNote, /v1/);
  assert.equal(seen.canConfirm, true);
  assert.equal(guide.plan("1", {lens: "k1650", mm: 25}, seen.baseline).status, "ready");
  const zoom = guide.plan("1", {lens: "s18135", mm: 135}, previous);
  assert.ok(zoom.checks.some(row => row.key === "afSwitch"));
  assert.equal(guide.plan("1", {lens: "k1650", mm: 25, displayOpen: -1}).canConfirm, false);
});

test("v2 · alle angebotenen Aufnahmen durch neun Objektive bei Anfang, Mitte und Ende", () => {
  for (const slot of guide.slots) {
    for (const [variant] of slot.options[0].choices) {
      for (const [lens, profile] of Object.entries(camera.profiles)) {
        const [wide, tele] = profile.range;
        for (const mm of new Set([wide, Math.floor((wide + tele) / 2), tele])) {
          const prefs = {lens, mm, variant};
          const p = guide.plan(slot.id, prefs);
          const r = p.recommendation;
          assert.equal(p.archived, false);
          assert.equal(p.slot, slot);
          assert.ok(p.targetSettings.every(row => row.label && row.source.startsWith("https://") && row.code !== undefined));
          assert.ok(r.aperture >= camera.apertureLimits(lens, mm).open);
          assert.equal(r.evn, 0);
          assert.equal(r.profile?.aperture ?? r.aperture, r.aperture);
          if (r.profile) assert.deepEqual(transfer.validate(r.profile), r.profile);
          else assert.ok(r.transferNote.length > 10);
          const base = guide.plan(slot.id, {...prefs, variant: "base"});
          assert.deepEqual(p.baseline, base.baseline);
          assert.equal(base.canConfirm, !base.checks.some(row => row.key === "aperture"));
          assert.deepEqual(p.targetSettings.some(row => row.key === "steady"), profile.stabilizer !== "ohne");
        }
      }
    }
  }
});
