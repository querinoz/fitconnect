import type { Environment } from "./config";
import { type Lang, normalizeLang } from "./i18n";

export type ControlKey = "workout" | "session" | "notifications" | "persona";

export interface Settings {
  lang: Lang;
  controls: Record<ControlKey, boolean>;
  persona: "leo" | "maya";
  environment: Environment;
}

export const DEFAULT_SETTINGS: Settings = {
  lang: "pt-PT",
  controls: { workout: true, session: true, notifications: true, persona: true },
  persona: "leo",
  environment: "production"
};

/** Merges stored values onto defaults, dropping anything unknown or malformed. */
export function sanitizeSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const controlsRaw = (r.controls && typeof r.controls === "object" ? r.controls : {}) as Record<string, unknown>;
  const controls = { ...DEFAULT_SETTINGS.controls };
  for (const key of Object.keys(controls) as ControlKey[]) {
    if (typeof controlsRaw[key] === "boolean") controls[key] = controlsRaw[key] as boolean;
  }
  return {
    lang: normalizeLang(typeof r.lang === "string" ? r.lang : undefined),
    controls,
    persona: r.persona === "maya" ? "maya" : "leo",
    environment: r.environment === "development" ? "development" : "production"
  };
}

const KEY = "fc-settings";

export async function loadSettings(): Promise<Settings> {
  const stored = await chrome.storage.sync.get(KEY);
  return sanitizeSettings(stored[KEY]);
}

export async function saveSettings(s: Settings): Promise<void> {
  await chrome.storage.sync.set({ [KEY]: sanitizeSettings(s) });
}
