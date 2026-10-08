"use client";

import Link from "next/link";
import { Plus } from "@phosphor-icons/react";
import { ZenithSectionHeader } from "@/components/elite-os/zenith-section";
import { useT } from "@/lib/i18n-provider";
import { cn } from "@/lib/utils";

export type FeedStory = {
  id: string;
  label: string;
  avatarUrl?: string | null;
  href?: string;
  /** Unseen story → Voltline ring (Canva "Maya L."). */
  unseen?: boolean;
};

function initials(label: string) {
  return (
    label
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "FC"
  );
}

/**
 * Canva STORIES row. Only real people appear here: the viewer ("You") plus stories passed in
 * from social data. v1 has no Stories persistence, so production shows Add + You — never
 * placeholder athletes.
 */
export function FeedStoriesRow({
  viewerName,
  viewerAvatarUrl,
  stories = [],
  onAddStory,
  className
}: {
  viewerName?: string | null;
  viewerAvatarUrl?: string | null;
  stories?: FeedStory[];
  onAddStory?: () => void;
  className?: string;
}) {
  const t = useT();
  const you: FeedStory = {
    id: "you",
    label: t("zenith", "you"),
    avatarUrl: viewerAvatarUrl ?? null,
    href: "/profile"
  };
  const items = [you, ...stories.filter((s) => s.id !== "you")];

  return (
    <section className={cn("space-y-1", className)} data-testid="feed-stories">
      <ZenithSectionHeader
        label={t("zenith", "stories")}
        action={{ label: t("zenith", "viewAll"), href: "/community" }}
      />
      <ul className="-mx-4 flex gap-3.5 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <li className="flex w-16 shrink-0 flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={onAddStory}
            className="relative flex size-[3.75rem] items-center justify-center rounded-full border border-white/25 bg-white/[0.04] text-white/70 transition-colors hover:border-eos-voltline/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eos-voltline"
            aria-label={t("zenith", "addStory")}
            data-testid="feed-story-add"
          >
            <Plus size={20} aria-hidden />
          </button>
          <span className="line-clamp-2 w-full text-center text-[11px] leading-tight text-white/55">{t("zenith", "addStory")}</span>
        </li>
        {items.map((s) => {
          const avatar = (
            <span
              className={cn(
                "flex size-[3.75rem] items-center justify-center rounded-full p-[2px]",
                s.unseen ? "bg-eos-voltline" : "bg-white/20"
              )}
            >
              {s.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={s.avatarUrl}
                  alt=""
                  className="size-full rounded-full border-2 border-eos-floor object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center rounded-full border-2 border-eos-floor bg-eos-carbon text-xs font-bold text-white/80">
                  {initials(viewerName && s.id === "you" ? viewerName : s.label)}
                </span>
              )}
            </span>
          );
          return (
            <li key={s.id} className="flex w-16 shrink-0 flex-col items-center gap-1.5">
              {s.href ? (
                <Link href={s.href} className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eos-voltline">
                  {avatar}
                </Link>
              ) : (
                avatar
              )}
              <span className="line-clamp-2 w-full text-center text-[11px] leading-tight text-white/55">{s.label}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
