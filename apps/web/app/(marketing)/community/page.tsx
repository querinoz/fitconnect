"use client";

import { useState } from "react";
import { Cta } from "@/components/cta";
import { Button } from "@/components/ui/button";
import { CelebrationRibbon } from "@/components/celebration-ribbon";
import { CommunityFeed } from "@/components/community/community-feed";
import { CreatePostModal } from "@/components/community/create-post-modal";
import { SPORTS, type Sport } from "@/lib/data";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n-provider";
import {
  MetricTile,
  PremiumCard,
  SectionHeader
} from "@/components/ui-glass/premium-system";

type FeedKind = keyof ReturnType<typeof useLocale>["communityFeed"]["kinds"];

export default function CommunityPage() {
  const locale = useLocale();
  const cf = locale.communityFeed;
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<FeedKind>("all");
  const [sport, setSport] = useState<Sport | "All">("All");
  const [createOpen, setCreateOpen] = useState(false);

  const kindKeys = Object.keys(cf.kinds) as FeedKind[];
  const sidebarStats = [
    { label: cf.stats.postsToday, value: "UNAVAILABLE" },
    { label: cf.stats.prsWeek, value: "UNAVAILABLE" },
    { label: cf.stats.activeClubs, value: "UNAVAILABLE" }
  ];

  return (
    <main id="main" className="fc-marketing-hero fc-marketing-container pb-16">
      <div data-testid="community-honesty-surface">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <SectionHeader
            as="h1"
            eyebrow={cf.eyebrow}
            title={cf.title}
            body={cf.subtitle}
            action={
              <span
                data-testid="community-connection"
                data-state="NOT_CONNECTED"
                className="inline-flex h-7 items-center rounded-full border border-ink-700 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-300"
              >
                NOT_CONNECTED
              </span>
            }
          />
          <Button size="lg" onClick={() => setCreateOpen(true)}>
            {cf.shareCta}
          </Button>
        </header>

        <CreatePostModal
          open={createOpen}
          onOpenChange={setCreateOpen}
          onPublish={async (post) => {
            const res = await fetch("/api/v1/community/posts", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ text: post.text, kind: post.kind })
            });
            if (!res.ok) return false;
            window.dispatchEvent(new CustomEvent("fitconnect:community-refresh"));
            return true;
          }}
        />

        <div className="mb-8 grid gap-3 sm:grid-cols-3" data-testid="community-stats" data-state="UNAVAILABLE">
          {sidebarStats.map((stat) => (
            <MetricTile key={stat.label} label={stat.label} value={stat.value} tone="brand" />
          ))}
        </div>

        <CelebrationRibbon />

        <section
          className="mb-8 rounded-2xl border border-ink-800 bg-ink-950/60 p-5"
          data-testid="community-activity-map"
          data-state="UNAVAILABLE"
        >
          <p className="text-xs uppercase tracking-widest text-ink-500">Community activity map</p>
          <p className="mt-2 font-display text-lg font-semibold text-ink-50">UNAVAILABLE</p>
          <p className="mt-1 text-sm text-ink-400">A live community map source is MISSING.</p>
        </section>

        <div className="grid gap-8 lg:grid-cols-[280px_1fr_300px]">
          <aside className="space-y-5 lg:sticky lg:top-24 self-start">
            <PremiumCard className="p-5">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-500" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={cf.searchPlaceholder}
                  className="w-full bg-ink-950/60 border border-ink-800 rounded-xl pl-9 pr-3 h-10 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400/60"
                />
              </div>
            </PremiumCard>

            <PremiumCard className="p-5">
              <p className="text-xs uppercase tracking-widest text-ink-500 mb-3">
                {cf.activityType}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {kindKeys.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKind(k)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs border transition-colors",
                      kind === k
                        ? "border-brand-400/60 bg-brand-500/15 text-brand-100"
                        : "border-ink-800 bg-ink-950/40 text-ink-300 hover:border-ink-700"
                    )}
                  >
                    {cf.kinds[k]}
                  </button>
                ))}
              </div>
            </PremiumCard>

            <PremiumCard className="p-5">
              <p className="text-xs uppercase tracking-widest text-ink-500 mb-3">{cf.sport}</p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setSport("All")}
                  className={cn(
                    "rounded-lg px-2.5 py-2 text-xs border",
                    sport === "All"
                      ? "border-brand-400/60 bg-brand-500/15 text-brand-100"
                      : "border-ink-800 bg-ink-950/40 text-ink-300"
                  )}
                >
                  {cf.allSports}
                </button>
                {SPORTS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSport(s)}
                    className={cn(
                      "rounded-lg px-2.5 py-2 text-xs border text-left",
                      sport === s
                        ? "border-brand-400/60 bg-brand-500/15 text-brand-100"
                        : "border-ink-800 bg-ink-950/40 text-ink-300"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </PremiumCard>
          </aside>

          <section className="space-y-4">
            <CommunityFeed
              filteredIds={null}
              textQuery={q}
              kindFilter={kind}
              sportFilter={sport}
            />
          </section>

          <aside className="hidden lg:block space-y-5 lg:sticky lg:top-24 self-start">
            <div
              className="rounded-2xl border border-ink-800 bg-ink-900/40 p-5"
              data-testid="community-live-activity"
              data-state="UNAVAILABLE"
            >
              <p className="text-xs uppercase tracking-widest text-ink-500 mb-3">
                {cf.liveActivity}
              </p>
              <div className="space-y-3">
                {sidebarStats.map((s) => (
                  <div key={s.label} className="flex items-center justify-between">
                    <span className="text-sm text-ink-300">{s.label}</span>
                    <span className="font-display font-bold text-ink-200">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="rounded-2xl border border-ink-800 bg-ink-900/40 p-5"
              data-testid="community-clubs"
              data-state="NOT_CONNECTED"
            >
              <p className="text-xs uppercase tracking-widest text-ink-500 mb-3">
                {cf.trendingClubs}
              </p>
              <p className="font-display font-semibold text-ink-50">NOT_CONNECTED</p>
              <p className="mt-1 text-sm text-ink-400">Club lists are MISSING.</p>
            </div>

            <div
              className="rounded-2xl border border-ink-800 bg-ink-900/40 p-5"
              data-testid="community-meetups"
              data-state="NOT_CONNECTED"
            >
              <p className="text-xs uppercase tracking-widest text-ink-500 mb-3">
                {cf.upcomingMeetups}
              </p>
              <p className="font-display font-semibold text-ink-50">NOT_CONNECTED</p>
              <p className="mt-1 text-sm text-ink-400">Meetup lists are MISSING.</p>
            </div>
          </aside>
        </div>
      </div>

      <div className="mt-20">
        <Cta />
      </div>
    </main>
  );
}
