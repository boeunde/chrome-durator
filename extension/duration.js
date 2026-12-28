/* Korean dated ranges and explicit same-day Korean/English clock ranges. */
(function (root) {
  'use strict';
  const clock = '(?:(오전|오후)\\s*)?(\\d{1,2})(?::(\\d{2})|시(?:\\s*(\\d{1,2})분)?)?\\s*(am|pm)?';
  const range = new RegExp('^\\s*' + clock + '\\s*(?:~|～|–|—|-|to|부터)\\s*' + clock + '(?:까지)?(?=\\s|,|$)', 'i');
  const date = '(\\d{4})년\\s*(\\d{1,2})월\\s*(\\d{1,2})일(?:\\s*\\([^)]*\\))?\\s*[,·•ㆍ⋅]?\\s*';
  const datedRange = new RegExp('^\\s*' + date + clock + '\\s*(?:~|～|–|—|-|to|부터)\\s*' + date + clock + '(?:까지)?(?=\\s|,|$)', 'i');
  function parseDated(text) {
    const match = String(text).match(datedRange);
    if (!match) return null;
    function stamp(parts) {
      const [year, month, day] = parts.slice(0, 3).map(Number);
      const minutes = readTime(parts.slice(3, 8));
      if (minutes === null || month < 1 || month > 12 || day < 1 || day > 31) return null;
      // Use UTC as a calendar arithmetic axis; do not inherit the computer's DST.
      const value = Date.UTC(year, month - 1, day);
      const check = new Date(value);
      if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
      return value / 60000 + minutes;
    }
    const start = stamp(match.slice(1, 9));
    const end = stamp(match.slice(9, 17));
    if (start === null || end === null || end <= start) return null;
    return { minutes: end - start, end: match[0].trimEnd().length };
  }
  function readTime(groups) {
    const [ko, rawHour, colonMinute, koreanMinute, en] = groups;
    let hour = Number(rawHour);
    const minute = Number(colonMinute || koreanMinute || 0);
    const period = ko === '오전' ? 'am' : ko === '오후' ? 'pm' : en?.toLowerCase();
    if (minute > 59 || hour > 23 || (period && (hour < 1 || hour > 12))) return null;
    if (period) hour = hour % 12 + (period === 'pm' ? 12 : 0);
    return hour * 60 + minute;
  }
  function parse(text) {
    const normalized = String(text).replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/\u00a0|\u202f/g, ' ');
    if (/종일|all[ -]day/i.test(normalized)) return null;
    const dated = parseDated(normalized);
    if (dated) return dated.minutes;
    const m = normalized.match(range);
    if (!m) return null;
    const left = m.slice(1, 6), right = m.slice(6, 11);
    // Calendar omits the repeated period: 오후 12:00~ 4:00 means 12pm–4pm.
    // Share the explicit marker, but reject backwards/zero ranges below instead
    // of inventing a noon/midnight crossing without a date or explicit marker.
    const hasPeriod = g => Boolean(g[0] || g[4]);
    if (hasPeriod(left) !== hasPeriod(right)) {
      const source = hasPeriod(left) ? left : right;
      const target = hasPeriod(left) ? right : left;
      target[0] = source[0];
      target[4] = source[4];
    }
    const start = readTime(left), end = readTime(right);
    if (start === null || end === null || end <= start) return null;
    return end - start;
  }
  function format(minutes, mode = 'hours-minutes', language = 'ko') {
    if (mode === 'decimal-hours') {
      const hours = Number((minutes / 60).toFixed(2));
      return language === 'en' ? `(${hours} hr)` : `(${hours}시간)`;
    }
    if (language === 'en') {
      if (mode === 'minutes') return `(${minutes} min)`;
      const hours = Math.floor(minutes / 60), rest = minutes % 60;
      return '(' + [hours ? `${hours} hr` : '', rest ? `${rest} min` : ''].filter(Boolean).join(' ') + ')';
    }
    if (mode === 'minutes') return `(${minutes}분)`;
    const hours = Math.floor(minutes / 60), rest = minutes % 60;
    return '(' + [hours ? `${hours}시간` : '', rest ? `${rest}분` : ''].filter(Boolean).join(' ') + ')';
  }
  root.CalendarDuration = { parse, format, parseDated };
  if (typeof module !== 'undefined') module.exports = root.CalendarDuration;
})(globalThis);
