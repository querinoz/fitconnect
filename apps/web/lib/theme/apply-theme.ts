import { THEMES, VOLTLINE_LOCKED_TOKENS, isThemeId, type ThemeId } from "./themes";

export function applyTheme(id: ThemeId): void {
  if (typeof document === "undefined") return;
  if (!isThemeId(id)) return;
  const root = document.documentElement;
  for (const [k, v] of Object.entries(THEMES[id].tokens)) {
    const locked = k in VOLTLINE_LOCKED_TOKENS ? VOLTLINE_LOCKED_TOKENS[k as keyof typeof VOLTLINE_LOCKED_TOKENS] : v;
    root.style.setProperty(k, locked);
  }
  root.dataset.theme = id;
}
