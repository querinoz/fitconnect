import { applyI18n, normalizeLang, t } from "./lib/i18n";
import { loadSettings, saveSettings, type ControlKey } from "./lib/settings";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

async function main() {
  const settings = await loadSettings();
  const render = () => {
    document.documentElement.lang = settings.lang;
    applyI18n(document, settings.lang);
  };
  render();

  $<HTMLSelectElement>("lang").value = settings.lang;
  $<HTMLSelectElement>("persona").value = settings.persona;
  $<HTMLSelectElement>("environment").value = settings.environment;
  // The local server choice only exists in the dev build.
  $("env-field").classList.toggle("hidden", !__DEV_BUILD__);
  document.querySelectorAll<HTMLInputElement>("input[data-control]").forEach((box) => {
    box.checked = settings.controls[box.dataset.control as ControlKey];
  });

  $<HTMLSelectElement>("lang").onchange = (e) => {
    settings.lang = normalizeLang((e.target as HTMLSelectElement).value);
    render();
  };

  $("save").onclick = async () => {
    settings.persona = $<HTMLSelectElement>("persona").value === "maya" ? "maya" : "leo";
    settings.environment = __DEV_BUILD__ && $<HTMLSelectElement>("environment").value === "development" ? "development" : "production";
    document.querySelectorAll<HTMLInputElement>("input[data-control]").forEach((box) => {
      settings.controls[box.dataset.control as ControlKey] = box.checked;
    });
    await saveSettings(settings);
    $("status").textContent = t(settings.lang, "saved");
    chrome.runtime.sendMessage({ type: "refresh-badge" }).catch(() => undefined);
  };
}

void main();
