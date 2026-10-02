import type { Lang } from "@/lib/i18n/types";
import type { LandingScreenId } from "./copy-types";

/**
 * Product-preview screens below the fold are decorative (`aria-hidden`, labelled by their frame)
 * and heavy (hundreds of nodes each). They are served as static HTML fragments, prerendered per
 * language (app/zenith/screen/[lang]/[file]/route.ts), and injected shortly before they scroll
 * into view (screen-loader.ts) — so they are neither in the first HTML, nor in the RSC payload,
 * nor hydrated. The hero's phone stays inline: it is part of the first screen.
 */
export const SCREEN_IDS: LandingScreenId[] = ["feed", "map", "train", "ascend", "nutrition"];

export type ScreenFragmentId = LandingScreenId | `desktop-${LandingScreenId}` | "watch";

export const SCREEN_FRAGMENTS: ScreenFragmentId[] = [...SCREEN_IDS, ...SCREEN_IDS.map((id) => `desktop-${id}` as const), "watch"];

export const screenSrc = (lang: Lang, id: ScreenFragmentId) => `/zenith/screen/${lang}/${id}.html`;

export function isScreenFragment(value: string): value is ScreenFragmentId {
  return (SCREEN_FRAGMENTS as string[]).includes(value);
}

const cache = new Map<string, Promise<string>>();

/** Fetches a screen fragment once per page (same-origin, static, cacheable). */
export function fetchScreen(src: string): Promise<string> {
  let pending = cache.get(src);
  if (!pending) {
    pending = fetch(src, { credentials: "same-origin" }).then((res) => {
      if (!res.ok) throw new Error(`screen ${src}: ${res.status}`);
      return res.text();
    });
    pending.catch(() => cache.delete(src));
    cache.set(src, pending);
  }
  return pending;
}
