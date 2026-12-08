import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import {
  createCommunityPost,
  listCommunityPosts
} from "@/lib/community/server-posts";
import {
  createCommunityPostInSupabase,
  listCommunityPostsFromSupabase
} from "@/lib/community/supabase-repository";
import type { CommunityPost } from "@/lib/data";
import { assertCommunityPostProviderAllowed } from "@/lib/community/community-social-policy";
import { publicCommunityAuthorName, publicCommunityAvatar } from "@/lib/community/public-author";
import { persistenceReady, isMemoryPersistence } from "@/lib/persistence/config";
import { isDemoFlagOn } from "@/lib/env/demo-production-guard.mjs";
import { enforceRateLimit } from "@/lib/security/rate-limit";

/**
 * LOCAL_DEMO without a real access token cannot write Supabase RLS rows.
 * Keep list + create on the in-process store so demo posts are visible (TD-06).
 */
function demoSocialMemory(auth?: { demo: boolean; accessToken: string | null }): boolean {
  if (isMemoryPersistence()) return true;
  if (auth) return auth.demo && !auth.accessToken;
  return isDemoFlagOn();
}

export async function GET() {
  if (!persistenceReady()) {
    return NextResponse.json({ error: "persistence_not_configured" }, { status: 503 });
  }

  if (demoSocialMemory()) {
    const posts = listCommunityPosts();
    return NextResponse.json({ posts, source: "memory" });
  }

  const posts = await listCommunityPostsFromSupabase();
  return NextResponse.json({ posts, source: "supabase" });
}

export async function POST(request: Request) {
  const limited = await enforceRateLimit(request, "social");
  if (limited) return limited;
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  if (!persistenceReady()) {
    return NextResponse.json({ error: "persistence_not_configured" }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as {
    text?: string;
    kind?: CommunityPost["kind"];
    author?: CommunityPost["author"];
    provider?: string;
    providerId?: string;
  } | null;

  if (!body?.text?.trim()) {
    return NextResponse.json({ error: "text required" }, { status: 400 });
  }

  const requestedProvider = body.provider ?? body.providerId;
  if (requestedProvider && !assertCommunityPostProviderAllowed(requestedProvider)) {
    return NextResponse.json({ error: "strava_never_social" }, { status: 400 });
  }

  const authorName = publicCommunityAuthorName({
    requestedName: body.author?.name,
    demo: auth.demo
  });
  const authorAvatar = publicCommunityAvatar(body.author?.avatar);
  const sport = body.author?.sport ?? "Running";

  if (demoSocialMemory(auth)) {
    const post = createCommunityPost({
      id: `c-user-${Date.now()}`,
      author: {
        name: authorName,
        avatar: authorAvatar,
        sport: sport as CommunityPost["author"]["sport"]
      },
      kind: body.kind ?? "Check-in",
      text: body.text.trim()
    });
    return NextResponse.json({ post, source: "memory" }, { status: 201 });
  }

  if (!auth.accessToken) {
    return NextResponse.json({ error: "token_required" }, { status: 401 });
  }

  const post = await createCommunityPostInSupabase(
    {
      text: body.text.trim(),
      kind: body.kind ?? "Check-in",
      authorName,
      authorAvatar,
      sport
    },
    auth.user.id,
    auth.accessToken
  );

  if (!post) {
    return NextResponse.json({ error: "create_failed" }, { status: 403 });
  }

  return NextResponse.json({ post, source: "supabase" }, { status: 201 });
}
