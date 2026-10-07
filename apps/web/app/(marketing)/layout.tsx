"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AppGroupShell } from "@/components/shell/app-group-shell";
import { MarketingShell } from "@/components/shell/marketing-shell";
import { useAuthStore } from "@/lib/auth-store";
import { shouldRenderCommunityInAppShell } from "@/lib/shell/community-in-app-shell";

const AUTH_PATHS = new Set(["/signin", "/signup"]);
const FOCUS_PATHS = new Set(["/mobile", "/ios"]);

function isFocusPath(pathname: string) {
  return (
    AUTH_PATHS.has(pathname) ||
    FOCUS_PATHS.has(pathname) ||
    pathname.startsWith("/onboarding/")
  );
}

export default function MarketingLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const isFocus = isFocusPath(pathname);

  if (shouldRenderCommunityInAppShell(pathname, user)) {
    return (
      <div data-testid="community-app-shell">
        <AppGroupShell>{children}</AppGroupShell>
      </div>
    );
  }

  return (
    <MarketingShell
      variant={isFocus ? "auth" : "default"}
      showFooter={!isFocus}
      showInstallPrompt={!isFocus || pathname === "/mobile"}
    >
      {children}
    </MarketingShell>
  );
}
