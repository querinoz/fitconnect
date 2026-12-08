"use client";

import type { ReactNode } from "react";
import { DemoBanner } from "@/components/demo-banner";
import { MarketingNav } from "@/components/nav/marketing-nav";
import { AdminNav } from "@/components/admin/admin-nav";
import { cn } from "@/lib/utils";
import { ZenithAtmosphere } from "@/components/zenith/zenith-atmosphere";

type AdminShellProps = {
  children: ReactNode;
  className?: string;
};

/** Elite OS admin surface — marketing nav, floor canvas, tab rail. */
export function AdminShell({ children, className }: AdminShellProps) {
  return (
    <>
      <DemoBanner />
      <MarketingNav minimal />
      <div className={cn("eos-floor relative min-h-dvh text-ink-100", className)}>
        <ZenithAtmosphere />
        {/* pt clears the fixed marketing pill (it covered the FITCONNECT ADMIN header). */}
        <main
          id="main"
          data-testid="admin-main"
          className="relative mx-auto max-w-6xl px-4 pb-10 pt-28 sm:px-6"
        >
          <AdminNav />
          <div className="mt-8">{children}</div>
        </main>
      </div>
    </>
  );
}
