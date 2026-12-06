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
      title: 'Das Bild ist zu hell', group: 'Helligkeit', topic: 'helle Bildstellen',
      check: 'Vergrößere die hellste Stelle, die dir wichtig ist. Siehst du noch Struktur?',
      action: 'Fehlt dort Zeichnung, mache ein dunkleres Vergleichsbild.', guide: 'darker',
      success: 'Die Details kommen zurück und das Hauptmotiv bleibt hell genug.',
      more: 'Drück in der Wiedergabe DISP, bis das Histogramm erscheint. Blinkende Flächen helfen, betroffene Stellen zu finden. Ein eingerichtetes Zebra zeigt schon vor dem Auslösen seinen eingestellten Helligkeitsbereich. Was in der RAW-Datei erhalten ist, lässt sich an der Vorschau allein nicht sicher erkennen.',
      related: ['nebel-schnee', 'weisser-himmel'], sources: ['histogram', 'zebra', 'correction']
    },
    'nebel-schnee': {
      title: 'Nebel oder Schnee sieht zu hell oder grau aus', group: 'Helligkeit', topic: 'Nebel und Schnee',
      check: 'Siehst du feine Abstufungen im Nebel oder Spuren im Schnee?',
      action: 'Gefällt dir die Helligkeit und siehst du die Abstufungen, lass die Einstellung so. Wähle sonst das Problem, das du im Foto siehst.',
      next: [['Helle Details fehlen · dunkler aufnehmen', 'zu-hell'], ['Weißer Schnee wirkt grau · heller aufnehmen', 'zu-dunkel']],
      success: 'Das Weiß hat die gewünschte Helligkeit und wichtige Spuren bleiben erkennbar.',
      more: 'Dichter Nebel kann auch bei passender Belichtung flau wirken. Vergleiche dieselbe Stelle bei gleichem Ausschnitt. Sind sogar nahe Kanten verschleiert, prüfe die Frontlinse auf Beschlag.',
      sources: ['correction', 'histogram']
    },
    'weisser-himmel': {
      title: 'Der Himmel ist weiß, die Wolken verschwinden', group: 'Helligkeit', topic: 'Wolken und Belichtungsreihen',
      check: 'Drück in der Wiedergabe DISP, bis das Histogramm erscheint. Blinken Wolkenflächen, in denen du Struktur erwartest?',
      action: 'Nimm denselben Ausschnitt etwas dunkler auf.', guide: 'darker',
      success: 'Wolkenränder sind wieder sichtbar. Bleibt die Fläche auch dunkler gleichmäßig, kann der Himmel tatsächlich strukturlos sein.',
      more: 'Wird der Boden zu dunkel, kannst du bei ruhigem Motiv eine Belichtungsreihe aufnehmen und die Bilder später zusammenführen. Blätter, die sich zwischen den Bildern bewegen, können dabei Doppelkonturen bilden.',
      related: ['nebel-schnee'], sources: ['histogram', 'bracket', 'correction']
    },
    'gesicht-zu-dunkel': {
      title: 'Das Gesicht vor dem Fenster ist zu dunkel', group: 'Helligkeit', topic: 'Gesichter im Gegenlicht',
      check: 'Ist die Umgebung hell und möchtest du vor allem die Person zeigen?',
      action: 'Mache ein etwas helleres Vergleichsbild.', guide: 'brighter',
      success: 'Das Gesicht ist gut zu erkennen. Prüfe danach, ob der Blick aus dem Fenster noch passt.',
      more: 'Soll draußen ebenfalls Zeichnung bleiben, dreh die Person zum Fenster oder reflektiere Licht auf das Gesicht. Die Gesichtspriorität bei Mehrfeldmessung kann die Belichtung beeinflussen. Der Helligkeitsunterschied der Szene bleibt bestehen.',
      sources: ['faceMetering', 'correction']
    },
    'zu-dunkel': {
      title: 'Das ganze Bild ist zu dunkel', group: 'Helligkeit', topic: 'Belichten bei wenig Licht',
      check: 'Lies Zeit, Blende und ISO ab. Liegt die ISO bereits an deiner Obergrenze?',
      action: 'Mache ein helleres Bild mit der Einstellung für deinen Kameramodus.', guide: 'darkImage',
      success: 'Das Hauptmotiv wird heller. Prüfe auch, ob die wichtigen Ebenen scharf bleiben.',
      more: 'Ist die Blende schon ganz offen, kannst du ein ruhiges Motiv von einer festen Auflage länger belichten. Bei Bewegung helfen mehr Licht oder eine bewusst höhere Auto-ISO-Grenze. Prüfe das Rauschen im neuen Bild.',
      sources: ['manual', 'minTime', 'correction']
    },
    verwackelt: {
      title: 'Das ganze Bild ist verwackelt', group: 'Schärfe', topic: 'Verwacklung und Stabilisierung',
      check: 'Ziehe das Foto groß. Zeigen auch unbewegte Schildkanten oder Türrahmen dieselben Wischspuren?',
      action: 'Stütze die Kamera ab und wiederhole das Foto.',
      success: 'Die festen Kanten erscheinen wieder klar.',
      more: 'Aus der Hand kann ein optischer Stabilisator helfen. Auf einem festen Stativ empfiehlt Sony, SteadyShot auszuschalten. Ist die Wand scharf und nur die Person verwischt, prüfe die Bewegung des Motivs.',
      lensDetail: 'stabilizer', related: ['person-verwischt'], sources: ['steady', 'motion']
    },
    'person-verwischt': {
      title: 'Die Person ist verwischt', group: 'Schärfe', topic: 'Bewegungsunschärfe',
      check: 'Ist die Wand scharf und nur die Person zieht Spuren?',
      action: 'Verkürze die tatsächliche Belichtungszeit und fotografiere dieselbe Bewegung noch einmal.', guide: 'faster',
      success: 'Gesicht und Hände sind beim zweiten Versuch klarer.',
      more: 'Bei gleicher Bewegung halbiert eine halb so lange Belichtung ungefähr die Wischspur. Für dieselbe Bildhelligkeit braucht die Kamera Spielraum bei Blende oder ISO. Eine kürzere Zeit kann bei zu wenig Licht ein dunkleres Bild ergeben.',
      related: ['gesicht-unscharf', 'verwackelt'], sources: ['motion', 'minTime']
    },
    'gesicht-unscharf': {
      title: 'Der Hintergrund ist scharf, das Gesicht nicht', group: 'Schärfe', topic: 'Fokusfeld und Messmodus',
      check: 'Siehst du hinter der Person eine scharfe Ebene und am Gesicht keine Wischspuren?',
      action: 'Lege das Fokusfeld auf das Gesicht. Drücke den Auslöser halb oder nutze deine AF-Taste. Achte auf den Rahmen am Auge und fotografiere.',
      success: 'Beim Vergrößern ist das Auge scharf.',
      more: 'Aktiviere unter MENU → Kamera-einstlg.1 → Ges./AugenAF-Einst die Augenpriorität und wähle „Mensch“ (ab Firmware 2.00). Bei Bewegung hilft AF-C. Ein Spot im Fokusfeld bestimmt, wo die Kamera scharfstellt. Ein Spot im Messmodus bestimmt, wo sie die Helligkeit misst.',
      related: ['person-verwischt'], sources: ['field', 'eye', 'metering']
    },
    'hintere-reihe': {
      title: 'Die hintere Reihe ist unscharf', group: 'Schärfe', topic: 'Schärfe in Gruppen',
      check: 'Ist die vordere Reihe scharf, während die Gesichter dahinter gleichmäßig weich wirken?',
      action: 'Bitte die Gruppe, mit den Gesichtern möglichst gleich weit von der Kamera entfernt zu stehen.',
      success: 'Beim Vergrößern sind die Augen vorne und hinten ausreichend scharf.',
      more: 'Kann die Gruppe nicht umstellen, nutze bei MR 1 „Mehrere Reihen“. In A kann z. B. f/5,6 statt f/4 mehr Tiefe abdecken, wenn dein Objektiv die Werte anbietet. Fokussiere bei einer tiefen Gruppe auf ein Gesicht innerhalb der Gruppe. Prüfe nach dem Abblenden die tatsächliche Zeit, damit die Bewegung scharf bleibt.',
      sources: ['depth', 'aperture']
    },
    'vordergrund-unscharf': {
      title: 'Vorn ist es unscharf, hinten scharf', group: 'Schärfe', topic: 'Fokus im Nahbereich',
      check: 'Kannst du auf das vordere Detail scharfstellen?',
      action: 'Gehe ein Stück zurück und lege das Fokusfeld erneut auf das vordere Detail.',
      success: 'Wird es scharf, warst du möglicherweise zu nah. Prüfe Vordergrund und Ferne getrennt.',
      more: 'Die Naheinstellgrenze zählt ab der Sensorebene. Ziele bei ruhigen Details mit AF-S auf eine kontrastreiche Kante. Mit DMF und Fokuslupe kannst du nachstellen. Sollen beide Ebenen scharf sein, vergleiche ein Bild mit einer größeren Blendenzahl.',
      lensDetail: 'near', sources: ['field', 'depth']
    },
    koernig: {
      title: 'Das Bild ist körnig', group: 'Schärfe', topic: 'Bildrauschen',
      check: 'Sind Kanten scharf, aber die dunklen Flächen körnig?',
      action: 'Bringe die Person näher an eine Lichtquelle und wiederhole das Foto.',
      success: 'Vergleiche bei gleicher Bildhelligkeit und Vergrößerung. Haut und feine Muster sollen erkennbar bleiben.',
      more: 'Bei einem ruhigen Motiv kann eine längere Belichtung von einer Auflage mehr Licht sammeln. Behalte bei Bewegung die nötige kurze Zeit bei. Eine niedrigere ISO-Zahl allein bringt bei gleicher Zeit und Blende kein zusätzliches Licht auf den Sensor.',
      sources: ['light']
    },
    streifen: {
      title: 'Unter Raumlicht sind Streifen im Bild', group: 'Farbe & Licht', topic: 'flimmernde Lampen',
      check: 'Sind die Streifen im aufgenommenen Foto zu sehen?',
      action: 'Prüfe MENU → Kamera-einstlg.2 → Geräuschlose Auf. Ist sie Ein, teste Aus. Ist sie schon Aus, vergleiche zwei Zeiten unter derselben Lampe.',
      success: 'Die Streifen verschwinden und dein Motiv bleibt scharf.',
      more: 'Ist der Menüpunkt unter MR gesperrt, wähle den zugrunde liegenden A- oder M-Modus und gleiche die Aufnahmeparameter ab. Unter flimmerndem Licht kann bei ruhigem Motiv eine längere Zeit helfen. Probiere bei Bewegung eine andere Lichtquelle. LED-Lampen flimmern unterschiedlich.',
      sources: ['silent']
    },
    farbstich: {
      title: 'Weiß oder Haut hat einen Farbstich', group: 'Farbe & Licht', topic: 'Mischlicht und Weißabgleich',
      check: 'Ist auch eine wirklich neutralgraue Fläche neben dem Gesicht verfärbt?',
      action: 'Sieh unter MENU → Kamera-einstlg.1 → Weißabgleich nach. Ist ein altes Preset aktiv, probiere Auto (AWB).',
      success: 'Vergleiche das Grau und die Haut im neuen Bild unter demselben Licht.',
      more: 'Bei gleichbleibendem Licht kannst du den benutzerdefinierten Weißabgleich an einer neutralen Fläche messen. Bekommt eine Gesichtshälfte Fensterlicht und die andere Lampenlicht, dreh die Person zu einer Lichtquelle.',
      sources: ['wb']
    },
    leuchtreklame: {
      title: 'Leuchtreklame verliert Farbe oder Schrift', group: 'Farbe & Licht', topic: 'Farbe in hellen Schriftzügen',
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
  const modes = [
    ['', 'Modus am Display wählen'], ['A-auto', 'A · Auto ISO'], ['A-fixed', 'A · feste ISO'],
    ['S', 'S · Zeit vorgeben'], ['M-auto', 'M · Auto ISO'], ['M-fixed', 'M · feste ISO']
  ];

  function instruction(guide, mode, context) {
    if (!mode) return 'Lies Modus und ISO am Kameradisplay ab.';
    const brighter = guide === 'brighter' || guide === 'darkImage';
    if (guide === 'faster') {
      if (mode === 'A-auto') return 'In A misst die Kamera die Zeit. Wähle unter MENU → Kamera-einstlg.1 → ISO AUTO Min. VS eine kürzere Schwelle. Prüfe die tatsächliche Zeit im Sucher. Am ISO-Maximum kann sie länger sein.';
      if (mode === 'A-fixed') return 'In A mit fester ISO misst die Kamera die Zeit. Öffne die Blende, wenn die Schärfentiefe reicht. Brauchst du eine feste Zeit, wähle S oder M.';
      if (mode.startsWith('M') && context.mode === 'M' && context.shutter?.kind === 'fixed') {
        const denominator = 1 / context.shutter.seconds;
        if (denominator >= 4000) return 'Bei 1/4000 s ist die kürzeste Zeit der α6400 erreicht. Wähle eine ruhigere Bewegungsphase. Prüfe die wichtigen Konturen erneut.';
        const next = [60, 125, 250, 500, 1000, 2000, 4000].find(speed => speed >= denominator * 1.9) || 4000;
        return 'Lies die feste Zeit am Display ab. Stell am Rad für die Verschlusszeit 1/' + next + ' s ein. Vergleiche bei derselben Bewegung.';
      }
      return 'Wähle am Rad für die Verschlusszeit eine kürzere feste Zeit, z. B. 1/500 s statt 1/250 s. Prüfe den neuen Wert am Display und die Bewegung im Foto.';
    }
    const sign = brighter ? 'Plus' : 'Minus';
    if (mode.startsWith('A') || mode === 'S') {
      const first = guide === 'darkImage' ? 'Prüfe zuerst, ob eine versehentliche Minuskorrektur aktiv ist. ' : '';
      const variable = mode === 'S' ? 'Die Kamera wählt die Blende. Prüfe, ob das Objektiv seine Grenze erreicht.' : 'Die Kamera misst die tatsächliche Zeit. Prüfe sie im Sucher.';
      return first + 'Wähle unter MENU → Kamera-einstlg.1 → Belichtungskorr. einen Rastschritt Richtung ' + sign + '. ' + variable;
    }
    if (mode === 'M-auto') {
      const bound = brighter
        ? 'Schon am ISO-Maximum? Öffne die Blende einen Schritt, wenn die Schärfentiefe reicht. Ist sie bereits offen, such mehr Licht.'
        : 'Schon am ISO-Minimum? Verkürze die Zeit, damit weniger Licht auf den Sensor fällt.';
      return bound + ' Hat die ISO noch Spielraum, wähle unter MENU → Kamera-einstlg.1 → Belichtungskorr. einen Rastschritt Richtung ' + sign + '. Zeit und Blende bleiben dabei fest.';
    }
    return brighter
      ? 'Öffne in M mit fester ISO die Blende einen Schritt. Ist sie schon offen, stütze die Kamera bei ruhigem Motiv ab und belichte länger. Such bei Bewegung mehr Licht.'
      : 'Wähle in M mit fester ISO eine kürzere Zeit. Lass die Blende für das Vergleichsbild stehen.';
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
    if (href.startsWith('https://')) {
      a.textContent = text + ' (extern)';
      a.target = '_blank';
      a.rel = 'noopener';
    }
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
    box.replaceChildren(el('p', 'Diese Angaben gelten für ' + lens.model + '.'),
      el('p', 'Naheinstellgrenze ab Sensorebene ' + lens.near + ' · Filtergewinde ' +
      lens.filter.toLocaleString('de-DE') + ' mm.'),
      el('p', lens.stabilizer === 'ohne' ? 'Dieses Objektiv hat keinen optischen Stabilisator. Die α6400 hat keine Stabilisierung im Gehäuse.' :
        'Dieses Objektiv stabilisiert mit ' + lens.stabilizer + '. Aktiviere die Stabilisierung aus der Hand. Schalte sie auf einem festen Stativ aus. Ein Schalter am Objektiv hat Vorrang.'),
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
    const panel = el('div');
    panel.id = 'tips-mode-help';
    const label = el('label', 'Kameramodus');
    const select = el('select');
    select.id = 'tips-mode';
    label.htmlFor = select.id;
    for (const [value, text] of modes) select.add(new Option(text, value));
    const key = context.mode === 'S' ? 'S' : context.mode + '-' + context.isoKind;
    select.value = modes.some(([value]) => value === key) ? key : '';
    const p = el('p');
    p.id = 'tips-mode-instruction';
    p.setAttribute('role', 'status');
    p.setAttribute('aria-live', 'polite');
    function update() { p.textContent = instruction(guide, select.value, context); }
    update();
    select.addEventListener('change', update);
    panel.append(label, select, p);
    return panel;
  }

  function card(content, data, context) {
    const check = el('p', data.check, 'tips-check');
    const first = el('section', undefined, 'card tips-action');
    first.append(el('h3', 'Erster Versuch'), el('p', data.action));
    if (data.guide) first.append(modeHelp(data.guide, context));
    if (data.next) {
      const choices = el('div', undefined, 'tips-related');
      for (const [label, target] of data.next) choices.append(link(label, '#tipps/' + target));
      first.append(choices);
    }
    const success = el('section', undefined, 'tips-result');
    success.append(el('h3', 'Am neuen Foto prüfen'), el('p', data.success));
    const extra = details('Mehr erfahren über ' + data.topic);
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
      body.prepend(related);
    }
    content.append(extra);
  }

  function lightroom(content) {
    const items = [
      ['Belichtung und Farbe beurteilen', 'Öffne die ARW-Datei und richte die Helligkeit am Hauptmotiv aus. Nimm bei hellen Wolken „Lichter“ zurück. Prüfe die Zeichnung. Vollständig ausgefressene Bildbereiche lassen sich so nicht wiederherstellen.'],
      ['Einen Farbstich entfernen', 'Klicke mit der Weißabgleich-Pipette auf eine wirklich neutrale graue Fläche unter demselben Licht wie das Motiv. Prüfe danach Grau und Haut. Bei Mischlicht können verschiedene Bildteile unterschiedliche Korrekturen brauchen.'],
      ['Rauschen und Schärfe vergleichen', 'Vergleiche bei gleicher Vergrößerung und Ausgabegröße eine Schattenfläche und ein feines Detail. Erhöhe die Rauschreduzierung, bis das Korn weniger stört und die Struktur erhalten bleibt. Begrenze die Schärfung mit „Maskieren“ auf Kanten.']
    ];
    for (const [title, text] of items) {
      const section = el('section', undefined, 'tips-result');
      section.append(el('h3', title), el('p', text));
      content.append(section);
    }
    const more = details('Mehr erfahren über die RAW-Bearbeitung');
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
