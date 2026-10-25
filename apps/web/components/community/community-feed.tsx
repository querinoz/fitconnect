"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { CommunityPost, Sport } from "@/lib/data";
import { publicCommunityAuthorName, publicCommunityAvatar } from "@/lib/community/public-author";
import { useChannel } from "@/lib/realtime/use-channel";
import { Button } from "@/components/ui/button";
import { useLanguage, useT } from "@/lib/i18n-provider";
import { PenLine } from "lucide-react";
import { ChatCircle, DotsThreeVertical, Flag, ShareNetwork } from "@phosphor-icons/react";
import { SportIcon } from "@/components/zenith/sport-icon";
import { feedCopy, localizeAgo, localizePostKind, localizeSport } from "./feed-copy";

/** Dispatch on window to open the Feed composer (e.g. from the Stories "Add" button). */
export const COMPOSE_EVENT = "fitconnect:community-compose";

type FeedPost = CommunityPost & { reactions: Record<string, number> };

type PostComment = {
  id: string;
  postId: string;
  authorId: string;
  text: string;
  createdAt: string;
};

const postKindKey: Record<string, string> = {
  PR: "pr",
  "Check-in": "checkin",
  "Before/After": "beforeAfter",
  Race: "race",
  Question: "question"
};

function withReactions(post: CommunityPost): FeedPost {
  return {
    ...post,
    reactions: {
      "🔥": post.likes,
      "💪": 0,
      "👏": 0
    }
  };
}

export function CommunityFeed({
  filteredIds: _sampleIds = null,
  textQuery = "",
  kindFilter = "all",
  sportFilter = "All",
  afterFirst
}: {
  /** Rendered after the first post (Canva FEED: one activity, then YOUR NEXT ACTION). */
  afterFirst?: ReactNode;
  /**
   * Accepted so existing callers keep compiling. Sample-id allowlists used to
   * hide real database posts; they are ignored.
   */
  filteredIds?: Set<string> | null;
  textQuery?: string;
  kindFilter?: string;
  sportFilter?: string;
}) {
  void _sampleIds;
  const { lang } = useLanguage();
  const copy = feedCopy(lang);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [postError, setPostError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [kind, setKind] = useState<CommunityPost["kind"]>("Check-in");
  const [offline, setOffline] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const t = useT();
  const { messages, send } = useChannel("community:feed");

  // Feed "Add story" (and other entry points) open the composer without a second post UI.
  useEffect(() => {
    function onCompose() {
      setComposerOpen(true);
      window.setTimeout(() => composerRef.current?.focus(), 0);
    }
    window.addEventListener(COMPOSE_EVENT, onCompose);
    return () => window.removeEventListener(COMPOSE_EVENT, onCompose);
  }, []);

  useEffect(() => {
    const onStatus = () => setOffline(typeof navigator !== "undefined" && navigator.onLine === false);
    onStatus();
    window.addEventListener("online", onStatus);
    window.addEventListener("offline", onStatus);
    return () => {
      window.removeEventListener("online", onStatus);
      window.removeEventListener("offline", onStatus);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        if (typeof navigator !== "undefined" && navigator.onLine === false) {
          if (!cancelled) {
            setError("You are offline. Posts already on this device stay visible; new posts will not publish.");
            setLoading(false);
          }
          return;
        }
        const res = await fetch("/api/v1/community/posts");
        if (res.status === 503) {
          if (!cancelled) {
            setPosts([]);
            setError("Feed is unavailable until persistence is configured.");
          }
          return;
        }
        if (!res.ok) throw new Error("feed unavailable");
        const body = (await res.json()) as { posts: CommunityPost[] };
        if (!cancelled) {
          setPosts(body.posts.map(withReactions));
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setPosts([]);
          setError("Could not load the feed. Try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    function onRefresh() {
      void load();
    }
    window.addEventListener("fitconnect:community-refresh", onRefresh);
    return () => {
      cancelled = true;
      window.removeEventListener("fitconnect:community-refresh", onRefresh);
    };
  }, []);

  useEffect(() => {
    const latest = messages.at(-1);
    if (!latest || latest.kind !== "community-post") return;
    setPosts((prev) => {
      if (prev.some((p) => p.id === latest.id)) return prev;
      return [
        {
          id: latest.id,
          author: {
            name: latest.author.name,
            avatar: latest.author.avatar,
            sport: latest.author.sport as Sport
          },
          kind: latest.postKind,
          text: latest.text,
          likes: 0,
          comments: 0,
          ago: "just now",
          reactions: { "🔥": 0, "💪": 0, "👏": 0 }
        },
        ...prev
      ];
    });
  }, [messages]);

  const visible = posts.filter((p) => {
    if (kindFilter !== "all" && postKindKey[p.kind] !== kindFilter) return false;
    if (sportFilter !== "All" && p.author.sport !== sportFilter) return false;
    if (textQuery && !p.text.toLowerCase().includes(textQuery.toLowerCase())) return false;
    return true;
  });

  const publish = useCallback(async () => {
    if (!draft.trim()) return;
    if (offline) {
      setPostError("You are offline. Nothing was published.");
      return;
    }
    const postKind = kind;
    const text = draft.trim();
    setPostError(null);
    const res = await fetch("/api/v1/community/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, kind: postKind })
    });
    if (res.status === 401) {
      setPostError("Sign in to post. We will not create a fake check-in.");
      return;
    }
    if (!res.ok) {
      setPostError("Post failed. Nothing was published.");
      return;
    }
    const body = (await res.json()) as { post: CommunityPost };
    const post = body.post;
    send({
      kind: "community-post",
      id: post.id,
      author: {
        name: post.author.name,
        avatar: post.author.avatar,
        sport: post.author.sport
      },
      postKind: post.kind,
      text: post.text,
      at: new Date().toISOString()
    });
    setPosts((prev) => [withReactions(post), ...prev]);
    setDraft("");
  }, [draft, kind, send, offline]);

  async function react(postId: string, emoji: string) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              reactions: {
                ...p.reactions,
                [emoji]: (p.reactions[emoji] ?? 0) + 1
              }
            }
          : p
      )
    );
    const res = await fetch(`/api/v1/community/posts/${encodeURIComponent(postId)}/reactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emoji })
    });
    if (!res.ok) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                reactions: {
                  ...p.reactions,
                  [emoji]: Math.max(0, (p.reactions[emoji] ?? 1) - 1)
                }
              }
            : p
        )
      );
    }
  }

  async function share(post: FeedPost) {
    const url = `${window.location.origin}/feed`;
    const payload = `${post.text}\n${url}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "FitConnect", text: post.text, url });
        return;
      }
    } catch {
      return;
    }
    await navigator.clipboard.writeText(payload);
  }

  async function report(postId: string) {
    const res = await fetch(`/api/v1/community/posts/${encodeURIComponent(postId)}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "user_report" })
    });
    if (!res.ok) {
      setPostError("Report was not stored. Try again after signing in.");
      return;
    }
    setPostError("Report received. We will not hide the post until moderation runs.");
  }

  return (
    <div className="space-y-3">
      {offline ? (
        <p role="status" className="text-sm text-eos-recovery">
          {copy.offline}
        </p>
      ) : null}
      {composerOpen ? (
        <section className="zenith-card space-y-3 p-4" data-testid="feed-composer" aria-label="Create post">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Post type">
            {(["PR", "Check-in", "Race", "Question"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                aria-pressed={kind === k}
                className="zenith-chip min-h-8 px-3 text-[11px] uppercase"
              >
                {localizePostKind(k, lang)}
              </button>
            ))}
          </div>
          <textarea
            ref={composerRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            placeholder={t("zenith", "composerCta")}
            aria-label={t("zenith", "composerCta")}
            className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-eos-voltline/60"
          />
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] text-white/40">
              Strava activities never appear here. Failed posts are not shown as published.
            </p>
            <Button type="button" size="sm" onClick={() => void publish()} disabled={!draft.trim() || offline}>
              {copy.postToFeed}
            </Button>
          </div>
          {postError ? (
            <p className="text-xs text-eos-alert" role="alert">
              {postError}
            </p>
          ) : null}
        </section>
      ) : null}
      {!composerOpen && postError ? (
        <p className="text-xs text-eos-alert" role="alert">
          {postError}
        </p>
      ) : null}

      {loading ? (
        <p className="text-sm text-white/45" role="status">{copy.loading}</p>
      ) : null}

      {error ? (
        <section className="zenith-card space-y-1.5 p-4" data-testid="feed-state" data-state="UNAVAILABLE">
          <p className="font-semibold text-white">{copy.unavailableTitle}</p>
          <p className="text-sm text-white/55">{error}</p>
        </section>
      ) : null}

      {!loading && !error && visible.length === 0 ? (
        <section className="zenith-card space-y-1.5 p-4" data-testid="feed-state" data-state="EMPTY">
          <p className="font-semibold text-white">{copy.emptyTitle}</p>
          <p className="text-sm text-white/55">{copy.emptyBody}</p>
          {!composerOpen ? (
            <button
              type="button"
              onClick={() => {
                setComposerOpen(true);
                window.setTimeout(() => composerRef.current?.focus(), 0);
              }}
              className="zenith-chip mt-1 min-h-11 gap-2"
              data-testid="feed-composer-open"
            >
              <PenLine className="h-4 w-4 text-eos-voltline" aria-hidden />
              {t("zenith", "composerCta")}
            </button>
          ) : null}
        </section>
      ) : null}

      {visible.length === 0 && !loading ? afterFirst : null}
      {visible.map((post, index) => {
        const total = Object.values(post.reactions).reduce((acc, n) => acc + n, 0);
        const authorName = publicCommunityAuthorName({ requestedName: post.author.name });
        const avatar = publicCommunityAvatar(post.author.avatar);
        const menuOpen = menuFor === post.id;
        return (
          <Fragment key={post.id}>
          {/* Canva 01 activity card: author row, title, stats, full-bleed media, kudos footer. */}
          <article className="zenith-card overflow-hidden" data-testid="feed-post">
            <header className="flex items-center gap-3 px-4 pt-3.5">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatar} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
              ) : (
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold text-white/70"
                  aria-hidden
                >
                  {authorName.slice(0, 1)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold leading-tight text-white">{authorName}</p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-white/55">
                  <SportIcon sport={post.author.sport} size={12} className="shrink-0 text-eos-voltline" />
                  <span className="truncate">
                    {localizeSport(post.author.sport, lang)} · {localizeAgo(post.ago, lang)} · {localizePostKind(post.kind, lang)}
                  </span>
                </p>
              </div>
              <div className="relative">
                <button
                  type="button"
                  aria-label={copy.moreOptions}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  data-testid="feed-post-menu"
                  onClick={() => setMenuFor(menuOpen ? null : post.id)}
                  className="-mr-2 flex size-10 items-center justify-center rounded-full text-white/70 hover:text-white"
                >
                  <DotsThreeVertical size={20} weight="bold" aria-hidden />
                </button>
                {menuOpen ? (
                  <div
                    role="menu"
                    className="absolute right-0 top-10 z-20 min-w-40 overflow-hidden rounded-2xl zn-glass-fill py-1 shadow-xl ring-1 ring-white/10"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      aria-label={copy.share}
                      className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-[13px] text-white/85 hover:bg-white/5"
                      onClick={() => {
                        setMenuFor(null);
                        void share(post);
                      }}
                    >
                      <ShareNetwork size={16} aria-hidden />
                      {copy.share}
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      aria-label={copy.report}
                      className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-[13px] text-white/85 hover:bg-white/5 hover:text-eos-alert"
                      onClick={() => {
                        setMenuFor(null);
                        void report(post.id);
                      }}
                    >
                      <Flag size={16} aria-hidden />
                      {copy.report}
                    </button>
                  </div>
                ) : null}
              </div>
            </header>
            <p className="line-clamp-2 px-4 pt-2.5 text-[15px] font-bold leading-snug text-white">{post.text}</p>
            {post.highlight ? (
              <div className="flex items-baseline gap-1.5 px-4 pt-2" data-testid="feed-post-stat">
                <span className="font-display text-[18px] font-bold tabular-nums leading-none text-white">
                  {post.highlight.value}
                </span>
                <span className="text-[11px] text-white/55">{post.highlight.label}</span>
              </div>
            ) : null}
            {post.imageUrl ? (
              // Canva activity media slot: full-bleed inside the card, cover crop, floor gradient.
              <div className="relative mt-3 h-[204px] overflow-hidden" data-testid="feed-post-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.imageUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0F141F]"
                  aria-hidden
                />
              </div>
            ) : null}
            <footer className="flex items-center gap-2 px-3 pb-1 pt-1.5 text-[12px] text-white/65">
              <div className="flex items-center -space-x-1.5" role="group" aria-label={copy.kudos(total)}>
                {["🔥", "💪", "👏"].map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => void react(post.id, emoji)}
                    aria-label={copy.react(emoji, post.reactions[emoji] ?? 0)}
                    className="relative grid size-11 place-items-center"
                  >
                    <span
                      aria-hidden
                      className="grid size-7 place-items-center rounded-full zn-glass-fill text-[13px] ring-2 ring-[#0F141F]"
                    >
                      {emoji}
                    </span>
                  </button>
                ))}
              </div>
              <span className="tabular-nums" aria-hidden>
                {copy.kudos(total)}
              </span>
              <span className="flex-1" />
              <button
                type="button"
                aria-expanded={Boolean(openComments[post.id])}
                aria-controls={`comments-${post.id}`}
                aria-label={copy.comments(post.comments)}
                onClick={() => setOpenComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 hover:text-white"
              >
                <ChatCircle size={18} aria-hidden />
                <span className="tabular-nums">{post.comments}</span>
              </button>
            </footer>
            <div className="px-4">
              <CommentsThread postId={post.id} open={Boolean(openComments[post.id])} />
            </div>
          </article>
          {index === 0 ? afterFirst : null}
          </Fragment>
        );
      })}
    </div>
  );
}

function CommentsThread({ postId, open }: { postId: string; open: boolean }) {
  const [comments, setComments] = useState<PostComment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/v1/community/posts/${encodeURIComponent(postId)}/comments`);
    if (res.status === 503) {
      setError("Comments are unavailable until persistence is configured.");
      setComments([]);
      setLoading(false);
      return;
    }
    if (!res.ok) {
      setError("Could not load comments.");
      setLoading(false);
      return;
    }
    const body = (await res.json()) as { comments: PostComment[] };
    setComments(body.comments);
    setLoading(false);
  }

  useEffect(() => {
    if (open) void load();
    // load is stable per postId; re-run only when the thread opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, postId]);

  async function submit() {
    if (!draft.trim()) return;
    const res = await fetch(`/api/v1/community/posts/${encodeURIComponent(postId)}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: draft.trim() })
    });
    if (res.status === 401) {
      setError("Sign in to comment. Nothing was posted.");
      return;
    }
    if (res.status === 503) {
      setError("Comments are unavailable until persistence is configured.");
      return;
    }
    if (!res.ok) {
      setError("Comment failed. Nothing was posted.");
      return;
    }
    const body = (await res.json()) as { comment: PostComment };
    setComments((prev) => [...prev, body.comment]);
    setDraft("");
    setError(null);
  }

  return (
    <div className="space-y-2" id={`comments-${postId}`}>
      {open ? (
        <div className="space-y-2">
          {loading ? <p className="text-xs text-white/45">Loading comments…</p> : null}
          {error ? (
            <p className="text-xs text-eos-alert" role="alert">
              {error}
            </p>
          ) : null}
          {comments.map((comment) => (
            <p key={comment.id} className="text-sm text-white/80">
              {comment.text}
            </p>
          ))}
          {!loading && !error && comments.length === 0 ? (
            <p className="text-xs text-white/45">No comments yet.</p>
          ) : null}
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            placeholder="Write a comment…"
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] text-white placeholder:text-white/40 px-3 py-2 text-sm"
          />
          <Button type="button" size="sm" onClick={() => void submit()} disabled={!draft.trim()}>
            Comment
          </Button>
        </div>
      ) : null}
    </div>
  );
}
