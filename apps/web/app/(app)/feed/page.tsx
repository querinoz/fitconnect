"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, UsersThree } from "@phosphor-icons/react";
import { AuthGate } from "@/components/auth-gate";
import { feedCopy } from "@/components/community/feed-copy";
import { COMPOSE_EVENT, CommunityFeed } from "@/components/community/community-feed";
import { FeedDiscoverySheet } from "@/components/community/feed-discovery-sheet";
import { FeedNextAction } from "@/components/community/feed-next-action";
import { FeedStoriesRow } from "@/components/community/feed-stories-row";
import { useAuthStore } from "@/lib/auth-store";
import { useLanguage, useT } from "@/lib/i18n-provider";
import { nextActionFromToday } from "@/lib/train/today-training";
import { useTodayTraining } from "@/lib/train/use-today-training";

function initials(name?: string | null) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "FC";
}

function FeedScreen() {
  const t = useT();
  const { lang } = useLanguage();
  const user = useAuthStore((s) => s.user);
  const today = useTodayTraining();
  const action = today.status === "AVAILABLE" ? nextActionFromToday(today.data, lang) : null;
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative mx-auto w-full max-w-2xl pb-6" data-zenith-screen="feed">
      {/* Canva 01 FEED header: avatar, FEED, discover, notifications. */}
      <header className="flex h-12 items-center gap-2.5 px-4" data-testid="feed_masthead">
        <Link
          href="/profile"
          aria-label={user?.name ?? t("zenith", "you")}
          className="grid size-9 shrink-0 place-items-center rounded-full border border-white/15 bg-[#1a2232] text-[12px] font-bold text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
          data-testid="feed_avatar"
        >
          {initials(user?.name)}
        </Link>
        <h1 className="flex-1 text-[15px] font-bold uppercase tracking-[0.08em] text-white">{t("zenith", "feedTitle")}</h1>
        <Link
          href="/coaches"
          aria-label={feedCopy(lang).discover}
          data-testid="feed_search"
          className="-mr-1 flex size-10 items-center justify-center rounded-full text-white/80 hover:text-white"
        >
          <UsersThree size={22} aria-hidden />
        </Link>
        <Link
          href="/notifications"
          aria-label={t("zenith", "notifications")}
          className="-mr-2 flex size-10 items-center justify-center rounded-full text-white/80 hover:text-white"
        >
          <Bell size={22} aria-hidden />
        </Link>
      </header>

      <div className="px-4 pt-1">
        <FeedStoriesRow
          viewerName={user?.name}
          onAddStory={() => window.dispatchEvent(new Event(COMPOSE_EVENT))}
        />
      </div>

      <div className="px-4 pt-3">
        <CommunityFeed
          filteredIds={null}
          afterFirst={<FeedNextAction action={action} loading={today.status === "LOADING"} />}
        />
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
