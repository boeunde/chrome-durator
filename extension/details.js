(() => {
  'use strict';
  const { parse, format, parseDated } = globalThis.CalendarDuration;
  // Accept a time-only row or a Korean date + middle-dot separator.
  // Requiring the whole row avoids matching time ranges in event descriptions.
  function detailRange(text) {
    const dated = parseDated(text);
    if (dated && !String(text).slice(dated.end).trim()) return dated;
    const match = String(text).match(/^(?:\s*(?:\d{4}년\s*)?\d{1,2}월\s*\d{1,2}일\s*\([^)]*\)\s*[·•ㆍ⋅]\s*|\s*)((?:오전|오후)?\s*\d{1,2}(?::\d{2}|시(?:\s*\d{1,2}분)?)?\s*(?:am|pm)?\s*(?:~|～|–|—|-|to|부터)\s*(?:오전|오후)?\s*\d{1,2}(?::\d{2}|시(?:\s*\d{1,2}분)?)?\s*(?:am|pm)?(?:까지)?)\s*$/i);
    if (!match) return null;
    const minutes = parse(match[1]);
    if (minutes === null) return null;
    return { minutes, end: match.index + match[0].trimEnd().length };
  }
  function renderDetails(shouldExclude = () => false, displayFormat = 'hours-minutes', language = 'ko') {
    // Only read the event summary section. Previous broad dialog traversal could
    // select an unrelated dialog, or miss a popup without a dialog role.
    document.querySelectorAll('.calendar-duration-detail').forEach(badge => badge.remove());
    const handled = new Set();
    for (const summary of document.querySelectorAll('[id="xDetDlgWhen"]')) {
      const heading = summary.querySelector('[role="heading"], h1, h2, h3');
      if (!heading || handled.has(heading)) continue;
      handled.add(heading);
      for (const row of summary.querySelectorAll('.AzuXid.O2VjS')) {
        const result = detailRange(row.textContent);
        if (!result || shouldExclude(row)) continue;
        const badge = document.createElement('span');
        badge.className = 'calendar-duration-badge calendar-duration-detail';
        badge.textContent = ' ' + format(result.minutes, displayFormat, language);
        badge.title = globalThis.CalendarI18n.t('duration', language) + ' ' + format(result.minutes, displayFormat, language);
        heading.append(badge);
        break;
      }
    }
  }
  globalThis.CalendarDuration.detailRange = detailRange;
  globalThis.CalendarDuration.renderDetails = renderDetails;
})();
