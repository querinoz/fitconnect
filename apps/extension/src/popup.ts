import { createApi, type ApiResult } from "./lib/api";
import { originFor, sessionActionUrl, webUrl } from "./lib/config";
import { applyI18n, t } from "./lib/i18n";
import { loadSettings, type ControlKey } from "./lib/settings";
import { unreadLabel, workoutView } from "./lib/view";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

async function main() {
  const settings = await loadSettings();
  const lang = settings.lang;
  document.documentElement.lang = lang;
  applyI18n(document, lang);
  const origin = originFor(settings.environment, __DEV_BUILD__);
  const api = createApi(origin);
  const open = (url: string) => chrome.tabs.create({ url });

  document.querySelectorAll<HTMLElement>("[data-control]").forEach((el) => {
    const key = el.dataset.control as ControlKey;
    el.classList.toggle("hidden", !settings.controls[key]);
  });

  $("open-app").title = t(lang, "openApp");
  $("open-options").title = t(lang, "options");
  $("open-app").onclick = () => open(webUrl(origin, "/dashboard"));
  $("open-options").onclick = () => chrome.runtime.openOptionsPage();
  $("sign-in").onclick = () => open(webUrl(origin, "/signin"));
  $("session-start").onclick = () => open(sessionActionUrl(origin, "start"));
  $("session-pause").onclick = () => open(sessionActionUrl(origin, "pause"));
  const openNotifications = () => open(webUrl(origin, "/notifications"));
  $("card-notifications").onclick = openNotifications;
  $("card-notifications").onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") openNotifications();
  };
  $("retry").onclick = () => location.reload();
  $("retry-offline").onclick = () => location.reload();

  const showFailure = (r: ApiResult<unknown>) => {
    if (r.ok) return;
    if (r.reason === "signed_out") {
      $("signed-out").classList.remove("hidden");
      ["card-workout", "card-notifications", "card-persona"].forEach((id) => $(id).classList.add("hidden"));
    } else {
      $("offline").classList.remove("hidden");
    }
  };

  const [today, unread] = await Promise.all([api.today(), api.unread()]);

  if (today.ok) {
    const v = workoutView(lang, today.data);
    $("workout-title").textContent = v.title;
    $("workout-duration").textContent = v.duration;
    $("workout-load").textContent = v.load;
    $("ring-number").textContent = v.ring;
    requestAnimationFrame(() => $("ring-value").setAttribute("stroke-dashoffset", String(v.ringOffset)));
  } else {
    $("workout-title").textContent = t(lang, "noData");
    $("workout-duration").textContent = t(lang, "noData");
    $("workout-load").textContent = `${t(lang, "load")}: ${t(lang, "noData")}`;
    $("ring-number").textContent = "—";
    showFailure(today);
  }

  if (unread.ok) {
    $("unread-count").textContent = String(unread.data);
    $("unread-label").textContent = unreadLabel(lang, unread.data);
  } else {
    $("unread-count").textContent = "—";
    $("unread-label").textContent = t(lang, "noData");
    if (today.ok) showFailure(unread);
  }

  $<HTMLFormElement>("persona-form").onsubmit = async (e) => {
    e.preventDefault();
    const input = $<HTMLTextAreaElement>("persona-input");
    const text = input.value.trim();
    if (!text) return;
    const reply = $("persona-reply");
    reply.classList.remove("hidden");
    reply.textContent = t(lang, "thinking");
    const r = await api.persona(text, settings.persona);
    if (r.ok) {
      reply.textContent = r.data.message;
      input.value = "";
    } else if (r.reason === "signed_out") {
      reply.textContent = t(lang, "signedOutTitle");
    } else {
      reply.textContent = r.reason === "offline" ? t(lang, "offline") : t(lang, "error");
    }
  };
}

void main();
