import { LandingPage } from "@/components/landing/zenith/landing-page";
import { DEFAULT_LANG } from "@/lib/i18n/types";

/**
 * Landing — FitConnect™ Zenith cinematic experience (design/landing/DIRECTION.md).
 * In production `/` is served by the per-language prerender at app/landing/[lang] (middleware.ts
 * rewrite). This static default-language render is the fallback if the middleware is bypassed.
 */
export default function Home() {
  return <LandingPage lang={DEFAULT_LANG} />;
}
