"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {slots, plan} = require("../slot-guide.js");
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
