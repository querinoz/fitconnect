"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, Search } from "lucide-react";
import { AuthGate } from "@/components/auth-gate";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { COMPOSE_EVENT, CommunityFeed } from "@/components/community/community-feed";
import { FeedDiscoverySheet } from "@/components/community/feed-discovery-sheet";
import { FeedNextAction } from "@/components/community/feed-next-action";
import { FeedStoriesRow } from "@/components/community/feed-stories-row";
import { useAuthStore } from "@/lib/auth-store";
import { useT } from "@/lib/i18n-provider";
import { nextActionFromToday } from "@/lib/train/today-training";
import { useTodayTraining } from "@/lib/train/use-today-training";

function FeedScreen() {
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const today = useTodayTraining();
  const action = today.status === "AVAILABLE" ? nextActionFromToday(today.data) : null;
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative mx-auto w-full max-w-2xl pb-8" data-zenith-screen="feed">
      <header
        className="flex min-h-12 items-center justify-between gap-2 px-3 py-1"
        data-testid="feed_masthead"
      >
        <Link href="/profile" aria-label="FitConnect" className="min-w-0">
          <BrandLockup layout="inline" logoSize={26} textSize={18} />
        </Link>
        <h1 className="sr-only">{t("zenith", "feedTitle")}</h1>
        <div className="flex items-center">
          <Link
            href="/coaches"
            aria-label={t("discover", "search")}
            data-testid="feed_search"
            className="flex size-11 items-center justify-center rounded-full text-white/70 hover:text-white"
          >
            <Search className="h-5 w-5" aria-hidden />
          </Link>
          <Link
            href="/notifications"
            aria-label={t("zenith", "notifications")}
            className="flex size-11 items-center justify-center rounded-full text-white/70 hover:text-white"
          >
            <Bell className="h-5 w-5" aria-hidden />
          </Link>
        </div>
      </header>

      <div className="px-4">
        <FeedStoriesRow
          viewerName={user?.name}
          onAddStory={() => window.dispatchEvent(new Event(COMPOSE_EVENT))}
        />
      </div>
      <div className="mx-4 mt-2 border-t border-white/15" />

      <div className="space-y-4 px-4 pt-3">
        <CommunityFeed filteredIds={null} />
        <FeedNextAction action={action} loading={today.status === "LOADING"} />
      </div>

      <button
        type="button"
        data-testid="feed_menu_open"
        aria-label={t("zenith", "openDiscovery")}
        className="absolute inset-y-0 left-0 z-10 w-3"
        onClick={() => setMenuOpen(true)}
      />
      <FeedDiscoverySheet open={menuOpen} onClose={() => setMenuOpen(false)} />
    </div>
  );
}

/**
 * Canva FEED hierarchy: Header → Stories → Social activity → Your next action.
 * Social-first — never a metrics dashboard. Strava never social.
 */
export default function AthleteFeedPage() {
  return (
    <AuthGate roles={["athlete", "admin"]}>
      <FeedScreen />
    </AuthGate>
  );
}
