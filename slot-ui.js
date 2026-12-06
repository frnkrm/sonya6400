/* Bedienung und lokale Beobachtungen. Die Kamerawerte berechnet SlotGuide. */
const SlotUI = (() => {
  function mount({store, lensState, rememberOptics, getBag, openBag, inspect, share, changed}) {
    const get = id => document.getElementById(id);
    const el = (tag, text, cls) => {
      const node = document.createElement(tag);
      if (text !== undefined) node.textContent = text;
      if (cls) node.className = cls;
      return node;
    };
    const lensNames = LegacyCompass.profiles;
    const buttons = new Map();
    const cardKey = 'slot.archiveCard';
    const mountedKey = 'slot.mountedOptics';
    const setupKey = item => 'slot.v2.baseline.' + item.intent;
    const oldKey = id => 'slot.baseline.' + id;
    let slot;
    let archived = false;
    let input = {};
    let plan;
    let recallAgain = false;

    function saved(key) {
      try { return JSON.parse(store.get(key)); } catch { return null; }
    }

    function oldSnapshot(item) {
      const record = saved(oldKey(item.id));
      if (!record) return null;
      const previous = SlotGuide.archivePlan(item.id, {...record.options, lens: record.lens, mm: record.mm}, record);
      return previous?.confirmed ? previous : null;
    }

    function mountedMatches(lens, mm) {
      const current = saved(mountedKey);
      return current?.lens === lens && current.mm === mm;
    }

    function resolve(id, values = {}, historical = false) {
      if (!values || typeof values !== 'object' || Array.isArray(values)) values = {};
      const items = historical ? SlotGuide.archiveSlots : SlotGuide.slots;
      const item = items.find(row => row.id === id);
      if (!item) return null;
      const lens = Object.hasOwn(lensNames, values.lens) ? values.lens : lensState().lens;
      const {mm} = CameraGuide.normalize(values, {lens});
      const prefs = {...values, lens, mm, opticsKnown: mountedMatches(lens, mm)};
      if (!historical) {
        const record = saved(setupKey(item));
        const mounted = saved(mountedKey);
        if (prefs.opticsKnown && prefs.displayOpen == null) prefs.displayOpen = mounted.displayOpen;
        return SlotGuide.plan(id, prefs, record, saved(oldKey(id)));
      }

      const previous = oldSnapshot(item);
      const signature = previous && JSON.stringify(previous.baseline);
      const linked = Boolean(item.medium === 'card' && signature && saved(cardKey)?.[id] === signature);
      const result = SlotGuide.archivePlan(id, prefs, linked ? previous.baseline : null);
      const checks = [...result.checks];
      if (linked && !prefs.opticsKnown) checks.push({key: 'optics', label: 'Montiertes Objektiv', value: lensNames[lens].s + ' · ' + mm + ' mm'});
      const status = !linked ? 'check' : result.steps.length ? 'change' : checks.length ? 'check' : 'ready';
      return {...result, archived: true, checks, status, previous, linked};
    }

    function rememberMounted() {
      const {lens, mm, displayOpen} = plan.selection;
      store.set(mountedKey, JSON.stringify({lens, mm, displayOpen}));
      rememberOptics({lens, mm});
    }

    function choiceButton(item, historical) {
      const button = el('button', undefined, 'slot-choice');
      button.type = 'button';
      if (historical) button.dataset.archiveSlot = item.id;
      else button.dataset.slot = item.id;
      const code = item.medium === 'internal' ? 'MR ' + item.id : item.id;
      const copy = el('span', undefined, 'choice-copy');
      copy.append(el('strong', item.name), el('small', item.description));
      const arrow = el('span', '→', 'choice-arrow');
      arrow.setAttribute('aria-hidden', 'true');
      button.append(el('span', code, 'slot-code'), copy, arrow);
      button.addEventListener('click', () => {
        if (historical) {
          const previous = oldSnapshot(item);
          if (previous) openArchive(item.id, previous.defaults, true);
        } else open(item.id, lensState(), true);
      });
      buttons.set((historical ? 'old-' : '') + item.id, button);
      return button;
    }

    function buildArchive() {
      const area = get('slot-archive-list');
      area.replaceChildren();
      let cardExists = false;
      for (const item of SlotGuide.archiveSlots) {
        if (!saved(oldKey(item.id))) continue;
        if (oldSnapshot(item)) {
          area.append(choiceButton(item, true));
          if (item.medium === 'card') cardExists = true;
        } else {
          const note = el('details');
          const body = el('div');
          body.append(el('p', 'Ursprünglicher Eintrag. Einzelne Werte lassen sich heute nicht sicher zuordnen.'));
          const record = saved(oldKey(item.id));
          const code = el('pre', JSON.stringify(record, null, 2));
          code.className = 'old-record';
          body.append(code);
          note.append(el('summary', item.id + ' · Ursprüngliche Notiz'), body);
          area.append(note);
        }
      }
      get('slot-archive-intro').textContent = area.childElementCount
        ? 'Frühere Belegungen behalten ihre damalige Nummer. M1 bis M4 gehören zur jeweiligen Karte.'
        : 'M1 bis M4 sind für eigene Profile frei. Die drei Aufnahmeprofile liegen in der Kamera.';
      get('slot-card-switch').hidden = !cardExists;

      const existing = [];
      const names = ['Modus und Blende', 'ISO und Zeit', 'Fokus, EV und Bildfolge', 'Im Speicherplatz gesichert'];
      for (const [i, old] of SlotGuide.archiveSlots.slice(0, 5).entries()) {
        const fields = [];
        for (const [j, name] of names.entries()) {
          const key = 'ck' + i + '_' + j;
          if (store.get(key) === null) continue;
          const label = el('label', undefined, 'ck');
          const box = el('input');
          box.type = 'checkbox';
          box.dataset.k = key;
          box.checked = store.get(key) === '1';
          box.addEventListener('change', () => store.set(key, box.checked ? '1' : '0'));
          label.append(box, el('span', name));
          fields.push(label);
        }
        if (fields.length) existing.push(el('h3', old.id + ' · ' + old.name), ...fields);
      }
      get('old-slots').hidden = !existing.length;
      get('old-checks').replaceChildren(el('p', 'Diese Haken dokumentieren frühere Einrichtungsschritte.'), ...existing);
    }

    function buildFields() {
      const fieldset = get('slot-fields');
      fieldset.replaceChildren(el('legend', archived ? 'Frühere Variante' : 'Für diese Aufnahme'));
      for (const {key, label, choices} of slot.options) {
        if (archived) {
          const field = el('label', label);
          const select = el('select');
          select.name = key;
          for (const [value, name] of choices) select.add(new Option(name, value));
          select.addEventListener('change', () => { input[key] = select.value; update(); });
          field.append(select);
          fieldset.append(field);
          continue;
        }
        for (const [value, name] of choices) {
          const field = el('label', undefined, 'variant-choice');
          const radio = el('input');
          radio.type = 'radio';
          radio.name = key;
          radio.value = value;
          field.append(radio, el('span', name));
          radio.addEventListener('change', () => chooseVariant(value));
          fieldset.append(field);
        }
      }
    }

    function chooseVariant(value) {
      recallAgain = plan.selection.variant !== 'base';
      input.variant = value;
      delete input.keepDepth;
      update();
    }

    function updateOptics() {
      const {lens, mm, displayOpen} = plan.selection;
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
      get('slot-mounted').hidden = mountedMatches(lens, mm);
      const openings = archived ? [] : CameraGuide.displayOpenChoices(lens, mm);
      const opening = get('slot-display-open');
      get('slot-open-label').hidden = !openings.length;
      if (opening.dataset.choices !== openings.join(' ')) {
        opening.replaceChildren(new Option('Noch nicht abgelesen', ''), ...openings.map(n => new Option('f/' + n.toLocaleString('de-DE'), String(n))));
        opening.dataset.choices = openings.join(' ');
      }
      opening.value = displayOpen == null ? '' : String(displayOpen);
    }

    function rowsForDisplay(rows) {
      return rows.map(({label, value}) => {
        const row = el('li');
        row.append(el('span', label), el('strong', value));
        return row;
      });
    }

    function showFeedback() {
      const {status, steps, checks} = plan;
      const statusText = {setup: 'Einmal einrichten', ready: 'Nach dem Abruf bereit', change: steps.length === 1 ? 'Diesen Wert ändern' : 'Diese Werte ändern', check: 'Am Display prüfen'};
      get('slot-feedback').dataset.state = status;
      get('slot-status').textContent = statusText[status];
      let note = '';
      if (archived && !plan.linked) {
        note = slot.medium === 'internal' ? 'Früheres Aufnahmeziel. Vergleiche die Werte mit der heutigen Belegung.'
          : plan.previous ? 'Die Zuordnung zur eingelegten Karte ist offen.' : 'Dieses geteilte Ziel enthält keine Bestätigung für deine Karte.';
      } else if (status === 'setup') note = 'Vorhandene Belegung ansehen und die Basis unten vergleichen.';
      get('slot-note').textContent = note;
      get('slot-note').hidden = !note;
      const showChanges = status !== 'setup' && steps.length > 0;
      get('slot-steps').hidden = !showChanges;
      get('slot-steps').replaceChildren(...(showChanges ? rowsForDisplay(steps) : []));
      const showChecks = status !== 'setup' && checks.length > 0;
      get('slot-check-block').hidden = !showChecks;
      get('slot-check-block').querySelector('p').hidden = status === 'check';
      get('slot-checks').replaceChildren(...(showChecks ? rowsForDisplay(checks) : []));
    }

    function showSetup() {
      const base = archived || plan.selection.variant === 'base' ? plan : resolve(slot.id, {...input, variant: 'base'});
      const stored = !archived && base.confirmed ? saved(setupKey(slot)) : null;
      const partial = stored && stored.lens === base.selection.lens && stored.mm === base.selection.mm &&
        base.targetSettings.some(row => !Object.hasOwn(stored.values, row.key));
      const hasBase = Boolean(stored && !partial);
      const variant = !archived && plan.selection.variant !== 'base';
      const original = archived && plan.previous;
      const sameArchiveTarget = original && JSON.stringify(plan.targetBaseline) === JSON.stringify(original.baseline);
      const migration = !archived && !stored && Boolean(oldSnapshot(slot));
      get('slot-setup-label').textContent = archived ? 'Frühere Werte ansehen' : hasBase ? 'Bestätigte Basis'
        : partial ? 'Fehlende Basiswerte abgleichen' : 'Basis am Display vergleichen';
      get('slot-setup-instructions').textContent = archived
        ? 'Archiv der ursprünglichen Belegung. Das Aufnahmeziel kannst du im Kompass öffnen oder teilen.'
        : hasBase ? 'Diese Grundbelegung hast du nach dem Abruf geprüft.'
        : 'Rufe den Platz ab. Vergleiche das montierte Objektiv und die angezeigten Werte. Bei einer neuen Belegung speichere die Basis zuerst in der Kamera.';
      const setupOptics = original && sameArchiveTarget ? original.baseline : hasBase ? stored : base.selection;
      get('slot-setup-optics').textContent = 'Objektiv beim Abgleich: ' + lensNames[setupOptics.lens].n + ' · ' + setupOptics.mm + ' mm';
      const rows = original && sameArchiveTarget ? original.settings : hasBase ? base.settings : base.targetSettings;
      get('slot-setup-time').textContent = base.recommendation.how;
      const previous = {ready: partial ? 'Bestätigt' : 'Früher gleich', check: 'Offen', change: 'Abweichend'};
      const values = get('slot-settings');
      values.replaceChildren(...rows.flatMap(row => {
        const term = el('dt', row.label);
        const description = el('dd', row.value);
        if ((migration || partial) && previous[row.status]) description.append(el('small', previous[row.status], 'comparison-tag'));
        return [term, description];
      }));
      get('slot-format-label').hidden = archived || hasBase;
      get('slot-format').value = base.selection.format;
      get('slot-register').hidden = archived || hasBase;
      get('slot-register-how').textContent = 'Vorhandene Belegung ansehen. Am Wahlrad ' + base.recommendation.mode +
        ' einstellen und die Basiswerte oben setzen. MENU → Kamera-einstlg.1 → Speicher → ' + slot.id + ' → Mitte. Anschließend über MR erneut abrufen.';
      get('slot-register-detail').textContent = slot.id === '2'
        ? 'Bei Serie AEL mit Auslöser auf Auto oder Aus prüfen. Der mechanische erste Vorhang kann die Seriengeschwindigkeit senken.'
        : 'Bei OSS/VC hat ein Schalter am Objektiv Vorrang. Global wirkende Einstellungen nach Änderungen erneut prüfen.';
      get('slot-confirm').hidden = archived || hasBase || variant;
      get('slot-confirm').disabled = base.canConfirm === false;
      get('slot-forget').hidden = !hasBase;
      get('slot-base-link').hidden = !variant || hasBase;
      get('slot-card-confirm').hidden = !original || slot.medium !== 'card' || plan.linked || !sameArchiveTarget;
      get('slot-card-switch-current').hidden = !archived || slot.medium !== 'card' || !plan.linked;
      const hint = !archived && !hasBase && !variant && base.canConfirm === false
        ? 'Lies die kleinste F-Zahl bei diesem Zoom an der Kamera ab. Trage sie unter Objektiv ein.'
        : !archived && !hasBase && variant ? 'Für den ersten Abgleich zur Basis wechseln.' : '';
      get('slot-confirm-hint').textContent = hint;
      get('slot-confirm-hint').hidden = !hint;
    }

    function update(notify = true) {
      if (!slot) return;
      plan = resolve(slot.id, input, archived);
      get('slot-badge').textContent = slot.medium === 'internal' ? 'MR ' + slot.id : slot.id;
      get('slot-title').textContent = slot.name;
      get('slot-recall').textContent = archived ? 'Frühere Belegung · ' + (slot.medium === 'internal' ? 'Kamera' : 'Speicherkarte')
        : (recallAgain ? 'Erneut abrufen: ' : '') + 'Wahlrad MR → ' + slot.id + ' → Mitte.';
      showFeedback();
      showSetup();
      const {variant, keepDepth} = plan.selection;
      for (const field of get('slot-fields').querySelectorAll('input, select')) {
        if (field.type === 'radio') field.checked = field.value === variant;
        else field.value = plan.selection[field.name];
      }
      get('slot-depth-field').hidden = archived || slot.intent !== 'action' || variant !== 'indoor';
      get('slot-keep-depth').checked = keepDepth === true;
      const variantSelected = !archived && variant !== 'base';
      get('slot-target').hidden = !variantSelected;
      if (variantSelected) {
        get('slot-target-time').textContent = plan.recommendation.how;
        get('slot-target-settings').replaceChildren(...plan.targetSettings.flatMap(row =>
          [el('dt', row.label), el('dd', row.value)]));
      }
      get('slot-tip').textContent = slot.tip;
      const topics = {rows: ['hintere-reihe', 'Die hintere Reihe ist unscharf'], faster: ['person-verwischt', 'Nur die Person ist verwischt'],
        indoor: ['zu-dunkel', 'Das Bild ist zu dunkel'], highlights: ['zu-hell', 'Das Bild ist zu hell'], near: ['vordergrund-unscharf', 'Der Vordergrund ist unscharf'],
        people: ['gesicht-unscharf', 'Das Gesicht ist unscharf'], action: ['person-verwischt', 'Nur die Person ist verwischt'], still: ['verwackelt', 'Das ganze Bild ist verwackelt']};
      const topic = topics[variant] || topics[slot.intent];
      get('slot-symptom').hidden = !topic;
      if (topic) {
        get('slot-symptom').textContent = topic[1];
        get('slot-symptom').href = '#tipps/' + topic[0];
      }
      updateOptics();
      if (notify) changed();
    }

    function enter(item, values, focus, historical) {
      if (!item) return false;
      slot = item;
      archived = historical;
      input = {...values};
      recallAgain = false;
      get('slot-picker').hidden = true;
      get('slot-detail').hidden = false;
      for (const id of ['slot-setup', 'slot-tips', 'slot-optics', 'slot-register', 'slot-target']) get(id).open = false;
      buildFields();
      update(false);
      if (focus) {
        changed();
        window.scrollTo(0, 0);
        get('slot-title').focus();
      }
      return true;
    }
    const open = (id, values = {}, focus = false) => enter(SlotGuide.slots.find(item => item.id === id), values, focus, false);
    const openArchive = (id, values = {}, focus = false) => enter(SlotGuide.archiveSlots.find(item => item.id === id), values, focus, true);

    function picker(focus = false) {
      const previous = (archived ? 'old-' : '') + slot?.id;
      slot = undefined;
      plan = undefined;
      get('slot-detail').hidden = true;
      get('slot-picker').hidden = false;
      if (focus) {
        changed();
        window.scrollTo(0, 0);
        const returnTo = buttons.get(previous);
        (returnTo?.isConnected ? returnTo : get('slot-picker').querySelector('h2')).focus();
      }
    }

    function setOptics(patch) {
      Object.assign(input, patch);
      input.displayOpen = null;
      if ('lens' in patch) delete input.mm;
      update(false);
      rememberMounted();
      update();
    }

    get('slot-back').addEventListener('click', () => picker(true));
    get('slot-lens').addEventListener('change', e => setOptics({lens: e.target.value}));
    get('slot-mm').addEventListener('change', e => {
      const field = e.target;
      if (!field.validity.valid) {
        field.setAttribute('aria-invalid', 'true');
        get('slot-optics-error').textContent = 'Ganze Brennweite von ' + field.min + ' bis ' + field.max + ' mm eingeben.';
      } else setOptics({mm: field.valueAsNumber});
    });
    get('slot-display-open').addEventListener('change', e => {
      input.displayOpen = e.target.value === '' ? '' : Number(e.target.value);
      update(false);
      rememberMounted();
      update();
    });
    get('slot-mounted').addEventListener('click', () => { rememberMounted(); update(); get('slot-status').focus(); });
    get('slot-bag').addEventListener('click', openBag);
    get('slot-base-link').addEventListener('click', () => {
      chooseVariant('base');
      get('slot-fields').querySelector('[value="base"]').focus();
    });
    get('slot-format').addEventListener('change', e => { input.format = e.target.value; update(); });
    get('slot-keep-depth').addEventListener('change', e => {
      recallAgain = true;
      input.keepDepth = e.target.checked;
      update();
    });
    get('slot-confirm').addEventListener('click', () => {
      if (archived || plan.selection.variant !== 'base' || plan.canConfirm === false) return;
      rememberMounted();
      store.set(setupKey(slot), JSON.stringify(plan.baseline));
      get('slot-setup').open = false;
      update();
      get('slot-status').focus();
    });
    get('slot-forget').addEventListener('click', () => {
      if (archived) return;
      store.set(setupKey(slot), 'null');
      input.variant = 'base';
      update();
      get('slot-confirm').focus();
    });
    function changeCard() {
      store.set(cardKey, '{}');
      get('slot-card-message').textContent = 'Karte gewechselt. Prüfe den gewünschten Kartenplatz beim nächsten Abruf.';
      if (slot) {
        update();
        get('slot-status').focus();
      }
    }
    get('slot-card-switch').addEventListener('click', changeCard);
    get('slot-card-switch-current').addEventListener('click', changeCard);
    get('slot-card-confirm').addEventListener('click', () => {
      if (!archived || slot.medium !== 'card' || !plan.previous || get('slot-card-confirm').hidden) return;
      const signatures = saved(cardKey) || {};
      store.set(cardKey, JSON.stringify({...signatures, [slot.id]: JSON.stringify(plan.previous.baseline)}));
      rememberMounted();
      get('slot-setup').open = false;
      update();
      get('slot-status').focus();
    });
    get('slot-expert').addEventListener('click', () => inspect(slot.id, plan, archived));
    get('slot-share').addEventListener('click', () => share(slot.id, plan, archived));
    window.addEventListener('storage', e => {
      if (!e.key || e.key.startsWith('slot.baseline.')) buildArchive();
      if (slot && (!e.key || [mountedKey, cardKey, oldKey(slot.id), setupKey(slot)].includes(e.key))) update(false);
    });
    get('slot-groups').replaceChildren(...SlotGuide.slots.map(item => choiceButton(item, false)));
    buildArchive();

    return {
      open, openArchive, resolve, picker,
      current() { return slot && {id: slot.id, plan, archived}; },
      refreshBag(removed) {
        if (slot && plan.selection.lens === removed) {
          input.lens = getBag()[0];
          delete input.mm;
          delete input.displayOpen;
        }
        update();
      }
    };
  }
  return {mount};
})();
