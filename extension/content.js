(() => {
  'use strict';
  const { parse, format } = globalThis.CalendarDuration;
  const badgeClass = 'calendar-duration-badge';
  const toggleId = 'calendar-duration-toggle';
  const preferenceKey = 'durationEnabled';
  let filters = globalThis.CalendarFilters.cleanSettings();
  let knownCalendars = [];
  let displayFormat = 'hours-minutes';
  let language = 'ko';
  const t = key => globalThis.CalendarI18n.t(key, language);
  let discoverySignature = '';
  let discoveryPending = false;
  let enabled = true;
  function discover() {
    const found = globalThis.CalendarFilters.discoverCalendars(document);
    const signature = JSON.stringify(found);
    if (!found.length || signature === discoverySignature || discoveryPending) return;
    discoveryPending = true;
    chrome.storage.local.get({ knownCalendars: [] }).then(async data => {
      const map = new Map((data.knownCalendars || []).map(item => [item.id, item]));
      for (const item of found) map.set(item.id, item);
      const merged = [...map.values()];
      knownCalendars = merged;
      if (JSON.stringify(merged) !== JSON.stringify(data.knownCalendars)) await chrome.storage.local.set({ knownCalendars: merged });
      discoverySignature = signature;
    }).catch(error => console.warn('캘린더 목록 저장 실패', error)).finally(() => { discoveryPending = false; });
  }
  let saving = false;
  let storageError = false;

  function isVisible(element) {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== 'none' && style.visibility === 'visible' &&
      Number(style.opacity) !== 0 && rect.width > 0 && rect.height > 0;
  }
  function ensureToggle() {
    // Calendar keeps hidden copies of its header. Never use the first match
    // without checking layout: that copy may be inside display:none ancestors.
    const candidates = [...document.querySelectorAll('button[aria-label="검색"], button[aria-label="Search"], button[jsname="KzBUhd"]')];
    // The main toolbar's search button has a specific controller/name in the
    // supplied markup. Search-form magnifiers and unrelated q inputs must not
    // determine the toolbar state or become our insertion point.
    const toolbarButtons = candidates.filter(button => button.closest('.d6McF') || button.getAttribute('jsname') === 'KzBUhd');
    const search = toolbarButtons.find(isVisible);
    if (!search) {
      const toggle = document.getElementById(toggleId);
      const settings = document.getElementById('calendar-duration-settings');
      if (toggle) toggle.hidden = true;
      if (settings) settings.hidden = true;
      return;
    }
    // Insert outside Google's search controller so our click cannot trigger search.
    const anchor = search.closest('.d6McF') || search.closest('[data-is-tooltip-wrapper]') || search;
    let toggle = document.getElementById(toggleId);
    if (!toggle) {
      toggle = document.createElement('button');
      toggle.id = toggleId;
      toggle.type = 'button';
      toggle.setAttribute('role', 'switch');
      toggle.setAttribute('aria-label', t('toggleLabel'));
      const text = document.createElement('span');
      text.textContent = t('duration');
      const track = document.createElement('span');
      track.className = 'calendar-duration-track';
      track.setAttribute('aria-hidden', 'true');
      toggle.append(text, track);
      toggle.addEventListener('click', async event => {
        event.stopPropagation();
        if (saving) return;
        const previous = enabled;
        enabled = !enabled;
        saving = true;
        storageError = false;
        render();
        try {
          await chrome.storage.local.set({ [preferenceKey]: enabled });
        } catch (error) {
          enabled = previous;
          storageError = true;
          console.warn('Durator: 설정을 저장하지 못했습니다.', error);
        } finally {
          saving = false;
          render();
        }
      });
    }
    toggle.setAttribute('aria-checked', String(enabled));
    toggle.disabled = saving;
    toggle.children[0].textContent = t('duration');
    toggle.setAttribute('aria-label', t('toggleLabel'));
    toggle.title = storageError ? t('saveError') : t(enabled ? 'on' : 'off');
    let settings = document.getElementById('calendar-duration-settings');
    if (!settings) {
      settings = document.createElement('button');
      settings.id = 'calendar-duration-settings';
      settings.type = 'button';
      settings.textContent = t('settings');
      settings.title = t('title');
      settings.setAttribute('aria-label', t('openSettings'));
      settings.addEventListener('click', async event => {
        event.stopPropagation();
        try {
          const response = await chrome.runtime.sendMessage({ type: 'calendar-duration-open-settings' });
          if (!response?.ok) throw new Error('settings unavailable');
          settings.title = t('title');
        } catch {
          settings.title = t('openError');
        }
      });
    }
    settings.textContent = t('settings');
    settings.title = t('title');
    settings.setAttribute('aria-label', t('openSettings'));
    toggle.hidden = false;
    settings.hidden = false;
    if (settings.nextElementSibling !== anchor) anchor.before(settings);
    if (toggle.nextElementSibling !== settings) settings.before(toggle);
  }

  function durationFor(event) {
    // Calendar's accessible event summary can contain the full time range even
    // when the month-view chip shows only its starting time.
    const sources = [event, ...event.querySelectorAll('[aria-label]')];
    for (const source of sources) {
      const label = source.getAttribute('aria-label');
      const value = label ? parse(label) : null;
      if (value !== null) return value;
    }
    // Hidden accessible summaries are used by some Calendar layouts.
    for (const source of event.querySelectorAll('.XuJrye')) {
      const value = parse(source.textContent);
      if (value !== null) return value;
    }
    return null;
  }
  function render() {
    observer.disconnect();
    try {
      ensureToggle();
      discover();
      if (!enabled) {
        document.querySelectorAll('.' + badgeClass).forEach(badge => badge.remove());
        return;
      }
      globalThis.CalendarDuration.renderDetails(row => globalThis.CalendarFilters.excluded(globalThis.CalendarFilters.popupMetadata(row, knownCalendars), filters), displayFormat, language);
      for (const event of document.querySelectorAll('[data-eventid]')) {
        // Popup badges belong to the title renderer, never to month-view chips.
        if (event.closest('.pdqVLc, [role="dialog"], #xDetDlg') || event.querySelector('[id="xDetDlgWhen"]')) continue;
        if (event.parentElement?.closest('[data-eventid]')) continue;
        const metadata = globalThis.CalendarFilters.eventMetadata(event);
        const minutes = globalThis.CalendarFilters.excluded(metadata, filters) ? null : durationFor(event);
        const existing = event.querySelector('.' + badgeClass);
        if (minutes === null) { existing?.remove(); continue; }
        // Month-view event titles commonly use I0UMhf; preserve Google's DOM.
        const target = event.querySelector('.I0UMhf') || event.querySelector('[role="button"]') || event;
        const label = format(minutes, displayFormat, language);
        const badge = existing || document.createElement('span');
        badge.className = badgeClass;
        if (badge.textContent !== ' ' + label) badge.textContent = ' ' + label;
        badge.title = t('duration') + ' ' + label;
        if (badge.parentNode !== target) target.append(badge);
      }
    } finally {
      observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'data-eventid', 'class', 'style', 'hidden'] });
    }
  }
  let timer;
  function scheduleRender() {
    // Bound the delay even when Calendar keeps mutating its toolbar.
    if (timer) return;
    timer = setTimeout(() => { timer = undefined; render(); }, 120);
  }
  const observer = new MutationObserver(scheduleRender);
  window.addEventListener('resize', scheduleRender);
  window.addEventListener('focusin', scheduleRender);
  window.addEventListener('focusout', scheduleRender);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes.knownCalendars) knownCalendars = changes.knownCalendars.newValue || [];
    if (changes.uiLanguage) language = globalThis.CalendarI18n.normalizeLanguage(changes.uiLanguage.newValue);
    if (changes.durationFormat) displayFormat = ['minutes', 'decimal-hours'].includes(changes.durationFormat.newValue) ? changes.durationFormat.newValue : 'hours-minutes';
    if (changes.durationFilters) filters = globalThis.CalendarFilters.cleanSettings(changes.durationFilters.newValue);
    if (changes[preferenceKey]) enabled = changes[preferenceKey].newValue !== false;
    if (!changes.durationFilters && !changes.durationFormat && !changes.uiLanguage && !changes[preferenceKey]) return;
    render();
  });
  chrome.storage.local.get({ [preferenceKey]: true, durationFilters: {}, knownCalendars: [], durationFormat: 'hours-minutes', uiLanguage: 'ko' }).then(settings => {
    enabled = settings[preferenceKey] !== false;
    filters = globalThis.CalendarFilters.cleanSettings(settings.durationFilters);
    knownCalendars = settings.knownCalendars || [];
    language = globalThis.CalendarI18n.normalizeLanguage(settings.uiLanguage);
    displayFormat = ['minutes', 'decimal-hours'].includes(settings.durationFormat) ? settings.durationFormat : 'hours-minutes';
    render();
  }).catch(error => {
    console.warn('Durator: 저장된 설정을 읽지 못했습니다.', error);
    render();
  });
})();
