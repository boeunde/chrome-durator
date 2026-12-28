(() => {
  'use strict';
  const normalizeText = value => String(value || '').normalize('NFC').trim().toLocaleLowerCase();
  function cleanSettings(value = {}) {
    value = value || {};
    const unique = list => [...new Set((Array.isArray(list) ? list : []).filter(x => typeof x === 'string').map(x => x.trim()).filter(Boolean))];
    return { calendarIds: unique(value.calendarIds), keywords: unique(value.keywords) };
  }
  function decode(value) {
    try {
      const raw = String(value).replace(/-/g, '+').replace(/_/g, '/');
      return atob(raw.padEnd(Math.ceil(raw.length / 4) * 4, '='));
    } catch { return ''; }
  }
  const isId = value => /^[^\s]+@[^\s]+$/.test(value);
  function calendarId(value) {
    if (isId(value || '')) return value;
    const decoded = decode(value);
    return isId(decoded) ? decoded : '';
  }
  function eventCalendarId(value) {
    const decoded = decode(value).trim();
    // Google combines the occurrence ID and owning calendar ID in data-eventid.
    const parts = decoded.split(/\s+/);
    const id = parts.length > 1 && isId(parts.at(-1)) ? parts.at(-1) : '';
    // The supplied Calendar markup abbreviates group calendar domains to @g.
    return id.endsWith('@g') ? id.slice(0, -2) + '@group.calendar.google.com' : id;
  }
  function excluded(metadata, settings) {
    const clean = cleanSettings(settings);
    if (metadata.calendarId && clean.calendarIds.includes(metadata.calendarId)) return true;
    const title = normalizeText(metadata.title);
    return clean.keywords.some(word => title.includes(normalizeText(word)));
  }
  function textWithoutBadges(node) {
    if (!node) return '';
    const clone = node.cloneNode(true);
    clone.querySelectorAll('.calendar-duration-badge').forEach(badge => badge.remove());
    return clone.textContent.trim();
  }
  function eventMetadata(event) {
    const id = event.getAttribute('data-calendarid') || event.getAttribute('data-calendar-id');
    const title = event.querySelector('.I0UMhf');
    return {
      calendarId: calendarId(id) || eventCalendarId(event.getAttribute('data-eventid')),
      title: textWithoutBadges(title)
    };
  }
  function popupMetadata(row, known = []) {
    const popup = row.closest('.pdqVLc') || row.closest('[role="dialog"]') || row.closest('#xDetDlg');
    if (!popup) return { calendarId: '', title: '' };
    const event = popup.querySelector('[data-eventid]');
    let id = event ? eventMetadata(event).calendarId : '';
    const name = popup.querySelector('#xDetDlgCal .y2DuO')?.textContent.trim() || '';
    if (!id && name) {
      const matches = known.filter(item => item.name === name);
      if (matches.length === 1) id = matches[0].id;
    }
    return { calendarId: id, title: textWithoutBadges(popup.querySelector('#xDetDlgWhen [role="heading"], [role="heading"]')) };
  }
  function discoverCalendars(doc) {
    const found = new Map();
    for (const node of doc.querySelectorAll('[data-id]')) {
      const id = calendarId(node.getAttribute('data-id'));
      if (!id) continue;
      // Existing copy-to-calendar menus expose exact names and IDs. Sidebar
      // checkbox rows are another source when Calendar renders them.
      const checkbox = node.matches('[role="checkbox"]') ? node : node.querySelector('[role="checkbox"]');
      const menu = node.getAttribute('jsname') === 'jCCvxc';
      if (!checkbox && !menu) continue;
      const name = node.getAttribute('title') || checkbox?.getAttribute('aria-label') || checkbox?.textContent.trim();
      if (name) found.set(id, { id, name });
    }
    for (const popup of doc.querySelectorAll('.pdqVLc')) {
      const event = popup.querySelector('[data-eventid]');
      const id = event ? eventMetadata(event).calendarId : '';
      const name = popup.querySelector('#xDetDlgCal .y2DuO')?.textContent.trim();
      if (id && name) found.set(id, { id, name });
    }
    return [...found.values()];
  }
  globalThis.CalendarFilters = { cleanSettings, decode, calendarId, eventCalendarId, excluded, eventMetadata, popupMetadata, discoverCalendars };
})();
