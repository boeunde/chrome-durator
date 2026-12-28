# Durator

**Duration labels for Google Calendar in Chromium-based browsers.**

![Durator icon](extension/icons/icon128.png)

Durator adds a duration label to Google Calendar events and event-detail titles. It changes the display in your browser, without editing calendar events.

## Features

- Hours and minutes: `1 hr 30 min` / `1시간 30분`
- Total minutes: `90 min` / `90분`
- Decimal hours: `1.5 hr` / `1.5시간` (rounded to two decimal places)
- Multi-day durations when the displayed start/end dates are supported
- Exclude selected calendars or events whose titles contain specified phrases
- Korean (default) and English (International)
- A duration toggle and settings shortcut next to Calendar's toolbar search button; both hide when that toolbar is hidden for search

## Install

1. Download this repository and keep the extracted folder on your computer.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Choose **Load unpacked** and select the **extension** folder, which contains `manifest.json`.
4. Reload Google Calendar.

After updating files, reload the extension on `chrome://extensions`, then reload Calendar. Reuse the same installed folder to retain local preferences.

## Settings

Click **설정 / Settings** beside the duration toggle, or click Durator in the browser's extensions menu. Choose the language at the top, set your preferred format and exclusions, then save.

Calendar choices are discovered from Calendar's rendered page and event menus. If a calendar is missing, open an event and reopen settings, or add its ID manually. Calendar IDs can be found in Google Calendar settings under **Integrate calendar**.

## Privacy and permissions

The extension runs only on `calendar.google.com`. It reads the rendered page to calculate durations. Preferences and discovered calendar names/IDs are stored locally in the browser profile using the `storage` permission. The extension has no analytics, external data uploads, Calendar API access, or separate sign-in.

## Limitations

Durator depends on Google Calendar's page structure and supported text formats. It supports Korean date ranges with full start/end years, same-day Korean/English clock ranges, and repeated AM/PM markers omitted in supported same-period ranges. It does not infer missing dates for ambiguous overnight events or label all-day events. Date calculations use displayed wall-clock times and do not reconstruct daylight-saving or time-zone offsets. An unrecognized calendar ID or event title may prevent an exclusion from being applied. Google page changes may require updates.

Designed for Chromium-based browsers; behavior may vary by browser and Calendar layout. Automated tests use fixtures and simulated DOMs, not a live signed-in Google Calendar session.

## Development

Node.js 20 or newer; no npm dependencies are required.

```sh
npm test
```

Load `extension/` directly to test changes in a browser. See `tests/` for duration, localization, settings, filtering, popup, toolbar, and icon checks.

---

## 한국어 안내

Durator는 Google Calendar 일정과 상세 팝업 제목 뒤에 소요 시간을 표시합니다. 시간·분, 분만, 소수 시간 중에서 선택할 수 있고, 특정 캘린더나 제목 문구를 표시 대상에서 제외할 수 있습니다.

설치: `chrome://extensions` → 개발자 모드 → 압축해제된 확장 프로그램 로드 → 이 저장소의 `extension` 폴더 선택 → 캘린더 새로고침.

설정은 캘린더 토글 옆의 ‘설정’ 버튼에서 열 수 있습니다. 기존 설정은 현재 크롬 프로필에 로컬로 보관되며, 일정 자체는 수정하지 않습니다. Google Calendar의 화면 구조와 지원하는 날짜·시간 형식에 의존하므로, 일부 일정이나 다른 브라우저에서는 추가 보정이 필요할 수 있습니다.

Durator is an independent project and is not affiliated with or endorsed by Google.

## Development credits

Built with assistance from OpenAI Codex (GPT-6.1 Sol).
