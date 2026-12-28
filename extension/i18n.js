(() => {
  'use strict';
  const messages = {
    ko: {
      title:'Durator 설정', intro:'제외한 일정은 캘린더에 그대로 남고, 소요 시간만 숨겨집니다.',
      language:'언어', languageLabel:'사용할 언어를 선택하세요.', format:'소요 시간 표시 형식', formatLabel:'표시할 단위를 선택하세요.',
      decimalOption:'소수 시간 — 예: 1.5시간 (소수 둘째 자리까지 반올림)',
      hoursOption:'시간·분 — 예: 2시간 30분', minutesOption:'분만 — 예: 150분', formatHelp:'일정 목록과 상세 팝업에 같은 형식을 적용합니다.',
      calendars:'표시를 제외할 캘린더', calendarsHelp:'체크한 캘린더의 소요 시간을 숨깁니다.', empty:'아직 발견된 캘린더가 없습니다.',
      discoveryHelp:'목록이 부족하면 캘린더에서 일정 하나를 클릭하고, 이 설정을 다시 여세요. 그래도 없으면 아래에서 캘린더 ID로 추가할 수 있습니다.',
      addCalendar:'캘린더 직접 추가', name:'표시 이름', namePlaceholder:'예: 공휴일', calendarId:'캘린더 ID', idPlaceholder:'Google Calendar 설정 → 캘린더 통합 → 캘린더 ID',
      add:'목록에 추가', addHelp:'직접 추가한 뒤 체크하고 ‘저장’을 누르세요.', keywords:'제목에 포함되면 제외할 문구', keywordsLabel:'한 줄에 문구 하나씩 입력하세요.',
      keywordsPlaceholder:'점심\n이동\n[참고]', keywordsHelp:'하나라도 포함되면 제외합니다. 영문 대소문자는 구분하지 않습니다. 제목만 검사하며 설명·장소는 검사하지 않습니다.',
      save:'저장', dirty:'변경 사항을 저장해 주세요.', loadError:'설정을 읽지 못했습니다. 창을 다시 열어 주세요.', invalidId:'올바른 캘린더 ID를 입력해 주세요.',
      added:'목록에 추가했습니다. 저장을 눌러 적용하세요.', saving:'저장 중…', saved:'저장했습니다. 열려 있는 캘린더에 바로 적용됩니다.', saveError:'저장하지 못했습니다. 다시 시도해 주세요.',
      duration:'소요 시간', toggleLabel:'소요 시간 표시', on:'소요 시간 표시 켜짐', off:'소요 시간 표시 꺼짐', settings:'설정', openSettings:'소요 시간 표시 설정 열기',
      openError:'설정을 열지 못했습니다. 확장 프로그램을 새로고침해 주세요.'
    },
    en: {
      title:'Durator Settings', intro:'Excluded events stay in your calendar. Only their duration labels are hidden.',
      language:'Language', languageLabel:'Choose your language.', format:'Duration format', formatLabel:'Choose how durations are displayed.',
      decimalOption:'Decimal hours — e.g. 1.5 hr (rounded to 2 decimal places)',
      hoursOption:'Hours and minutes — e.g. 2 hr 30 min', minutesOption:'Minutes only — e.g. 150 min', formatHelp:'Applies to calendar events and event details.',
      calendars:'Calendars to exclude', calendarsHelp:'Hide duration labels for the selected calendars.', empty:'No calendars discovered yet.',
      discoveryHelp:'If a calendar is missing, open an event in Google Calendar, then reopen these settings. You can also add a calendar by its ID below.',
      addCalendar:'Add a calendar manually', name:'Display name', namePlaceholder:'e.g. Public holidays', calendarId:'Calendar ID', idPlaceholder:'Google Calendar settings → Integrate calendar → Calendar ID',
      add:'Add to list', addHelp:'Select the calendar and click Save to apply.', keywords:'Exclude events containing these phrases', keywordsLabel:'Enter one phrase per line.',
      keywordsPlaceholder:'Lunch\nTravel\n[Reference]', keywordsHelp:'An event is excluded if its title contains any phrase. Matching is case-insensitive. Descriptions and locations are not checked.',
      save:'Save', dirty:'Save to apply your changes.', loadError:'Could not load settings. Close and reopen this window.', invalidId:'Enter a valid calendar ID.',
      added:'Calendar added. Click Save to apply.', saving:'Saving…', saved:'Saved. Changes apply to your open calendars.', saveError:'Could not save. Please try again.',
      duration:'Duration', toggleLabel:'Show event durations', on:'Event durations on', off:'Event durations off', settings:'Settings', openSettings:'Open duration display settings',
      openError:'Could not open settings. Reload the extension and try again.'
    }
  };
  const normalizeLanguage = value => value === 'en' ? 'en' : 'ko';
  const t = (key, language = 'ko') => messages[normalizeLanguage(language)][key] || key;
  function apply(doc, language) {
    const lang = normalizeLanguage(language);
    doc.documentElement.lang = lang === 'en' ? 'en-001' : 'ko';
    doc.title = t('title', lang);
    for (const node of doc.querySelectorAll('[data-i18n]')) node.textContent = t(node.getAttribute('data-i18n'), lang);
    for (const node of doc.querySelectorAll('[data-i18n-placeholder]')) node.placeholder = t(node.getAttribute('data-i18n-placeholder'), lang);
  }
  globalThis.CalendarI18n = { t, apply, normalizeLanguage };
})();
