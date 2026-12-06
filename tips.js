/* Symptomkarten und Bedienhilfe. Eine Kartenadresse enthält nur das beobachtete Symptom. */
const TipsUI = (() => {
  'use strict';
  const sony = id => 'https://helpguide.sony.net/ilc/1810/v1/de/contents/TP' + id + '.html';
  const cambridge = page => 'https://www.cambridgeincolour.com/tutorials/' + page + '.htm';
  const sources = {
    histogram: ['Sony · Histogramm in der Wiedergabe', sony('0002274929')],
    zebra: ['Sony · Zebra-Einstellung', sony('0002279517')],
    correction: ['Sony · Belichtungskorrektur', sony('0002274893')],
    manual: ['Sony · Manuelle Belichtung', sony('0002274966')],
    minTime: ['Sony · ISO AUTO Min. VS', sony('0002275188')],
    aperture: ['Sony · Blendenpriorität', sony('0002274956')],
    bracket: ['Sony · Einzelreihe', sony('0002274890')],
    faceMetering: ['Sony · Gesichtspriorität bei Mehrfeldmessung', sony('0002279514')],
    steady: ['Sony · SteadyShot', sony('0002275066')],
    field: ['Sony · Fokusfeld', sony('0002274913')],
    eye: ['Sony · Gesichts- und Augen-AF', sony('0002280585')],
    metering: ['Sony · Messmodus', sony('0002242334')],
    silent: ['Sony · Geräuschlose Aufnahme', sony('0002277868')],
    wb: ['Sony · Weißabgleich', sony('0002275176')],
    motion: ['Cambridge in Colour · Verschlusszeit', cambridge('camera-shutter-speed')],
    depth: ['Cambridge in Colour · Schärfentiefe', cambridge('depth-of-field')],
    light: ['Cambridge in Colour · Zeit, Blende und ISO', cambridge('camera-exposure')],
    channels: ['Cambridge in Colour · Farbkanäle im Histogramm', cambridge('histograms2')]
  };

  const cards = {
    'zu-hell': {
      title: 'Das Bild ist zu hell', group: 'Helligkeit',
      check: 'Vergrößere die hellste Stelle, die dir wichtig ist. Siehst du noch Struktur?',
      action: 'Fehlt dort Zeichnung, mache ein dunkleres Vergleichsbild.', guide: 'darker',
      success: 'Die Details kommen zurück und das Hauptmotiv bleibt hell genug.',
      more: 'In der Wiedergabe mit DISP zum Histogramm wechseln. Blinkende Flächen helfen, betroffene Stellen zu finden. Ein eingerichtetes Zebra zeigt schon vor dem Auslösen seinen eingestellten Helligkeitsbereich. Was in der RAW-Datei erhalten ist, lässt sich an der Vorschau allein nicht sicher erkennen.',
      related: ['nebel-schnee', 'weisser-himmel'], sources: ['histogram', 'zebra', 'correction']
    },
    'nebel-schnee': {
      title: 'Nebel oder Schnee sieht zu hell oder grau aus', group: 'Helligkeit',
      check: 'Siehst du feine Abstufungen im Nebel oder Spuren im Schnee?',
      action: 'Gefällt dir das helle Foto mit Struktur, fotografiere weiter. Wirkt weißer Schnee grau, probiere ein etwas helleres Bild.', guide: 'brighter',
      success: 'Das Weiß hat die gewünschte Helligkeit und wichtige Spuren bleiben erkennbar.',
      more: 'Dichter Nebel kann auch bei passender Belichtung flau wirken. Vergleiche dieselbe Stelle bei gleichem Ausschnitt. Sind sogar nahe Kanten verschleiert, prüfe die Frontlinse auf Beschlag.',
      related: ['zu-hell'], sources: ['correction', 'histogram']
    },
    'weisser-himmel': {
      title: 'Der Himmel ist weiß, die Wolken verschwinden', group: 'Helligkeit',
      check: 'Wiedergabe → DISP bis zum Histogramm. Blinken Wolkenflächen, in denen du Struktur erwartest?',
      action: 'Nimm denselben Ausschnitt etwas dunkler auf.', guide: 'darker',
      success: 'Wolkenränder sind wieder sichtbar. Bleibt die Fläche auch dunkler gleichmäßig, kann der Himmel tatsächlich strukturlos sein.',
      more: 'Wird der Boden zu dunkel, kannst du bei ruhigem Motiv eine Belichtungsreihe aufnehmen und die Bilder später zusammenführen. Blätter, die sich zwischen den Bildern bewegen, können dabei Doppelkonturen bilden.',
      related: ['nebel-schnee'], sources: ['histogram', 'bracket', 'correction']
    },
    'gesicht-zu-dunkel': {
      title: 'Das Gesicht vor dem Fenster ist zu dunkel', group: 'Helligkeit',
      check: 'Ist die Umgebung hell und möchtest du vor allem die Person zeigen?',
      action: 'Mache ein etwas helleres Vergleichsbild.', guide: 'brighter',
      success: 'Das Gesicht ist gut zu erkennen. Prüfe danach, ob der Blick aus dem Fenster noch passt.',
      more: 'Soll draußen ebenfalls Zeichnung bleiben, dreh die Person zum Fenster oder reflektiere Licht auf das Gesicht. Die Gesichtspriorität bei Mehrfeldmessung kann die Belichtung beeinflussen. Der Helligkeitsunterschied der Szene bleibt bestehen.',
      sources: ['faceMetering', 'correction']
    },
    'zu-dunkel': {
      title: 'Das ganze Bild ist zu dunkel', group: 'Helligkeit',
      check: 'Lies Zeit, Blende und ISO ab. Liegt die ISO bereits an deiner Obergrenze?',
      action: 'Mache ein helleres Bild mit der Einstellung für deinen Kameramodus.', guide: 'darkImage',
      success: 'Das Hauptmotiv wird heller. Prüfe auch, ob die wichtigen Ebenen scharf bleiben.',
      more: 'Ist die Blende schon ganz offen, kannst du ein ruhiges Motiv von einer festen Auflage länger belichten. Bei Bewegung helfen mehr Licht oder eine bewusst höhere Auto-ISO-Grenze. Prüfe das Rauschen im neuen Bild.',
      sources: ['manual', 'minTime', 'correction']
    },
    verwackelt: {
      title: 'Das ganze Bild ist verwackelt', group: 'Schärfe',
      check: 'Ziehe das Foto groß. Zeigen auch unbewegte Schildkanten oder Türrahmen dieselben Wischspuren?',
      action: 'Stütze die Kamera ab und wiederhole das Foto.',
      success: 'Die festen Kanten erscheinen wieder klar.',
      more: 'Aus der Hand kann ein optischer Stabilisator helfen. Auf einem festen Stativ empfiehlt Sony, SteadyShot auszuschalten. Ist die Wand scharf und nur die Person verwischt, prüfe die Bewegung des Motivs.',
      lensDetail: 'stabilizer', related: ['person-verwischt'], sources: ['steady', 'motion']
    },
    'person-verwischt': {
      title: 'Die Person ist verwischt', group: 'Schärfe',
      check: 'Ist die Wand scharf und nur die Person zieht Spuren?',
      action: 'Verkürze die tatsächliche Belichtungszeit und fotografiere dieselbe Bewegung noch einmal.', guide: 'faster',
      success: 'Gesicht und Hände sind beim zweiten Versuch klarer.',
      more: 'Bei gleicher Bewegung halbiert eine halb so lange Belichtung ungefähr die Wischspur. Für dieselbe Bildhelligkeit braucht die Kamera Spielraum bei Blende oder ISO. Eine kürzere Zeit kann bei zu wenig Licht ein dunkleres Bild ergeben.',
      related: ['gesicht-unscharf', 'verwackelt'], sources: ['motion', 'minTime']
    },
    'gesicht-unscharf': {
      title: 'Der Hintergrund ist scharf, das Gesicht nicht', group: 'Schärfe',
      check: 'Siehst du hinter der Person eine scharfe Ebene und am Gesicht keine Wischspuren?',
      action: 'Lege das Fokusfeld auf das Gesicht. Drücke den Auslöser halb oder nutze deine AF-Taste. Achte auf den Rahmen am Auge und fotografiere.',
      success: 'Beim Vergrößern ist das Auge scharf.',
      more: 'Unter MENU → Kamera-einstlg.1 → Ges./AugenAF-Einst die Augenpriorität aktivieren und „Mensch“ wählen (Firmware ab 2.00). Bei Bewegung hilft AF-C. Ein Spot im Fokusfeld bestimmt, wo die Kamera scharfstellt. Ein Spot im Messmodus bestimmt, wo sie die Helligkeit misst.',
      related: ['person-verwischt'], sources: ['field', 'eye', 'metering']
    },
    'hintere-reihe': {
      title: 'Die hintere Reihe ist unscharf', group: 'Schärfe',
      check: 'Ist die vordere Reihe scharf, während die Gesichter dahinter gleichmäßig weich wirken?',
      action: 'Bitte die Gruppe, mit den Gesichtern möglichst gleich weit von der Kamera entfernt zu stehen.',
      success: 'Beim Vergrößern sind die Augen vorne und hinten ausreichend scharf.',
      more: 'Kann die Gruppe nicht umstellen, nutze bei MR 1 „Mehrere Reihen“. In A kann z. B. f/5,6 statt f/4 mehr Tiefe abdecken, wenn dein Objektiv die Werte anbietet. Bei einer tiefen Gruppe auf ein Gesicht innerhalb der Gruppe fokussieren. Die tatsächliche Zeit prüfen, damit die Personen durch das Abblenden nicht verwischen.',
      sources: ['depth', 'aperture']
    },
    'vordergrund-unscharf': {
      title: 'Vorn ist es unscharf, hinten scharf', group: 'Schärfe',
      check: 'Kannst du auf das vordere Detail scharfstellen?',
      action: 'Gehe ein Stück zurück und lege das Fokusfeld erneut auf das vordere Detail.',
      success: 'Wird es scharf, warst du möglicherweise zu nah. Prüfe Vordergrund und Ferne getrennt.',
      more: 'Die Naheinstellgrenze zählt ab der Sensorebene. Für ruhige Details mit AF-S auf eine kontrastreiche Kante zielen. Mit DMF und Fokuslupe kannst du nachstellen. Sollen beide Ebenen scharf sein, vergleiche ein Bild mit einer größeren Blendenzahl.',
      lensDetail: 'near', sources: ['field', 'depth']
    },
    koernig: {
      title: 'Das Bild ist körnig', group: 'Schärfe',
      check: 'Sind Kanten scharf, aber die dunklen Flächen körnig?',
      action: 'Bringe die Person näher an eine Lichtquelle und wiederhole das Foto.',
      success: 'Vergleiche bei gleicher Bildhelligkeit und Vergrößerung. Haut und feine Muster sollen erkennbar bleiben.',
      more: 'Bei einem ruhigen Motiv kann eine längere Belichtung von einer Auflage mehr Licht sammeln. Bei Bewegung die nötige kurze Zeit beibehalten. Eine niedrigere ISO-Zahl allein bringt bei gleicher Zeit und Blende kein zusätzliches Licht auf den Sensor.',
      sources: ['light']
    },
    streifen: {
      title: 'Unter Raumlicht sind Streifen im Bild', group: 'Farbe & Licht',
      check: 'Sind die Streifen im aufgenommenen Foto zu sehen?',
      action: 'Prüfe MENU → Kamera-einstlg.2 → Geräuschlose Auf. Ist sie Ein, teste Aus. Ist sie schon Aus, vergleiche zwei Zeiten unter derselben Lampe.',
      success: 'Die Streifen verschwinden und dein Motiv bleibt scharf.',
      more: 'Ist der Menüpunkt unter MR gesperrt, wähle den zugrunde liegenden A- oder M-Modus und gleiche die Aufnahmeparameter ab. Unter flimmerndem Licht kann bei ruhigem Motiv eine längere Zeit helfen. Bei Bewegung eine andere Lichtquelle probieren. LED-Lampen flimmern unterschiedlich.',
      sources: ['silent']
    },
    farbstich: {
      title: 'Weiß oder Haut hat einen Farbstich', group: 'Farbe & Licht',
      check: 'Ist auch eine wirklich neutralgraue Fläche neben dem Gesicht verfärbt?',
      action: 'Sieh unter MENU → Kamera-einstlg.1 → Weißabgleich nach. Ist ein altes Preset aktiv, probiere Auto (AWB).',
      success: 'Vergleiche das Grau und die Haut im neuen Bild unter demselben Licht.',
      more: 'Bei gleichbleibendem Licht kannst du den benutzerdefinierten Weißabgleich an einer neutralen Fläche messen. Kommt auf eine Gesichtshälfte Fensterlicht und auf die andere Lampenlicht, zuerst eine Lichtquelle wählen oder die Person umstellen.',
      sources: ['wb']
    },
    leuchtreklame: {
      title: 'Leuchtreklame verliert Farbe oder Schrift', group: 'Farbe & Licht',
      check: 'Vergrößere die Buchstaben. Verschmelzen sie zu einer weißen oder einfarbigen Fläche?',
      action: 'Mache ein dunkleres Vergleichsbild.', guide: 'darker',
      success: 'Die Schrift wird wieder lesbar. Entscheide, wie dunkel die Umgebung dafür werden darf.',
      more: 'Eine kräftige Farbe kann einen einzelnen Farbkanal sättigen, bevor das Helligkeitshistogramm auffällt. Ein anderer Weißabgleich kann vollständig verlorene Schriftstruktur nicht zurückholen. Bei Streifen im Schriftzug hilft der Raumlicht-Tipp.',
      related: ['streifen'], sources: ['channels', 'histogram', 'correction']
    }
  };

  const priority = {
    '1': ['gesicht-unscharf', 'hintere-reihe', 'gesicht-zu-dunkel'],
    '2': ['person-verwischt', 'zu-dunkel', 'zu-hell'],
    '3': ['weisser-himmel', 'nebel-schnee', 'vordergrund-unscharf']
  };
  const labels = {
    darker: 'Dunkler aufnehmen', brighter: 'Heller aufnehmen',
    darkImage: 'Heller aufnehmen', faster: 'Zeit verkürzen'
  };
  const modes = [
    ['', 'Modus am Display wählen'], ['A-auto', 'A · Auto ISO'], ['A-fixed', 'A · feste ISO'],
    ['S', 'S · Zeit vorgeben'], ['M-auto', 'M · Auto ISO'], ['M-fixed', 'M · feste ISO']
  ];

  function instruction(guide, mode, context) {
    if (!mode) return 'Lies Modus und ISO am Kameradisplay ab.';
    const brighter = guide === 'brighter' || guide === 'darkImage';
    if (guide === 'faster') {
      if (mode === 'A-auto') return 'In A misst die Kamera die Zeit. Unter MENU → Kamera-einstlg.1 → ISO AUTO Min. VS eine kürzere Schwelle wählen. Die tatsächliche Zeit im Sucher prüfen. Am ISO-Maximum kann sie länger sein. Für eine feste kurze Zeit S oder M wählen.';
      if (mode === 'A-fixed') return 'In A mit fester ISO misst die Kamera die Zeit. Öffne die Blende, wenn die Schärfentiefe reicht. Für eine feste kürzere Zeit S oder M wählen.';
      if (mode.startsWith('M') && context.mode === 'M' && context.shutter?.kind === 'fixed') {
        const denominator = 1 / context.shutter.seconds;
        if (denominator >= 4000) return 'Bei 1/4000 s ist die kürzeste Zeit der α6400 erreicht. Eine ruhigere Bewegungsphase wählen oder das Motiv mit der Kamera verfolgen. Die wichtigen Konturen erneut prüfen.';
        const next = [60, 125, 250, 500, 1000, 2000, 4000].find(speed => speed >= denominator * 1.9) || 4000;
        return 'Lies die feste Zeit am Display ab. Als kürzeren Versuch 1/' + next + ' s am Rad für die Verschlusszeit wählen. Vergleiche bei derselben Bewegung.';
      }
      return 'Am Rad für die Verschlusszeit eine kürzere feste Zeit wählen, z. B. von 1/250 auf 1/500 s. Neue Zeit am Display und die Bewegung im Foto prüfen.';
    }
    const sign = brighter ? 'Plus' : 'Minus';
    if (mode.startsWith('A') || mode === 'S') {
      const first = guide === 'darkImage' ? 'Prüfe zuerst, ob eine versehentliche Minuskorrektur aktiv ist. ' : '';
      const variable = mode === 'S' ? 'Die Kamera wählt die Blende. Prüfe, ob das Objektiv seine Grenze erreicht.' : 'Die Kamera misst die tatsächliche Zeit. Prüfe sie im Sucher.';
      return first + 'MENU → Kamera-einstlg.1 → Belichtungskorr. Einen Rastschritt Richtung ' + sign + ' wählen. ' + variable;
    }
    if (mode === 'M-auto') {
      const bound = brighter
        ? 'Schon am ISO-Maximum? Blende weiter öffnen, wenn die Schärfentiefe reicht. Ist sie bereits offen, mehr Licht suchen.'
        : 'Schon am ISO-Minimum? Zeit verkürzen oder Blende schließen, damit weniger Licht auf den Sensor fällt.';
      return bound + ' Hat die ISO noch Spielraum, unter MENU → Kamera-einstlg.1 → Belichtungskorr. einen Rastschritt Richtung ' + sign + ' wählen. Zeit und Blende bleiben dabei fest.';
    }
    return brighter
      ? 'In M mit fester ISO die Blende einen Schritt öffnen. Ist sie schon offen, bei einem ruhigen Motiv die Kamera abstützen und länger belichten. Bei Bewegung mehr Licht suchen.'
      : 'In M mit fester ISO eine kürzere Zeit wählen oder die Blende weiter schließen. Einen Wert ändern und das Vergleichsbild prüfen.';
  }

  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function link(text, href) {
    const a = el('a', text);
    a.href = href;
    return a;
  }
  function details(text) {
    const element = el('details');
    element.append(el('summary', text));
    return element;
  }
  function lensOf(context) {
    return typeof context.lens === 'string' && Object.hasOwn(LensCatalog, context.lens) ? LensCatalog[context.lens] : null;
  }

  function renderSetup(context = {}) {
    const box = document.getElementById('setup-optics');
    const lens = lensOf(context);
    if (!lens) {
      box.replaceChildren(el('p', 'Wähle im Aufnahmeprofil unter „Mein Objektiv“ das montierte Modell und die Brennweite.'));
      return;
    }
    box.replaceChildren(el('p', 'Zur aktuellen Auswahl auf der Website: ' + lens.model + '.'),
      el('p', 'Naheinstellgrenze ab Sensorebene ' + lens.near + ' · Filtergewinde ' +
      lens.filter.toLocaleString('de-DE') + ' mm.'),
      el('p', lens.stabilizer === 'ohne' ? 'Dieses Objektiv hat keinen optischen Stabilisator. Die α6400 hat keine Stabilisierung im Gehäuse.' :
        'Dieses Objektiv stabilisiert mit ' + lens.stabilizer + '. Aus der Hand aktivieren, auf festem Stativ ausschalten. Ein Schalter am Objektiv hat Vorrang.'),
      link(lens.brand + ' · Daten zu diesem Modell', lens.source));
  }

  function index(content, context) {
    const priorityCards = !context.archived && Object.hasOwn(priority, context.slotId) ? priority[context.slotId] : [];
    function group(title, ids) {
      if (!ids.length) return;
      const section = el('section', undefined, 'tips-group');
      const list = el('ul');
      section.append(el('h3', title), list);
      ids.forEach(id => {
        const li = el('li');
        li.append(link(cards[id].title, '#tipps/' + id));
        list.append(li);
      });
      content.append(section);
    }
    group('Für dein Motiv', priorityCards);
    for (const title of ['Helligkeit', 'Schärfe', 'Farbe & Licht']) {
      const ids = Object.keys(cards).filter(id => cards[id].group === title && !priorityCards.includes(id));
      group(title, ids);
    }
    const annex = el('section', undefined, 'tips-group tips-annex');
    annex.append(el('h3', 'Nach der Aufnahme'), link('RAW-Fotos in Lightroom bearbeiten', '#tipps/lightroom'));
    content.append(annex);
  }

  function modeHelp(guide, context) {
    const panel = details(labels[guide]);
    panel.id = 'tips-mode-help';
    const div = el('div');
    const label = el('label', 'Kameramodus');
    const select = el('select');
    select.id = 'tips-mode';
    label.htmlFor = select.id;
    for (const [value, text] of modes) select.add(new Option(text, value));
    const key = context.mode === 'S' ? 'S' : context.mode + '-' + context.isoKind;
    select.value = modes.some(([value]) => value === key) ? key : '';
    const p = el('p');
    p.id = 'tips-mode-instruction';
    p.setAttribute('aria-live', 'polite');
    function update() { p.textContent = instruction(guide, select.value, context); }
    update();
    select.addEventListener('change', update);
    div.append(label, select, p);
    panel.append(div);
    return panel;
  }

  function card(content, data, context) {
    const check = el('p', data.check, 'tips-check');
    const first = el('section', undefined, 'tips-action');
    first.append(el('h3', 'Erster Versuch'), el('p', data.action));
    if (data.guide) first.append(modeHelp(data.guide, context));
    const success = el('section', undefined, 'tips-result');
    success.append(el('h3', 'Am neuen Foto prüfen'), el('p', data.success));
    const extra = details('Mehr erfahren');
    const body = el('div');
    body.append(el('p', data.more));
    const refs = data.sources.map(k => sources[k]);
    const lens = lensOf(context);
    if (lens && data.lensDetail) {
      const text = data.lensDetail === 'near' ? 'Naheinstellgrenze ab Sensorebene: ' + lens.near + '.' :
        lens.stabilizer === 'ohne' ? 'Dieses Modell hat keinen optischen Stabilisator.' : 'Dieses Modell unterstützt ' + lens.stabilizer + '.';
      body.append(el('p', lens.model + ' · ' + text));
      refs.push([lens.brand + ' · Objektivdaten', lens.source]);
    }
    const links = el('ul', undefined, 'tips-sources');
    refs.forEach(([name, url]) => {
      const li = el('li');
      li.append(link(name, url));
      links.append(li);
    });
    body.append(links);
    extra.append(body);
    content.append(check, first, success);
    if (data.related) {
      const related = el('div', undefined, 'tips-related');
      for (const id of data.related) related.append(link(cards[id].title, '#tipps/' + id));
      content.append(related);
    }
    content.append(extra);
  }

  function lightroom(content) {
    const items = [
      ['Belichtung und Farbe beurteilen', 'Öffne die ARW-Datei und richte die Helligkeit am Hauptmotiv aus. Bei hellen Wolken „Lichter“ zurücknehmen und die Zeichnung prüfen. Vollständig ausgefressene Bildbereiche lassen sich so nicht wiederherstellen.'],
      ['Einen Farbstich entfernen', 'Klicke mit der Weißabgleich-Pipette auf eine wirklich neutrale graue Fläche unter demselben Licht wie das Motiv. Prüfe danach Grau und Haut. Bei Mischlicht können verschiedene Bildteile unterschiedliche Korrekturen brauchen.'],
      ['Rauschen und Schärfe vergleichen', 'Bei gleicher Vergrößerung und Ausgabegröße eine Schattenfläche und ein feines Detail vergleichen. Die Rauschreduzierung erhöhen, bis das Korn weniger stört und die Struktur erhalten bleibt. Mit „Maskieren“ die Schärfung auf Kanten begrenzen.']
    ];
    for (const [title, text] of items) {
      const section = el('section', undefined, 'tips-result');
      section.append(el('h3', title), el('p', text));
      content.append(section);
    }
    const more = details('Mehr erfahren');
    const body = el('div');
    const refs = el('ul', undefined, 'tips-sources');
    for (const [name, url] of [
      ['Adobe · Tonwert und Farbe', 'https://helpx.adobe.com/de/lightroom-classic/desktop/process-and-develop-photos/image-tone-color.html'],
      ['Adobe · Schärfen und Rauschreduzierung', 'https://helpx.adobe.com/lightroom-classic/desktop/process-and-develop-photos/retouch-photos.html']
    ]) {
      const row = el('li');
      row.append(link(name, url));
      refs.append(row);
    }
    body.append(refs);
    more.append(body);
    content.append(more);
  }

  function render(slug = '', context = {}) {
    const content = document.getElementById('tips-content');
    const title = document.getElementById('tips-title');
    const known = typeof slug === 'string' && Object.hasOwn(cards, slug);
    const annex = slug === 'lightroom';
    document.getElementById('tips-back-slot').hidden = !context.slotId;
    document.getElementById('tips-back-index').hidden = !known && !annex;
    title.textContent = known ? cards[slug].title : annex ? 'RAW-Fotos in Lightroom bearbeiten' : 'Tipps & Tricks';
    content.replaceChildren();
    if (known) card(content, cards[slug], context);
    else if (annex) lightroom(content);
    else index(content, context);
    return title;
  }

  return {render, renderSetup};
})();
