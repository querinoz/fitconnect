"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { eliteChipVariants } from "@/lib/design-system/variants";
import { LabelCaps } from "@/components/elite-os/typography";
import { useLanguage } from "@/lib/i18n-provider";
import { ADMIN_COPY, type AdminCopy } from "@/lib/i18n/admin-copy";

const LINKS: Array<{ href: string; label: keyof AdminCopy }> = [
  { href: "/admin", label: "navOverview" },
  { href: "/admin/coach-verification", label: "navCoaches" },
  { href: "/admin/athletes", label: "navAthletes" },
  { href: "/admin/payments", label: "navPayments" },
  { href: "/admin/analytics", label: "navAnalytics" }
];

export function AdminNav() {
  const pathname = usePathname() ?? "";
  const { lang } = useLanguage();
  const c = ADMIN_COPY[lang];

  return (
    <nav aria-label={c.navAria} className="space-y-4 border-b border-eos-outline pb-4">
      <LabelCaps className="text-eos-iris-soft">{c.brand}</LabelCaps>
      <div className="flex flex-wrap gap-2">
        {LINKS.map((link) => {
          const active =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                eliteChipVariants({ tone: active ? "iris" : "neutral" }),
                !active && "hover:border-eos-iris/25 hover:text-eos-on-surface"
              )}
            >
              {c[link.label]}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
