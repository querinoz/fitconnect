import { badgeText, createApi } from "./lib/api";
import { originFor } from "./lib/config";
import { loadSettings } from "./lib/settings";

const ALARM = "fc-unread";

async function refreshBadge() {
  const settings = await loadSettings();
  if (!settings.controls.notifications) {
    await chrome.action.setBadgeText({ text: "" });
    return;
  }
  const r = await createApi(originFor(settings.environment, __DEV_BUILD__)).unread();
  await chrome.action.setBadgeBackgroundColor({ color: "#6C63FF" });
  await chrome.action.setBadgeText({ text: r.ok ? badgeText(r.data) : "" });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create(ALARM, { periodInMinutes: 5 });
  void refreshBadge();
});
chrome.runtime.onStartup.addListener(() => void refreshBadge());
chrome.alarms.onAlarm.addListener((a) => {
  if (a.name === ALARM) void refreshBadge();
});
chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === "refresh-badge") void refreshBadge();
});
