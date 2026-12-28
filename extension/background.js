chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.type !== 'calendar-duration-open-settings') return;
  chrome.runtime.openOptionsPage().then(() => respond({ ok: true })).catch(() => respond({ ok: false }));
  return true;
});
