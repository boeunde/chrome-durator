(() => {
  'use strict';
  const { cleanSettings } = globalThis.CalendarFilters;
  const form = document.getElementById('settings');
  const status = document.getElementById('status');
  const save = document.getElementById('save');
  let language = 'ko';
  const t = key => globalThis.CalendarI18n.t(key, language);
  let known = [];
  let selected = new Set();
  function renderList() {
    const list = document.getElementById('calendars');
    list.replaceChildren();
    document.getElementById('empty').hidden = known.length > 0;
    for (const item of known) {
      const label = document.createElement('label'); label.className = 'calendar-row';
      const input = document.createElement('input'); input.type = 'checkbox'; input.value = item.id; input.checked = selected.has(item.id);
      input.addEventListener('change', () => { input.checked ? selected.add(item.id) : selected.delete(item.id); status.textContent = t('dirty'); });
      const text = document.createElement('span'); text.textContent = item.name;
      const small = document.createElement('small'); small.textContent = item.id; text.append(small);
      label.append(input, text); list.append(label);
    }
  }
  document.getElementById('duration-format').addEventListener('change', () => { status.textContent = t('dirty'); });
  document.getElementById('language').addEventListener('change', event => {
    language = globalThis.CalendarI18n.normalizeLanguage(event.target.value);
    globalThis.CalendarI18n.apply(document, language);
    status.textContent = t('dirty');
  });
  save.disabled = true;
  chrome.storage.local.get({ durationFilters: {}, knownCalendars: [], durationFormat: 'hours-minutes', uiLanguage: 'ko' }).then(data => {
    language = globalThis.CalendarI18n.normalizeLanguage(data.uiLanguage);
    document.getElementById('language').value = language;
    globalThis.CalendarI18n.apply(document, language);
    const filters = cleanSettings(data.durationFilters);
    selected = new Set(filters.calendarIds);
    known = Array.isArray(data.knownCalendars) ? data.knownCalendars : [];
    for (const id of selected) if (!known.some(item => item.id === id)) known.push({id,name:id});
    document.getElementById('duration-format').value = ['minutes', 'decimal-hours'].includes(data.durationFormat) ? data.durationFormat : 'hours-minutes';
    document.getElementById('keywords').value = filters.keywords.join('\n');
    renderList(); save.disabled = false;
  }).catch(() => { status.textContent = t('loadError'); });
  document.getElementById('add-calendar').addEventListener('click', () => {
    const id = document.getElementById('calendar-id').value.trim();
    const name = document.getElementById('calendar-name').value.trim() || id;
    if (!/^[^\s]+@[^\s]+$/.test(id)) { status.textContent = t('invalidId'); return; }
    const previous = known.find(item => item.id === id);
    if (previous) previous.name = name; else known.push({id,name});
    selected.add(id); renderList(); status.textContent = t('added');
  });
  form.addEventListener('submit', async event => {
    event.preventDefault(); save.disabled = true; status.textContent = t('saving');
    try {
      const filters = cleanSettings({calendarIds:[...selected],keywords:document.getElementById('keywords').value.split(/\r?\n/)});
      const data = await chrome.storage.local.get({ knownCalendars: [] });
      const merged = new Map((data.knownCalendars || []).map(item => [item.id,item]));
      for (const item of known) merged.set(item.id,item);
      const durationFormat = ['minutes', 'decimal-hours'].includes(document.getElementById('duration-format').value) ? document.getElementById('duration-format').value : 'hours-minutes';
      await chrome.storage.local.set({ uiLanguage: language, durationFormat, durationFilters: filters, knownCalendars: [...merged.values()] });
      status.textContent = t('saved');
    } catch { status.textContent = t('saveError'); }
    finally { save.disabled = false; }
  });
})();
