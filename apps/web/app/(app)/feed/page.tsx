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
import { FeedCreateFab, FeedEmptyState, FeedTabs, feedTabsCopy, type FeedTab } from "@/components/community/feed-tabs";
import { resolveDashboardAthleteId } from "@/lib/dashboard/resolve-scope";
import { selectAthlete, useDashboardStore } from "@/lib/dashboard-store";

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
  const [tab, setTab] = useState<FeedTab>("explore");
  const tabsCopy = feedTabsCopy(lang);
  const athlete = useDashboardStore((s) => selectAthlete(s, resolveDashboardAthleteId(user)));
  const mySport = athlete?.sports?.filter(Boolean)[0] ?? null;
  const firstName = (user?.name ?? "").trim().split(/\s+/)[0] ?? "";
  const openComposer = () => window.dispatchEvent(new Event(COMPOSE_EVENT));

  return (
    <div className="relative mx-auto w-full max-w-2xl pb-6 lg:max-w-6xl lg:px-2" data-zenith-screen="feed">
      <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
      <div className="lg:col-span-7">
      {/* Canva 01 FEED header: avatar, FEED, discover, notifications. */}
      <header className="flex h-14 items-center gap-2.5 px-4" data-testid="feed_masthead">
        <Link
          href="/profile"
          aria-label={user?.name ?? t("zenith", "you")}
          className="grid size-9 shrink-0 place-items-center rounded-full border border-white/15 zn-glass-fill text-[12px] font-bold text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
          data-testid="feed_avatar"
        >
          {initials(user?.name)}
        </Link>
        <div className="min-w-0 flex-1">
          {/* Mockup 10: greeting + subtitle (the screen title "Feed" stays for assistive tech). */}
          <h1 className="truncate text-[17px] font-bold text-white" data-testid="feed_greeting">
            <span className="sr-only">{t("zenith", "feedTitle")} · </span>
            {firstName ? tabsCopy.hello(firstName) : tabsCopy.helloAnon}
          </h1>
          <p className="truncate text-xs text-[#8593A8]">{tabsCopy.subtitle}</p>
        </div>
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
          onAddStory={openComposer}
        />
      </div>

      <div className="pt-3">
        <FeedTabs lang={lang} value={tab} onChange={setTab} />
      </div>

      <div className="px-4 pt-3" id="feed-tabpanel" role="tabpanel" aria-labelledby={`feed-tab-${tab}`}>
        {tab === "following" ? (
          // No follow graph contract exists yet: honest empty state, never sample posts.
          <FeedEmptyState title={tabsCopy.followingEmptyTitle} body={tabsCopy.followingEmptyBody} cta={tabsCopy.followingEmptyCta} href="/coaches" />
        ) : tab === "forYou" && !mySport ? (
          <FeedEmptyState title={tabsCopy.forYouNoSportsTitle} body={tabsCopy.forYouNoSportsBody} cta={tabsCopy.forYouNoSportsCta} href="/profile" />
        ) : (
          <CommunityFeed
            filteredIds={null}
            sportFilter={tab === "forYou" && mySport ? mySport : "All"}
            afterFirst={<FeedNextAction action={action} loading={today.status === "LOADING"} />}
          />
        )}
      </div>

      <FeedCreateFab label={tabsCopy.create} onPress={() => { const hidden = tab === "following" || (tab === "forYou" && !mySport); if (hidden) setTab("explore"); window.setTimeout(openComposer, hidden ? 80 : 0); }} />

      <button
        type="button"
        data-testid="feed_menu_open"
        aria-label={t("zenith", "openDiscovery")}
        className="absolute inset-y-0 left-0 z-10 w-3"
        onClick={() => setMenuOpen(true)}
      />
      <FeedDiscoverySheet open={menuOpen} onClose={() => setMenuOpen(false)} />
      </div>
      <aside className="mt-4 hidden lg:col-span-5 lg:mt-14 lg:block">
        <div className="zenith-card space-y-3 p-4" data-testid="feed-context">
          <p className="zenith-section-label">{t("zenith", "feedTitle")}</p>
          <p className="text-sm text-white/70">{feedCopy(lang).emptyBody}</p>
          <div className="flex flex-col gap-2">
            <Link href="/notifications" className="inline-flex min-h-11 items-center text-sm font-semibold text-eos-voltline">
              {t("zenith", "notifications")}
            </Link>
            <Link href="/coaches" className="inline-flex min-h-11 items-center text-sm font-semibold text-white/80">
              {feedCopy(lang).discover}
            </Link>
          </div>
        </div>
      </aside>
      </div>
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
