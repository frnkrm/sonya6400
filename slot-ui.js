/* DOM für den Speicherabruf. Empfehlungen und Vergleich bleiben in SlotGuide. */
const SlotUI = (() => {
  function mount({store, lensState, rememberOptics, getBag, openBag, inspect, share, changed}) {
    const get = id => document.getElementById(id);
    const el = (tag, text, cls) => {
      const node = document.createElement(tag);
      if (text !== undefined) node.textContent = text;
      if (cls) node.className = cls;
      return node;
    };
    let slot;
    let input = {};
    let plan;
    const lensNames = LegacyCompass.profiles;
    const buttons = new Map();
    const selects = new Map();
    const baselineKey = id => 'slot.baseline.' + id;

    function saved(key) {
      try { return JSON.parse(store.get(key)); } catch { return null; }
    }

    function buildPicker() {
      const group = get('slot-groups');
      for (const [medium, label] of [['internal', 'In der Kamera'], ['card', 'Auf der Speicherkarte']]) {
        const panel = el('section', undefined, 'picker-section');
        panel.append(el('h3', label));
        for (const item of SlotGuide.slots.filter(item => item.medium === medium)) {
          const button = el('button', undefined, 'slot-choice');
          button.type = 'button';
          button.dataset.slot = item.id;
          const copy = el('span', undefined, 'choice-copy');
          copy.append(el('strong', item.name), el('small', item.description));
          const arrow = el('span', '→', 'choice-arrow');
          arrow.setAttribute('aria-hidden', 'true');
          button.append(el('span', item.id, 'slot-code'), copy, arrow);
          button.addEventListener('click', () => {
            const optics = lensState();
            const savedPlan = SlotGuide.plan(item.id, optics, saved(baselineKey(item.id)));
            const options = savedPlan.confirmed ? savedPlan.baseline.options : {};
            open(item.id, {...options, ...optics}, true);
          });
          buttons.set(item.id, button);
          panel.append(button);
        }
        group.append(panel);
      }
    }

    function buildArchive() {
      const existing = [];
      const names = ['Modus und Blende', 'ISO und Zeit', 'Fokus, EV und Bildfolge', 'Im Speicherplatz gesichert'];
      for (let i = 0; i < 5; i++) {
        const slot = SlotGuide.slots[i];
        const fields = [];
        for (let j = 0; j < names.length; j++) {
          const key = 'ck' + i + '_' + j;
          if (store.get(key) === null) continue;
          const label = el('label', undefined, 'ck');
          const box = el('input');
          box.type = 'checkbox';
          box.dataset.k = key;
          box.checked = store.get(key) === '1';
          box.addEventListener('change', () => store.set(key, box.checked ? '1' : '0'));
          label.append(box, el('span', names[j]));
          fields.push(label);
        }
        if (fields.length) existing.push(el('h3', slot.id + ' · ' + slot.name), ...fields);
      }
      get('old-slots').hidden = !existing.length;
      get('old-checks').replaceChildren(el('p', 'Die alten Haken enthalten keine Einstellwerte.'), ...existing);
    }

    function makeFields() {
      const fieldset = get('slot-fields');
      fieldset.replaceChildren(el('legend', 'Bei Bedarf anpassen'));
      selects.clear();
      for (const {key, label, choices} of slot.options) {
        const field = el('label', label);
        const select = el('select');
        select.name = key;
        select.id = 'slot-choice-' + key;
        field.htmlFor = select.id;
        for (const [value, name] of choices) select.add(new Option(name, value));
        select.addEventListener('change', () => {
          input[key] = select.value;
          update();
        });
        selects.set(key, select);
        field.append(select);
        fieldset.append(field);
      }
    }

    function updateOptics() {
      const {lens, mm} = plan.selection;
      const options = [...new Set([...getBag(), lens])];
      const select = get('slot-lens');
      if (select.dataset.options !== options.join(' ')) {
        select.replaceChildren(...options.map(key => new Option(lensNames[key].n, key)));
        select.dataset.options = options.join(' ');
      }
      select.value = lens;
      const [min, max] = CameraGuide.profiles[lens].range;
      const focal = get('slot-mm');
      focal.min = min;
      focal.max = max;
      focal.readOnly = min === max;
      focal.value = mm;
      focal.removeAttribute('aria-invalid');
      get('slot-optics-error').textContent = '';
      get('slot-optics-title').textContent = lensNames[lens].s + ' · ' + mm + ' mm';
    }

    function update(notify = true) {
      if (!slot) return;
      plan = SlotGuide.plan(slot.id, input, saved(baselineKey(slot.id)));
      const {confirmed, steps, checks = []} = plan;
      const number = steps.length;
      const ready = confirmed && !number && !checks.length;
      get('slot-badge').textContent = slot.id;
      get('slot-title').textContent = slot.name;
      const card = slot.medium === 'card';
      get('slot-recall').textContent = (card ? 'Eingerichtete Karte einlegen. ' : '') + 'Wahlrad auf MR → ' + slot.id + ' wählen → Mitte drücken.';
      get('slot-feedback').dataset.state = !confirmed ? 'unknown' : ready ? 'ready' : 'adjust';
      get('slot-status').textContent = !confirmed ? 'Profil einmal abgleichen' : ready
        ? 'Bereit zum Fotografieren' : !number ? 'Anzeige an der Kamera prüfen' : number === 1 ? 'Eine Einstellung ändern' : number + ' Einstellungen ändern';
      get('slot-note').textContent = !confirmed
        ? 'Rufe den Slot an der Kamera ab und vergleiche seine Werte.'
        : ready ? 'Nach dem Abruf passt dein bestätigtes Profil.' : number ? 'Nach dem Abruf an der Kamera einstellen.' : 'Für diese Werte fehlt ein sicherer Vergleich.';
      get('slot-steps').hidden = !confirmed || !number;
      get('slot-check-block').hidden = !checks.length;
      const displayRow = ({label, value}) => {
        const row = el('li');
        row.append(el('span', label), el('strong', value));
        return row;
      };
      get('slot-steps').replaceChildren(...steps.map(displayRow));
      get('slot-checks').replaceChildren(...checks.map(displayRow));
      get('slot-setup-label').textContent = confirmed ? 'Bestätigtes Profil ansehen' : 'Werte zum Abgleichen';
      const rows = confirmed ? plan.settings : plan.targetSettings;
      get('slot-settings').replaceChildren(...rows.flatMap(({label, value}) => [el('dt', label), el('dd', value)]));
      get('slot-setup-instructions').textContent = confirmed
        ? 'Von dir beim Abruf bestätigt. Nach Änderungen an Kamera oder Speicherkarte erneut abgleichen.'
        : 'Vergleiche diese Aufnahme mit dem abgerufenen Speicherplatz. Stimmen die Werte, bestätige sie unten. Die Taste speichert den Abgleich auf diesem Gerät.';
      get('slot-register').hidden = confirmed;
      get('slot-register-how').textContent = 'Freien Platz wählen oder bisherige Belegung bewusst ersetzen. Am Wahlrad ' + plan.recommendation.mode +
        ' einstellen und die Werte oben übernehmen. MENU → Kamera-einstlg.1 → Speicher → ' + slot.id + ' → Mitte. Anschließend über MR erneut abrufen.';
      get('slot-ev-step').hidden = plan.recommendation.evn === null || Number.isInteger(plan.recommendation.evn);
      get('slot-confirm').hidden = confirmed;
      get('slot-forget').hidden = !confirmed;
      get('slot-tip').textContent = slot.tip;
      for (const [key, select] of selects) select.value = plan.selection[key];
      updateOptics();
      if (notify) changed();
    }

    function open(id, values = {}, focus = false) {
      const found = SlotGuide.slots.find(item => item.id === id);
      if (!found) return false;
      slot = found;
      input = {...values};
      get('slot-picker').hidden = true;
      get('slot-detail').hidden = false;
      for (const id of ['slot-setup', 'slot-tips', 'slot-optics', 'slot-register']) get(id).open = false;
      makeFields();
      update(false);
      if (focus) {
        changed();
        window.scrollTo(0, 0);
        get('slot-title').focus();
      }
      return true;
    }

    function picker(focus = false) {
      const previous = slot?.id;
      slot = undefined;
      plan = undefined;
      get('slot-detail').hidden = true;
      get('slot-picker').hidden = false;
      if (focus) {
        changed();
        window.scrollTo(0, 0);
        buttons.get(previous)?.focus();
      }
    }

    get('slot-back').addEventListener('click', () => picker(true));
    get('slot-lens').addEventListener('change', event => {
      input.lens = event.target.value;
      delete input.mm;
      update();
      rememberOptics(plan.selection);
    });
    get('slot-mm').addEventListener('change', event => {
      const field = event.target;
      if (!field.validity.valid) {
        field.setAttribute('aria-invalid', 'true');
        get('slot-optics-error').textContent = 'Ganze Brennweite von ' + field.min + ' bis ' + field.max + ' mm eingeben.';
        return;
      }
      input.mm = field.valueAsNumber;
      update();
      rememberOptics(plan.selection);
    });
    get('slot-bag').addEventListener('click', openBag);
    get('slot-confirm').addEventListener('click', () => {
      store.set(baselineKey(slot.id), JSON.stringify(plan.targetBaseline));
      get('slot-setup').open = false;
      update();
      get('slot-status').focus();
    });
    get('slot-forget').addEventListener('click', () => {
      store.set(baselineKey(slot.id), 'null');
      update();
      get('slot-confirm').focus();
    });
    get('slot-expert').addEventListener('click', () => inspect(slot.id, plan));
    get('slot-share').addEventListener('click', () => share(slot.id, plan));
    window.addEventListener('storage', event => {
      if (slot && (!event.key || event.key === baselineKey(slot.id))) update(false);
    });
    buildPicker();
    buildArchive();

    return {
      open, picker,
      current() { return slot && {id: slot.id, plan}; },
      refreshBag(removed) {
        if (slot && plan.selection.lens === removed) {
          input.lens = getBag()[0];
          delete input.mm;

        }
        update();
      }
    };
  }
  return {mount};
})();
