"use client";

import Link from "next/link";
import { Bell, UsersRound } from "lucide-react";
import { AuthGate } from "@/components/auth-gate";
import { COMPOSE_EVENT, CommunityFeed } from "@/components/community/community-feed";
import { FeedNextAction } from "@/components/community/feed-next-action";
import { FeedStoriesRow } from "@/components/community/feed-stories-row";
import { useAuthStore } from "@/lib/auth-store";
import { useT } from "@/lib/i18n-provider";
import { nextActionFromToday } from "@/lib/train/today-training";
import { useTodayTraining } from "@/lib/train/use-today-training";

function initials(name?: string | null) {
  if (!name) return "FC";
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "FC"
  );
}

function FeedScreen() {
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const today = useTodayTraining();
  const action = today.status === "AVAILABLE" ? nextActionFromToday(today.data) : null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 px-4 pb-8 pt-1" data-zenith-screen="feed">
      <header className="flex min-h-12 items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/profile"
            aria-label={user?.name ?? t("zenith", "you")}
            className="flex size-9 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white/80 ring-1 ring-white/15"
          >
            {initials(user?.name)}
          </Link>
          <h1 className="zenith-screen-title">{t("zenith", "feedTitle")}</h1>
        </div>
        <div className="flex items-center">
          <Link
            href="/community"
            aria-label={t("zenith", "community")}
            className="flex size-11 items-center justify-center rounded-full text-white/60 hover:text-white"
          >
            <UsersRound className="h-5 w-5" aria-hidden />
          </Link>
          <Link
            href="/notifications"
            aria-label={t("zenith", "notifications")}
            className="relative flex size-11 items-center justify-center rounded-full text-white/60 hover:text-white"
          >
            <Bell className="h-5 w-5" aria-hidden />
          </Link>
        </div>
      </header>

      <FeedStoriesRow
        viewerName={user?.name}
        onAddStory={() => window.dispatchEvent(new Event(COMPOSE_EVENT))}
      />

      <CommunityFeed filteredIds={null} />

      <FeedNextAction action={action} loading={today.status === "LOADING"} />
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
