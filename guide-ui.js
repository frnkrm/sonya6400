/* Bedienelemente für die Aufnahme. Regeln und Herstellerdaten liefert CameraGuide. */
const GuideUI = (() => {
  const labels = {
    scene: 'Was fotografierst du?',
    support: 'Kamerahaltung',
    wind: 'Wind am Motiv',
    depth: 'Gewünschter Schärfebereich',
    water: 'Wie soll das Wasser aussehen?',
    priority: 'Was soll im Bild Vorrang haben?'
  };

  let inputs;
  let details;
  let applySelection;
  let checklistKey;

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function field(key, control, caption = labels[key] || 'Brennweite (mm, Pflicht)') {
    const wrapper = element('div');
    wrapper.className = 'guide-field';
    const label = element('label', caption);
    control.id = 'guide-' + key;
    control.name = control.id;
    label.htmlFor = control.id;
    wrapper.append(label, control);
    return wrapper;
  }

  function initialize() {
    inputs = document.getElementById('guide-inputs');
    details = document.getElementById('guide-details');
    inputs.classList.add('guide-grid');
    const focal = element('input');
    focal.type = 'text';
    focal.inputMode = 'numeric';
    focal.step = '1';
    focal.required = true;
    focal.setAttribute('aria-describedby', 'guide-mm-description guide-mm-error');
    const focalField = field('mm', focal);
    const description = element('span');
    description.className = 'guide-hint';
    description.id = 'guide-mm-description';
    const error = element('span');
    error.id = 'guide-mm-error';
    error.className = 'guide-error';
    error.setAttribute('role', 'status');
    focalField.append(description, error);
    inputs.append(focalField);

    // Ungültige Eingaben bleiben zur Korrektur stehen. Die letzte gültige Empfehlung bleibt nutzbar.
    focal.addEventListener('change', () => {
      const mm = Number(focal.value);
      if (!/^\d+$/.test(focal.value) || mm < Number(focal.min) || mm > Number(focal.max)) {
        focal.setAttribute('aria-invalid', 'true');
        error.textContent = 'Gib eine ganze Brennweite von ' + focal.min + ' bis ' + focal.max +
          ' mm ein. Die Empfehlung gilt für ' + focal.dataset.applied + ' mm.';
        focal.setCustomValidity(error.textContent);
        return;
      }
      focal.setCustomValidity('');
      focal.removeAttribute('aria-invalid');
      error.textContent = '';
      applySelection({mm});
    });
    for (const key of Object.keys(labels)) {
      const select = element('select');
      for (const [value, text] of CameraGuide.options[key]) {
        const option = element('option', text);
        option.value = value;
        select.append(option);
      }
      select.addEventListener('change', () => applySelection({[key]: select.value}));
      inputs.append(field(key, select));
    }
    const technique = element('select');
    for (const [value, label] of [['', 'Normale Aufnahme'], ['pan', 'Mitzieher'], ['trails', 'Lichtspuren']]) {
      technique.add(new Option(label, value));
    }
    technique.addEventListener('change', () => applySelection({technique: technique.value, creativeTime: undefined}));
    inputs.append(field('technique', technique, 'Bildwirkung'));
    const creativeTime = element('select');
    creativeTime.addEventListener('change', () => applySelection({creativeTime: creativeTime.value}));
    inputs.append(field('creativeTime', creativeTime, 'Feste Belichtungszeit'));

    details.innerHTML = `
      <details><summary>Warum diese Startwerte?</summary><div>
        <p id="guide-reason"></p>
        <p id="guide-stability"></p>
        <p id="guide-framing"></p>
        <p id="guide-profile"></p>
        <div id="guide-scene-tips"></div>
        <p id="guide-aperture-note"></p>
        <div class="guide-field">
          <label for="guide-aperture">Welche Blende möchtest du prüfen?</label>
          <select id="guide-aperture" aria-describedby="guide-aperture-range guide-aperture-result"></select>
          <span id="guide-aperture-range" class="guide-hint"></span>
          <p id="guide-aperture-result" class="guide-hint" role="status"></p>
        </div>
        <ul id="guide-sources" aria-label="Quellen zu dieser Empfehlung"></ul>
      </div></details>
      <details><summary>Checkliste vor Ort</summary><div id="guide-checklist"></div></details>`;
    const aperture = document.getElementById('guide-aperture');
    aperture.add(new Option('Blendenzahl wählen', ''));
    // Drittelstufen und die zusätzliche Zoom-Offenblende f/4,8.
    for (const number of [1.4, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3.2, 3.5, 4, 4.5, 4.8, 5, 5.6, 6.3, 7.1, 8, 9, 10, 11, 13, 14, 16, 18, 20, 22, 25, 29, 32, 36]) {
      aperture.add(new Option('f/' + number.toLocaleString('de-DE'), String(number)));
    }
  }

  function showSelection(key, value, visible) {
    const select = document.getElementById('guide-' + key);
    select.parentElement.hidden = !visible;
    select.value = value;
    UIControls.syncChoice(select, select.parentElement.querySelector('label'));
  }

  function setText(id, text) {
    document.getElementById(id).textContent = text;
  }

  function updateChecklist(s, o) {
    const checks = [
      'Richte den Horizont aus und prüfe die vier Bildränder.',
      o.tripod ? 'Fixiere das Stativ und prüfe die Auslösung.' : null,
      CameraGuide.profiles[s.lens].stabilizer === 'ohne' ? null : o.stability,
      s.motiv === 'landscape' && s.depth === 'near' && s.scene !== 'stars'
        ? 'Vergrößere Vordergrund und Ferne im Probebild.'
        : 'Prüfe das wichtigste Motivdetail in der Vergrößerung.',
      'Prüfe die hellen Bildteile im Histogramm und am Motiv.',
      'Lies die Zeit im Sucher ab und prüfe die Bewegung im Probebild.'
    ].filter(Boolean);
    const key = JSON.stringify([s, checks]);
    if (key === checklistKey) return;
    checklistKey = key;
    const rows = checks.map(text => {
      const label = element('label');
      label.className = 'ck';
      const box = element('input');
      box.type = 'checkbox';
      label.append(box, element('span', text));
      return label;
    });
    document.getElementById('guide-checklist').replaceChildren(...rows);
  }

  function render(s, o, bag, changeSelection) {
    if (!inputs) initialize();
    applySelection = changeSelection;
    const landscape = s.motiv === 'landscape';
    const water = landscape && s.scene === 'water';
    const profile = CameraGuide.profiles[s.lens];
    const [short, long] = profile.range;
    const focal = document.getElementById('guide-mm');
    focal.min = short;
    focal.max = long;
    focal.readOnly = short === long;
    focal.labels[0].textContent = focal.readOnly ? 'Feste Brennweite (mm)' : 'Brennweite (mm, Pflicht)';
    // Auch bei Wetter- und Motivänderungen einen unfertigen oder ungültigen Zoomwert erhalten.
    const sameSetting = focal.dataset.lens === s.lens && focal.dataset.applied === String(s.mm);
    if (!sameSetting) {
      focal.value = s.mm;
      focal.setCustomValidity('');
      focal.removeAttribute('aria-invalid');
      setText('guide-mm-error', '');
    }
    focal.dataset.lens = s.lens;
    focal.dataset.applied = s.mm;
    const kb = (s.mm * 1.5).toLocaleString('de-DE');
    const range = short === long ? 'Festbrennweite' : short + '–' + long + ' mm am Zoom';
    setText('guide-mm-description', range + ' · Bildwinkel wie ' + kb + ' mm an Kleinbild');
    showSelection('scene', s.scene, landscape);
    showSelection('support', s.support, landscape);
    showSelection('wind', s.wind, landscape);
    showSelection('depth', s.depth, landscape);
    showSelection('water', s.water, water);
    showSelection('priority', s.priority, water && s.water === 'soft' && s.wind !== 'calm');
    showSelection('technique', s.technique || '', ['street', 'city'].includes(s.motiv));
    const creativeTime = document.getElementById('guide-creativeTime');
    if (creativeTime.dataset.technique !== (s.technique || '')) {
      creativeTime.replaceChildren();
      for (const value of Object.keys(CameraGuide.creativeTimes[s.technique] || {})) {
        creativeTime.add(new Option(value + ' s', value));
      }
      creativeTime.dataset.technique = s.technique || '';
    }
    showSelection('creativeTime', s.creativeTime || '', Boolean(s.technique));

    setText('guide-reason', o.reason);
    document.getElementById('guide-scene-tips').replaceChildren(
      ...(landscape ? o.tip.filter(text => !text.startsWith('Bei dieser Zoomstellung')).map(text => element('p', text)) : [])
    );
    setText('guide-stability', o.stability);
    const framing = document.getElementById('guide-framing');
    framing.hidden = !landscape;
    framing.textContent = landscape ? CameraGuide.framing(s, bag) : '';
    setText('guide-profile', profile.brand + ' ' + profile.model + ' · Sony E · Filtergewinde ' +
      Number(profile.filter).toLocaleString('de-DE') + ' mm · Naheinstellgrenze ab Sensorebene ' + profile.near +
      (profile.focusSwitch ? ' · Stell den Objektivschalter für Autofokus auf AF.' : ''));
    const limits = CameraGuide.apertureLimits(s.lens, s.mm, s.displayOpen);
    const note = document.getElementById('guide-aperture-note');
    note.hidden = !limits.conservative;
    note.textContent = 'Für diese Zoomstellung fehlt eine belegte Offenblende. Die Empfehlung verwendet deshalb die am langen Ende verfügbare Öffnung.';
    document.getElementById('guide-sources').replaceChildren(...o.sources.map(source => {
      const item = element('li');
      const link = element('a', source.name + ' (extern)');
      link.rel = 'noopener';
      link.target = '_blank';
      link.href = source.url;
      item.append(link);
      return item;
    }));
    const aperture = document.getElementById('guide-aperture');
    setText('guide-aperture-range', 'Bei ' + s.mm + ' mm empfiehlt der Kompass f/' +
      limits.open.toLocaleString('de-DE') + ' bis f/' + limits.closed.toLocaleString('de-DE') + '.');
    function checkAperture() {
      const format = n => n.toLocaleString('de-DE');
      const desired = Number(aperture.value);
      let result;
      aperture.removeAttribute('aria-invalid');
      if (aperture.value === '') {
        result = '';
      } else if (desired < limits.open && limits.conservative && desired >= profile.opening[0]) {
        result = 'Die Offenblende bei dieser Zoomstellung ist unbekannt. Prüfe die Offenblende an der Kamera.';
      } else if (desired > limits.closed && desired <= profile.closedAtTele && s.mm > short) {
        result = s.mm === long
          ? 'Am Teleende lässt sich dieses Modell bis f/' + format(profile.closedAtTele) + ' schließen. Die Empfehlung begrenzt auf f/' + format(limits.closed) + '.'
          : 'Die höchste Blendenzahl hängt bei diesem Zoom von der Brennweite ab. Prüfe den Wert am Display.';
      } else if (desired < limits.open || desired > limits.closed) {
        result = 'Außerhalb des belegten Bereichs. Versuch f/' + format(o.aperture) + ' als Startwert.';
        aperture.setAttribute('aria-invalid', 'true');
      } else {
        result = 'Innerhalb der berücksichtigten Grenzen. Prüfe die Blendenstufe am Einstellrad.';
      }
      setText('guide-aperture-result', result);
    }
    aperture.onchange = checkAperture;
    checkAperture();
    updateChecklist(s, o);
  }

  return {render};
})();
