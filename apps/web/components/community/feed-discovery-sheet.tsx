"use client";

import Link from "next/link";
import { X } from "lucide-react";
import type { Dict } from "@/lib/i18n/types";
import { useLocale, useT } from "@/lib/i18n-provider";

type ZenithKey = keyof Dict["zenith"];

type SheetItem = {
  title: ZenithKey;
  hint: ZenithKey;
  href: string;
  testId: string;
};

type SheetSection = {
  label: ZenithKey;
  tone: string;
  items: SheetItem[];
};

/**
 * Feed edge sheet — same groups as Android `FeedDiscoverySheet`.
 * This is the feed content drawer, not the authenticated dock / Mais registry.
 */
const SECTIONS: SheetSection[] = [
  {
    label: "profileIdentity",
    tone: "text-eos-voltline",
    items: [{ title: "profileHint", hint: "profileHint", href: "/profile", testId: "feed_menu_profile" }]
  },
  {
    label: "discoverSection",
    tone: "text-eos-voltline",
    items: [
      { title: "findCoachHint", hint: "findCoachHint", href: "/coaches", testId: "feed_menu_find_coach" },
      { title: "findSpecialist", hint: "findSpecialistHint", href: "/coaches", testId: "feed_menu_find_specialist" },
      { title: "sportsCatalog", hint: "sportsCatalogHint", href: "/train", testId: "feed_menu_sports" },
      { title: "programsAction", hint: "programsHint", href: "/programs", testId: "feed_menu_programs" },
      { title: "nearby", hint: "nearbyHint", href: "/map", testId: "feed_menu_nearby" }
    ]
  },
  {
    label: "socialSection",
    tone: "text-eos-iris",
    items: [
      { title: "community", hint: "communityHint", href: "/community", testId: "feed_menu_community" },
      { title: "following", hint: "followingHint", href: "/community", testId: "feed_menu_following" },
      { title: "saved", hint: "savedHint", href: "/community", testId: "feed_menu_saved" },
      { title: "notifications", hint: "notificationsHint", href: "/notifications", testId: "feed_menu_notifications" }
    ]
  },
  {
    label: "performanceSection",
    tone: "text-eos-telemetry",
    items: [
      { title: "trainingHistory", hint: "trainingHistoryHint", href: "/train", testId: "feed_menu_history" },
      { title: "achievements", hint: "achievementsHint", href: "/achievements", testId: "feed_menu_achievements" },
      { title: "records", hint: "recordsHint", href: "/achievements", testId: "feed_menu_records" },
      { title: "goals", hint: "goalsHint", href: "/achievements", testId: "feed_menu_goals" }
    ]
  },
  {
    label: "otherSection",
    tone: "text-white/55",
    items: [{ title: "help", hint: "helpHint", href: "/profile", testId: "feed_menu_help" }]
  }
];

/** Exported for the Android parity test (menu-parity / feed-discovery-parity). */
export const FEED_DISCOVERY_SECTIONS = SECTIONS;

export function FeedDiscoverySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const { nav, mobileApp } = useLocale();
  if (!open) return null;

  function itemLabel(item: SheetItem) {
    if (item.testId === "feed_menu_profile") return mobileApp.nav.profile;
    if (item.testId === "feed_menu_find_coach") return nav.findCoach;
    return t("zenith", item.title);
  }

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-black/55"
        aria-label={t("zenith", "closeDiscovery")}
        onClick={onClose}
      />
      <nav
        className="absolute inset-y-0 left-0 flex w-[min(19rem,88vw)] flex-col gap-1 overflow-y-auto bg-eos-floor px-4 py-5 shadow-xl"
        data-testid="feed_side_sheet"
        aria-label={t("zenith", "discoverMenu")}
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-white">{t("zenith", "discoverMenu")}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("zenith", "closeDiscovery")}
            className="flex size-11 items-center justify-center rounded-full text-white/70 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        {SECTIONS.map((section) => (
          <section key={section.label} className="space-y-0.5">
            <p className={`px-1 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] ${section.tone}`}>
              {t("zenith", section.label)}
            </p>
            <ul>
              {section.items.map((item) => (
                <li key={item.testId}>
                  <Link
                    href={item.href}
                    data-testid={item.testId}
                    onClick={onClose}
                    className="flex min-h-11 flex-col justify-center rounded-xl px-1 py-1.5 text-left hover:bg-white/[0.04]"
                  >
                    <span className="text-sm font-semibold text-white">{itemLabel(item)}</span>
                    <span className="text-xs text-white/55">{t("zenith", item.hint)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </div>
  );
}
