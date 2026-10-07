"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CommunityPost, Sport } from "@/lib/data";
import { publicCommunityAuthorName, publicCommunityAvatar } from "@/lib/community/public-author";
import { useChannel } from "@/lib/realtime/use-channel";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n-provider";
import { MessageCircle, Share2, Flag, PenLine } from "lucide-react";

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
  sportFilter = "All"
}: {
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
    <div className="space-y-4">
      {offline ? (
        <p role="status" className="text-sm text-eos-recovery">
          Offline — new posts, comments, and reactions will not publish.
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
                {k}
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
              Post to feed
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
        <p className="text-sm text-white/45" role="status">Loading community feed…</p>
      ) : null}

      {error ? (
        <section className="zenith-card space-y-1.5 p-4" data-testid="feed-state" data-state="UNAVAILABLE">
          <p className="font-semibold text-white">Feed unavailable</p>
          <p className="text-sm text-white/55">{error}</p>
        </section>
      ) : null}

      {!loading && !error && visible.length === 0 ? (
        <section className="zenith-card space-y-1.5 p-4" data-testid="feed-state" data-state="EMPTY">
          <p className="font-semibold text-white">Your squad is quiet</p>
          <p className="text-sm text-white/55">
            Post a check-in to start the Feed. Training metrics live on Dashboard — never here.
          </p>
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

      {visible.map((post) => {
        const total = Object.values(post.reactions).reduce((acc, n) => acc + n, 0);
        const authorName = publicCommunityAuthorName({ requestedName: post.author.name });
        const avatar = publicCommunityAvatar(post.author.avatar);
        return (
          <article key={post.id} className="zenith-card space-y-2.5 overflow-hidden p-4 pb-1" data-testid="feed-post">
            <header className="flex items-center gap-3">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatar}
                  alt=""
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-white/15"
                />
              ) : (
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold text-white/70"
                  aria-hidden
                >
                  {authorName.slice(0, 1)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold text-white">{authorName}</p>
                <p className="truncate text-xs text-white/50">
                  {post.author.sport} · {post.ago}
                </p>
              </div>
              <span className="zenith-chip min-h-6 px-2.5 text-[10px] uppercase tracking-wide">{post.kind}</span>
            </header>
            <p className="line-clamp-3 text-base font-semibold leading-snug text-white">{post.text}</p>
            {post.highlight && !post.imageUrl ? (
              <div className="flex items-baseline gap-2">
                <span className="font-display text-[1.375rem] font-bold tabular-nums text-white">
                  {post.highlight.value}
                </span>
                <span className="text-xs text-white/50">{post.highlight.label}</span>
              </div>
            ) : null}
            {post.imageUrl ? (
              // Canva activity media slot: full-bleed inside the card, 16:10, cover crop, floor gradients.
              <div className="relative -mx-4 aspect-[19/10] overflow-hidden" data-testid="feed-post-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.imageUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-eos-carbon/80 via-transparent to-eos-carbon/80"
                  aria-hidden
                />
                {post.highlight ? (
                  <div className="absolute left-4 top-3 flex flex-col">
                    <span className="font-display text-[1.375rem] font-bold tabular-nums leading-tight text-white">
                      {post.highlight.value}
                    </span>
                    <span className="text-[11px] text-white/60">{post.highlight.label}</span>
                  </div>
                ) : null}
              </div>
            ) : null}
            <footer className="flex items-center gap-1.5 text-xs text-white/60">
              {["🔥", "💪", "👏"].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => void react(post.id, emoji)}
                  aria-label={`React ${emoji}, ${post.reactions[emoji] ?? 0}`}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 hover:text-white"
                >
                  <span aria-hidden>{emoji}</span>
                  <span className="tabular-nums">{post.reactions[emoji] ?? 0}</span>
                </button>
              ))}
              <span className="sr-only">{total} reactions</span>
              <span className="flex-1" />
              <button
                type="button"
                aria-expanded={Boolean(openComments[post.id])}
                aria-controls={`comments-${post.id}`}
                aria-label={`Comments (${post.comments})`}
                onClick={() => setOpenComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 hover:text-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                <span className="tabular-nums">{post.comments}</span>
              </button>
              <button
                type="button"
                aria-label="Share"
                className="flex size-11 items-center justify-center rounded-full hover:text-white"
                onClick={() => void share(post)}
              >
                <Share2 className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Report"
                className="flex size-11 items-center justify-center rounded-full hover:text-eos-alert"
                onClick={() => void report(post.id)}
              >
                <Flag className="h-4 w-4" aria-hidden />
              </button>
            </footer>
            <CommentsThread postId={post.id} open={Boolean(openComments[post.id])} />
          </article>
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
