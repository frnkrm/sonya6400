// Shared by the browser, the PNG renderer and the rule tests.
(function () {
  "use strict";
  const commonJS = typeof module === "object" && module.exports;
  const profiles = commonJS ? require("./lens-catalog.js") : globalThis.LensCatalog;
  const compass = commonJS ? require("./legacy.js") : globalThis.LegacyCompass;
  const guide = "https://helpguide.sony.net/ilc/1810/v1/";

  const creativeTimes = {
    pan: {"1/60": 1 / 60, "1/30": 1 / 30, "1/15": 1 / 15, "1/8": 1 / 8},
    trails: {"1": 1, "2": 2, "4": 4, "8": 8, "15": 15, "30": 30}
  };

  // First option is the migration default for old settings and links.
  const options = {
    scene: [["mountains", "Weite Berge"], ["forest", "Wald"], ["lake", "See"], ["detail", "Entferntes Detail"], ["water", "Fließendes Wasser"], ["sun", "Sonnenauf- oder -untergang"], ["snow", "Schnee oder Nebel"], ["stars", "Sternenhimmel"]],
    support: [["hand", "Aus der Hand"], ["tripod", "Stativ"]],
    wind: [["calm", "Ruhig"], ["light", "Leichter Wind"], ["strong", "Starker Wind"]],
    depth: [["far", "Ferne"], ["near", "Vordergrund und Ferne"]],
    water: [["soft", "Weich zeichnen"], ["frozen", "Bewegung einfrieren"]],
    priority: [["water", "Weiches Wasser"], ["leaves", "Scharfe Blätter"]],
    format: [["raw", "RAW"], ["jpeg", "JPEG"], ["rawjpeg", "RAW+JPEG"]]
  };

  function normalize(input = {}, core = {}) {
    const lens = Object.hasOwn(profiles, core.lens) ? profiles[core.lens] : profiles.tam;
    const [wide, tele] = lens.range;
    const value = input?.mm;
    const numeric = typeof value === "number" || (typeof value === "string" && /^\d+(?:\.\d+)?$/.test(value)) ? Number(value) : NaN;
    const result = {mm: Number.isFinite(numeric) ? Math.max(wide, Math.min(tele, Math.round(numeric))) : wide};
    for (const [key, choices] of Object.entries(options)) {
      const saved = input && Object.hasOwn(input, key) ? input[key] : null;
      result[key] = choices.some(([id]) => saved === id) ? saved : choices[0][0];
    }
    if (["city", "street"].includes(core.motiv) && typeof input?.technique === "string" && Object.hasOwn(creativeTimes, input.technique)) {
      result.technique = input.technique;
      const time = input.creativeTime;
      result.creativeTime = typeof time === "string" && Object.hasOwn(creativeTimes[result.technique], time)
        ? time : result.technique === "pan" ? "1/30" : "4";
    }
    return result;
  }

  function displayOpenChoices(lens, mm) {
    if (typeof lens !== "string" || !Object.hasOwn(profiles, lens) || !Number.isFinite(mm)) return [];
    const profile = profiles[lens];
    const [wide, tele] = profile.range;
    const [first, last] = profile.opening;
    if (mm <= wide || mm >= tele || first === last) return [];
    return [3.5, 4, 4.5, 4.8, 5, 5.6, 6.3].filter(value => first <= value && value <= last);
  }

  function apertureLimits(lens, mm, displayOpen) {
    const profile = profiles[lens];
    const [wide, tele] = profile.range;
    const variable = profile.opening[0] !== profile.opening[1];
    // At intermediate zoom positions the supported opening curve is unknown.
    const confirmed = displayOpenChoices(lens, mm).includes(displayOpen);
    const open = confirmed ? displayOpen : mm === wide ? profile.opening[0] : profile.opening[1];
    // Restrict advice on variable-aperture zooms to f/22 throughout the range.
    const closed = profile.recommendedClosedLimit;
    return {open, closed, conservative: variable && mm > wide && mm < tele && !confirmed};
  }

  function framing(s, bag) {
    const available = bag.filter(id => Object.hasOwn(profiles, id));
    if (!available.length) return "";
    // A forest path benefits from a normal angle, a distant peak from a tight frame.
    const normal = s.scene === "forest";
    const detail = s.scene === "detail";
    function focal(profile) {
      const [wide, tele] = profile.range;
      if (normal) return Math.max(wide, Math.min(tele, 32));
      return detail ? tele : wide;
    }
    function score(profile) {
      const mm = focal(profile);
      if (normal) return Math.abs(mm - 32);
      return detail ? -mm : mm;
    }
    const best = profiles[available.reduce((a, b) => score(profiles[b]) < score(profiles[a]) ? b : a)];
    const reasons = {
      forest: "Für einen Waldweg wirkt ein normaler Bildwinkel natürlich. Prüfe die Bildränder auf angeschnittene Stämme.",
      detail: "Die längste verfügbare Brennweite gibt entfernten Details mehr Platz im Bild.",
      stars: "Der weiteste Bildwinkel zeigt mehr Himmel. Prüfe bei längeren Brennweiten früh auf Sternspuren."
    };
    const reason = reasons[s.scene] || "Die kürzeste verfügbare Brennweite nimmt viel Umgebung ins Bild.";
    let suggestion = reason + " Versuch das Objektiv aus deiner Tasche: " + best.model + " bei " + focal(best) + " mm.";
    if (s.scene !== "stars" && s.depth === "near") suggestion += " Beachte beim gewählten Objektiv die Naheinstellgrenze von " + profiles[s.lens].near + " ab Sensorebene.";
    return suggestion;
  }

  function stability(lens, tripod) {
    const type = profiles[lens].stabilizer;
    if (type === "ohne") return "Dieses Objektiv hat keinen optischen Stabilisator. Die α6400 hat keine Sensorstabilisierung.";
    const control = type === "VC" ? "VC über SteadyShot an der Kamera" : "OSS über SteadyShot";
    return "Schalte " + control + (tripod ? " am festen Stativ aus." : " für die Handaufnahme ein.");
  }

  function handDenominator(mm, minimum) {
    // Conservative starting points; these full-stop settings exist in ISO AUTO Min. SS.
    return [30, 60, 125, 250, 500, 1000, 2000, 4000].find(n => n >= Math.max(minimum, mm * 2)) || 4000;
  }

  function autoThreshold(o, denominator) {
    o.shutter = {kind: "minAuto", seconds: 1 / denominator};
    o.ss = String(denominator);
    o.t = "1/" + denominator + " s";
    o.how = "Stell in A mit Auto ISO die Umschaltschwelle „ISO AUTO Min. VS“ auf " + o.t + ". Die Kamera misst die tatsächliche Zeit. Am ISO-Limit kann sie länger belichten.";
  }

  function fixedTime(o, seconds) {
    o.shutter = {kind: "fixed", seconds};
    const time = (seconds < 0.5 ? "1/" + Math.round(1 / seconds) : String(seconds).replace(".", ",")) + " s";
    o.t = time;
    o.ss = time;
    o.how = "Stell im Modus M " + time + " ein. Zeit und Blende sind vorgegeben.";
    if (o.isoTarget.kind === "auto") {
      o.how += " Am Auto-ISO-Limit kann das Bild zu dunkel werden.";
    } else {
      o.evn = null;
      o.ev = "Prüfe die Belichtung manuell";
    }
  }

  function landscape(s, limits) {
    const moving = s.wind !== "calm";
    const water = s.scene === "water";
    const soft = water && s.water === "soft" && !(moving && s.priority === "leaves");
    const frozen = water && s.water === "frozen";
    const stars = s.scene === "stars";
    const tripod = s.support === "tripod" || soft || stars;
    const dark = ["nacht", "daemm"].includes(s.licht);
    const windMinimum = s.wind === "strong" ? 500 : 250;
    const o = {
      tripod, dark, arch: false, mode: "A", slot: "Landschaft", aperture: s.depth === "near" ? 11 : 8,
      focus: stars ? "MF" : "AF-S", fs: stars ? "Manueller Fokus" : "Flexible Spot M", fieldId: stars ? "manual" : "spotM",
      field: stars ? "Kein AF-Feld bei MF" : "Flexible Spot M", evn: 0, ev: "0 EV",
      isoTarget: {kind: "auto", min: 100, max: dark ? 6400 : 3200}, drive: tripod ? "Selbstauslöser 2 s" : "Einzelbild",
      driveId: tripod ? "timer2" : "single", drs: tripod ? "⏲ 2 s" : "Einzelbild", w: [], tip: []
    };
    if (stars) {
      o.mode = "M";
      o.isoTarget = {kind: "fixed", value: 1600};
      o.aperture = limits.open;
      const exposure = [8, 6, 5, 4, 3.2, 2.5, 2, 1.6, 1.3, 1, 0.8, 0.6, 0.5].find(time => time <= 128 / s.mm);
      fixedTime(o, exposure);
      o.reason = "Sterne bewegen sich im Bild. Kurze Brennweite, offene Blende und Stativ geben Spielraum für einen ersten Versuch.";
      o.tip.push("Prüfe auch am Unendlichanschlag mit der Fokuslupe, ob die Sterne scharf sind. Siehst du Striche, verkürze die Zeit und passe die ISO am Probebild an.");
    } else if (soft) {
      o.mode = "M";
      o.isoTarget = {kind: "fixed", value: 100};
      fixedTime(o, 1);
      o.reason = "Für weiches Wasser soll während der Belichtung Bewegung sichtbar werden. Beginne auf einem festen Stativ mit einer Sekunde.";
      o.tip.push("Prüfe das Probebild bei fester ISO und Blende. Werden helle Wasserflächen zu hell, kann ein ND-Filter die gewünschte lange Zeit ermöglichen.");
      if (moving) o.w.push("Weiches Wasser hat Vorrang. Blätter im Wind verwischen ebenfalls. Wechsle die Priorität, wenn du scharfe Blätter möchtest.");
    } else if (moving || frozen) {
      o.mode = "M";
      const minimum = frozen ? (s.wind === "strong" ? 1000 : 500) : windMinimum;
      const denom = tripod ? minimum : handDenominator(s.mm, minimum);
      fixedTime(o, 1 / denom);
      o.reason = frozen ? "Die kurze Zeit soll Strukturen im fließenden Wasser zeigen. Verkürze sie, wenn du Schlieren siehst." :
        "Wind bewegt Blätter und Gras auch am Stativ. Eine kurze Zeit begrenzt ihre Bewegung im Bild.";
      o.tip.push("Als Alternative kannst du in S die Zeit vorgeben und die von der Kamera gewählte Blende prüfen. In M bleiben beide Werte unter deiner Kontrolle.");
      if (water && s.water === "soft") o.w.push("Scharfe Blätter haben Vorrang. Das Wasser wirkt bei dieser Zeit weniger weich. Mach für beide Effekte getrennte Aufnahmen.");
    } else if (tripod) {
      o.isoTarget = {kind: "fixed", value: 100};
      o.shutter = {kind: "metered"};
      o.t = o.ss = "Auto";
      o.how = "In A misst die Kamera bei ISO 100 die Zeit. Achte vor dem Auslösen auf Bewegung.";
      o.reason = "Das Stativ trägt die Kamera, die Szene ist ruhig. ISO 100 erlaubt eine längere Belichtung.";
    } else {
      autoThreshold(o, handDenominator(s.mm, 125));
      o.reason = "Aus der Hand erhöht ein enger Bildwinkel die Sichtbarkeit des Verwackelns. Die Startschwelle berücksichtigt die gewählten " + s.mm + " mm.";
    }

    if ((soft || stars) && s.support === "hand") o.w.unshift("Setz die Kamera für dieses Bildziel auf ein Stativ oder eine feste Unterlage.");
    if (!stars && s.depth === "near") {
      o.reason += " Versuch für den nahen Vordergrund f/11 und vergrößere beide Entfernungen.";
      o.tip.push("Wähle einen Fokuspunkt zwischen Vordergrund und Ferne. Erwäge bei zu wenig Schärfentiefe eine manuelle Fokusserie.");
    } else if (!stars) {
      o.tip.push("Fokussiere mit AF-S auf ein markantes Detail in der Ferne. In DMF kannst du den Fokus von Hand korrigieren.");
    }
    if (s.scene === "sun") o.tip.push("Prüfe helle Wolken und Sonnensaum mit Histogramm und Zebra. Die Lichter-Messung kann den Vordergrund abdunkeln. Nimm bei zu großem Kontrast eine Belichtungsreihe auf.");
    if (s.scene === "forest") o.tip.push("Prüfe im Wald die hellen Lücken zwischen den Bäumen. Lies bei Wind die tatsächliche Zeit ab.");
    if (s.scene === "lake") o.tip.push("Prüfe am See den Horizont und die Spiegelung. Bei Wellen entscheidet die tatsächliche Zeit über die Wasserstruktur.");
    if (s.scene === "snow") o.tip.push("Vergrößere die hellen Details im Probebild. Sind die Abstufungen im Nebel sichtbar und gefällt dir die Helligkeit, passt die Belichtung. Wirkt weißer Schnee grau, mach ein helleres Vergleichsbild. Such für den Fokus eine Kontrastkante.");
    if (s.scene === "detail") o.tip.push("Versuch für entfernte Details einen engeren Bildausschnitt mit langer Brennweite.");
    o.tip.push("Öffne unter MENU → Kameraeinstlg.1 die Fokusvergrößerung zur Schärfekontrolle. Die Kantenanzeige (Peaking Setting → Peaking Display) hebt scharfe Kanten farbig hervor.");
    o.wb = dark ? "AWB" : "Tageslicht oder AWB";
    return o;
  }

  function legacyRecommendation(s, base, limits) {
    const o = {...base, tripod: Boolean(base.arch), w: [], tip: []};
    o.aperture = Math.min(limits.closed, Math.max(limits.open, base.aperture));
    if (o.arch) {
      o.reason = "Stativ und ruhige Architektur erlauben eine längere Belichtung bei ISO 100.";
      o.shutter = {kind: "metered"};
      o.t = o.ss = "Auto";
      o.how = "In A misst die Kamera die Zeit. Teste bei Lichtquellen f/8 als Startwert.";
    } else if (o.mode === "A") {
      autoThreshold(o, handDenominator(s.mm, base.denominator));
      o.reason = s.motiv === "gruppe" ? "Mehrere Gesichter brauchen Schärfentiefe. Stell die Personen möglichst in einer Ebene auf und fokussiere auf die vordere Reihe." :
        s.look === "bokeh" ? "Die große Öffnung trennt das Motiv vom Hintergrund." : "Leichtes Abblenden gibt Spielraum beim Fokussieren. Prüfe die Schärfe im Probebild.";
    } else {
      const motion = s.bew === "act" ? 250 : s.bew === "geh" ? 125 : 30;
      const denom = Math.max(base.denominator, handDenominator(s.mm, motion));
      fixedTime(o, 1 / denom);
      o.reason = "Bei wenig Licht hält M die Zeit für das Motiv fest. Prüfe die ISO am Probebild.";
    }
    const zoom = profiles[s.lens].range[0] !== profiles[s.lens].range[1];
    const frame = zoom ? "Versuch für den Bildausschnitt " + base.framingSuggestion + "." :
      "Wähle bei " + base.framingSuggestion + " den Bildausschnitt über deinen Standort.";
    const distance = base.groupDistance ? " Versuch für die Gruppe etwa " + base.groupDistance + " Abstand als Startwert. Prüfe die Bildränder." : "";
    o.tip.push(frame + distance);
    if (zoom) o.tip.push("Trage die tatsächliche Zoomstellung im Kompass ein, wenn du den Ausschnitt änderst.");
    if (s.motiv === "gruppe" && s.look === "bokeh") o.tip.push("Für die Gruppe hat die gemeinsame Schärfe Vorrang vor maximaler Freistellung.");
    if (s.licht === "tag" && o.aperture <= 2.2) o.tip.push("Prüfe bei großer Öffnung die Lichter. Reichen 1/4000 s bei niedrigster ISO nicht, blende ab oder such Schatten.");
    if (["daemm", "nacht"].includes(s.licht)) o.tip.push("Achte bei LED-Licht auf Streifen. Schalte bei Bedarf die lautlose Aufnahme aus.");
    return o;
  }

  function creativeRecommendation(s, base) {
    const pan = s.technique === "pan";
    const o = {
      ...base, arch: false, mode: "M", aperture: 8, tripod: !pan, evn: 0, ev: "0 EV",
      slot: pan ? "Mitzieher" : "Lichtspuren", w: [], tip: [], wb: "AWB",
      focus: pan ? "AF-C" : "AF-S", fieldId: pan ? "trackingZone" : "spotM",
      field: pan ? "Tracking: Zone" : "Flexible Spot M", driveId: pan ? "continuousMid" : "timer2",
      drive: pan ? "Serienbild Mid" : "Selbstauslöser 2 s",
      isoTarget: pan ? {kind: "auto", min: 100, max: 6400} : {kind: "fixed", value: 100},
      reason: pan ? "Führe die Kamera schon vor dem Auslösen mit. Bleibt das Motiv erkennbar, während der Hintergrund streift, passt die Zeit." :
        "Stell die Kamera auf eine feste Unterlage. Die gewählte Zeit bestimmt mit der Geschwindigkeit des Motivs die Länge der Lichtspuren."
    };
    o.fs = o.field;
    o.drs = o.drive;
    fixedTime(o, creativeTimes[s.technique][s.creativeTime]);
    o.tip.push(pan ? "Ist auch das Motiv verwischt, zieh gleichmäßiger mit oder wähle eine kürzere Zeit." :
      "Vergrößere das Probebild. Belichte für längere Spuren länger. Werden wichtige Stellen zu hell, blende ab oder nutze einen ND-Filter.");
    return o;
  }

  function steps(s, o) {
    const lens = profiles[s.lens];
    const rows = ["Stell das Moduswahlrad auf " + o.mode + "."];
    if (o.tripod) rows.push("Stell die Kamera auf ein festes Stativ.");
    if (lens.range[0] !== lens.range[1]) rows.push("Stell den Zoom auf " + o.fl + ".");
    if (lens.stabilizer !== "ohne") rows.push(o.stability);
    rows.push("Wähle f/" + o.f + " und ISO " + o.iso + ".");
    if (o.shutter.kind === "minAuto") rows.push("Stell die Umschaltschwelle „ISO AUTO Min. VS“ auf " + o.t + ".");
    if (o.shutter.kind === "fixed") rows.push("Stell im Modus M " + o.t + " ein.");
    if (lens.focusSwitch && o.focus !== "MF") rows.push("Stell den AF/MF-Schalter am Objektiv auf AF.");
    if (o.focus === "MF") rows.push("Stell mit MF und der Fokuslupe auf einen hellen Stern scharf.");
    else rows.push("Wähle " + o.focus + " und das Fokusfeld „" + o.field + "“.");
    if (s.motiv === "portrait") rows.push("Wähle bei „Ges/AugPrio. bei AF“ die Einstellung „Ein“ und als Motiv „Mensch“.");
    rows.push("Wähle die Bildfolge „" + o.drive + "“ und das Dateiformat " + o.formatLabel + ".");
    if (o.evn !== null) rows.push("Stell die Belichtungskorrektur auf " + o.ev + ".");
    rows.push(s.motiv === "landscape" && s.depth === "near" && s.scene !== "stars"
      ? "Prüfe Vordergrund und Ferne getrennt in der Vergrößerung."
      : s.motiv === "portrait" ? "Prüfe das nähere Auge im vergrößerten Probebild." : "Prüfe Schärfe und Helligkeit im Probebild.");
    return rows;
  }

  function recommend(input, base) {
    const s = {...input, technique: undefined, creativeTime: undefined, ...normalize(input, input)};
    if (base === undefined && s.motiv !== "landscape") base = compass.calculate(s);
    const limits = apertureLimits(s.lens, s.mm);
    const o = s.motiv === "landscape" ? landscape(s, limits) : s.technique ? creativeRecommendation(s, base) : legacyRecommendation(s, base, limits);
    o.meteringId = "multi";
    o.metering = "Multi";
    o.actualTime = null;
    o.aperture = Math.min(limits.closed, Math.max(limits.open, o.aperture));
    o.profile = {
      version: 1, model: "ILCE-6400", mode: o.mode,
      lens: s.lens, focalMm: s.mm, aperture: o.aperture,
      iso: o.isoTarget, shutter: o.shutter
    };
    const iso = o.isoTarget;
    o.iso = iso.kind === "auto" ? "Auto " + iso.min + "–" + iso.max :
      iso.value + (s.motiv === "landscape" && s.scene === "stars" ? " (Testwert)" : " (fest)");
    o.f = o.aperture.toLocaleString("de-DE");
    o.fl = s.mm + " mm";
    o.formatLabel = options.format.find(([key]) => key === s.format)[1];
    o.stability = stability(s.lens, o.tripod);
    if (o.tripod && profiles[s.lens].stabilizer !== "ohne") o.tip.push("Schalte SteadyShot wieder ein, wenn du aus der Hand fotografierst.");
    if (limits.conservative) o.tip.push("Bei dieser Zoomstellung ist f/" + limits.open.toLocaleString("de-DE") + " sicher wählbar. Lies für die maximale Öffnung die kleinste Blendenzahl am Display ab.");
    if (s.format !== "raw") o.tip.push("Prüfe die JPEG-Farben und den Weißabgleich im Probebild.");
    o.sources = [
      {name: profiles[s.lens].brand + " · Objektivdaten", url: profiles[s.lens].source},
      {name: "Sony · ISO AUTO Min. VS", url: guide + "de/contents/TP0002275188.html"},
      {name: "Sony · Messmodus", url: guide + "de/contents/TP0002242334.html"},
      {name: "Sony · Fokusfeld", url: guide + "de/contents/TP0002274913.html"},
      {name: "Sony · Fokuslupe", url: guide + "en/contents/TP0002241206.html"},
      {name: "Sony · Zebra", url: guide + "de/contents/TP0002279517.html"},
      {name: "Sony · SteadyShot", url: guide + "en/contents/TP0002273522.html"}
    ];
    if (s.motiv === "landscape") {
      o.sources.push({name: "Sony · Peaking", url: guide + "en/contents/TP0002279214.html"});
      const readings = {
        stars: {name: "Sony · Sternenhimmel fotografieren", url: "https://www.sony.com/electronics/support/e-mount-body-nex-5-series/nex-5nk/articles/00223374"},
        water: {name: "Tamron · Wasser und Filter", url: "https://tamron-americas.com/blog/camera-lens-accessories-guide/"},
        snow: {name: "Nikon · Schneelandschaften belichten", url: "https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/tips-for-shooting-in-cold-weather"},
        sun: {name: "Sony · Belichtungsreihe", url: guide + "en/contents/TP0002241225.html"}
      };
      o.sources.push(readings[s.scene] || {name: "Sony · Landschaften fotografieren", url: "https://www.sony.com/electronics/support/articles/00199911"});
    }
    if (s.lens === "tam") o.sources.push({name: "Tamron · VC beim B070", url: "https://s3-ap-northeast-1.amazonaws.com/tamron-docs/consumer/support/download/inst/b070/b070x_inst_2312_de.pdf"});
    o.steps = steps(s, o);
    return o;
  }

  const api = {profiles, options, creativeTimes, normalize, apertureLimits, displayOpenChoices, framing, recommend};
  if (typeof module === "object" && module.exports) module.exports = api;
  else globalThis.CameraGuide = api;
})();
