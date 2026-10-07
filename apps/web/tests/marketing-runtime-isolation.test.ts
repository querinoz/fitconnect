import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function source(rel: string) {
  return readFileSync(join(root, rel), "utf8");
}

describe("marketing landing runtime isolation", () => {
  it("does not statically import Firebase, Convex, or PostHog from providers", () => {
    const text = source("components/providers.tsx");
    expect(text).not.toMatch(/from ["']firebase/);
    expect(text).not.toMatch(/from ["']convex/);
    expect(text).not.toMatch(/from ["']posthog-js/);
    expect(text).toMatch(/dynamic\(/);
    expect(text).toMatch(/isLandingPath\(pathname\)/);
  });

  it("does not statically import the Firebase Auth SDK from AuthStoreProvider", () => {
    const text = source("components/auth-store-provider.tsx");
    expect(text).not.toMatch(/from ["']firebase/);
    expect(text).not.toMatch(/use-supabase-auth-sync/);
    expect(text).toMatch(/auth-backend/);
    expect(text).toMatch(/dynamic\(/);
  });

  it("keeps authBackend free of the Firebase SDK", () => {
    const text = source("lib/auth/auth-backend.ts");
    expect(text).not.toMatch(/from ["']firebase/);
    expect(text).toMatch(/isFirebaseWebConfigured/);
  });

  it("keeps the landing light: no GSAP, no pricing, lazy locales, no prefetch storms", () => {
    const page = source("app/page.tsx");
    expect(page).toMatch(/components\/landing\/zenith\/landing-page/);
    expect(source("app/landing/[lang]/page.tsx")).toMatch(/generateStaticParams/);
    const zenith = [
      "zenith-landing.tsx",
      "landing-page.tsx",
      "landing-root.tsx",
      "landing-motion.ts",
      "scene-engine.ts",
      "scene-stage.tsx",
      "islands.tsx",
      "sections-open.tsx",
      "sections-core.tsx",
      "sections-close.tsx",
      "product-screens.tsx",
      "zenith-nav.tsx",
      "primitives.tsx"
    ].map((f) => source(`components/landing/zenith/${f}`));
    for (const text of zenith) {
      expect(text).not.toMatch(/from ["']gsap/);
      expect(text).not.toMatch(/gsap-register/);
      expect(text).not.toMatch(/from ["']@\/components\/pricing/);
      expect(text).not.toMatch(/from ["']lenis["']/);
    }
    // Chapters are Server Components; only the islands, the nav and the engine wrapper hydrate.
    for (const f of ["zenith-landing.tsx", "landing-page.tsx", "scene-stage.tsx", "sections-open.tsx", "sections-core.tsx", "sections-close.tsx", "product-screens.tsx", "primitives.tsx", "scene-art.tsx", "map-art.tsx"]) {
      expect(source(`components/landing/zenith/${f}`), f).not.toMatch(/^["']use client["']/m);
    }
    // Landing copy is resolved on the server — never part of the client i18n dictionaries.
    for (const l of ["en", "pt", "es", "fr", "de", "it"]) {
      expect(source(`lib/i18n/locales/${l}.ts`), l).not.toMatch(/landing\/copy-/);
    }
    expect(source("components/landing/zenith/zenith-nav.tsx")).toMatch(/prefetch=\{false\}/);
    expect(source("components/landing/zenith/primitives.tsx")).toMatch(/prefetch=\{false\}/);
    const i18n = source("lib/i18n/index.ts");
    expect(i18n).not.toMatch(/from ["']\.\/locales\/es["']/);
    expect(i18n).not.toMatch(/from ["']\.\/locales\/fr["']/);
    expect(i18n).toMatch(/import\("\.\/locales\/es"\)/);
    const lenis = source("lib/motion/lenis-provider.tsx");
    expect(lenis).not.toMatch(/from ["']lenis["']/);
    expect(lenis).toMatch(/import\("lenis"\)/);
    expect(lenis).toMatch(/shouldUseSmoothScroll/);
    const providers = source("components/providers.tsx");
    expect(providers).toMatch(/shouldUseSmoothScroll/);
    expect(providers).not.toMatch(/ConvexClientProvider/);
    expect(providers).not.toMatch(/from ["']lenis["']/);
  });

  it("does not construct ConvexReactClient unless the public URL is absolute http(s)", () => {
    const provider = source("components/convex-client-provider.tsx");
    const convex = source("lib/convex/client.ts");
    expect(convex).toMatch(/isAbsoluteHttpUrl/);
    expect(provider).toMatch(/readConvexUrl\(\)/);
    expect(provider).toMatch(/try \{/);
    const constructIndex = provider.indexOf("new ConvexReactClient");
    const guardIndex = provider.indexOf("readConvexUrl");
    expect(guardIndex).toBeGreaterThanOrEqual(0);
    expect(constructIndex).toBeGreaterThan(guardIndex);
  });

  it("exports static metadata so tags land in <head>", () => {
    const text = source("app/layout.tsx");
    expect(text).toMatch(/export const metadata/);
    expect(text).not.toMatch(/export async function generateMetadata/);
    expect(text).not.toMatch(/getServerLang/);
  });
});
