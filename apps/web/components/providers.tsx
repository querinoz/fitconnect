"use client";

import { useEffect, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { AuthStoreProvider } from "@/components/auth-store-provider";
import { ToastHost } from "@/components/ui/toast-host";
import { AppearanceProvider } from "@/lib/theme/appearance-provider";
import { ThemeProvider } from "@/lib/theme/theme-provider";
import type { Lang } from "@/lib/i18n";
import { isLandingPath } from "@/lib/landing/landing-path";
import { shouldUseSmoothScroll } from "@/lib/motion/startup-gates";

// The landing never needs the app dictionaries: only other routes load the language shell.
const AppLanguageShell = dynamic(() => import("@/components/app-language-shell").then((m) => m.AppLanguageShell));
const FirebaseProvider = dynamic(
  () => import("@/components/firebase/firebase-provider").then((m) => m.FirebaseProvider),
  { ssr: false }
);
const AnalyticsBootstrap = dynamic(
  () =>
    import("@/components/observability/analytics-bootstrap").then((m) => m.AnalyticsBootstrap),
  { ssr: false }
);
const LenisProvider = dynamic(
  () => import("@/lib/motion/lenis-provider").then((m) => m.LenisProvider),
  { ssr: false }
);
const AppIntroSplash = dynamic(
  () => import("@/components/brand/app-intro-splash").then((m) => m.AppIntroSplash),
  { ssr: false }
);

function DevServiceWorkerCleanup() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (!("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => {
        const script =
          reg.active?.scriptURL ?? reg.waiting?.scriptURL ?? reg.installing?.scriptURL ?? "";
        if (script.includes("firebase-messaging-sw")) return;
        void reg.unregister();
      });
    });
  }, []);
  return null;
}

/**
 * Firebase and PostHog are not required to read the marketing landing page.
 * Keep them off `/` so Lighthouse does not download those SDKs on first paint.
 * The Convex React provider is not mounted: no page calls `convex/react`.
 * Realtime still uses `ConvexHttpClient` from `lib/convex/client.ts` when a channel needs it.
 * Auth, dashboard and every other route still mount Firebase and analytics.
 */
function OptionalRuntimeSdks({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (isLandingPath(pathname)) {
    return <>{children}</>;
  }
  if (pathname === "/ios") {
    return (
      <>
        <AnalyticsBootstrap />
        {children}
      </>
    );
  }
  return (
    <FirebaseProvider>
      <AnalyticsBootstrap />
      {children}
    </FirebaseProvider>
  );
}

function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (!shouldUseSmoothScroll(pathname)) return <>{children}</>;
  return <LenisProvider>{children}</LenisProvider>;
}

function MaybeIntroSplash() {
  const pathname = usePathname();
  if (isLandingPath(pathname) || pathname === "/ios") return null;
  // The layout bootstrap already inserted the splash before paint. A second
  // React copy waits on the client bundle and can finish (or never start)
  // on a different clock than the node already on screen.
  if (typeof document !== "undefined" && document.documentElement.dataset.fcIntro === "on") {
    return null;
  }
  return <AppIntroSplash />;
}

function LanguageLayer({ children, initialLang }: { children: ReactNode; initialLang?: Lang }) {
  const pathname = usePathname();
  if (isLandingPath(pathname)) return <>{children}</>;
  return <AppLanguageShell initialLang={initialLang}>{children}</AppLanguageShell>;
}

export function Providers({
  children,
  initialLang
}: {
  children: React.ReactNode;
  initialLang?: Lang;
}) {
  return (
    <AppearanceProvider>
      <ThemeProvider>
        <LanguageLayer initialLang={initialLang}>
          <SmoothScroll>
            <AuthStoreProvider>
              <OptionalRuntimeSdks>
                <DevServiceWorkerCleanup />
                <ToastHost />
                <MaybeIntroSplash />
                {children}
              </OptionalRuntimeSdks>
            </AuthStoreProvider>
          </SmoothScroll>
        </LanguageLayer>
      </ThemeProvider>
    </AppearanceProvider>
  );
}
