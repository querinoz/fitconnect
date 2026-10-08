/**
 * Client for existing authenticated FitConnect routes.
 * Auth: the browser's HttpOnly FitConnect session cookie (fc-firebase-id), sent because the
 * extension has host permission for the FitConnect origin. The extension never reads, stores
 * or forwards the token itself, and the server needs no CORS change.
 */

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: "signed_out" | "offline" | "error"; status?: number };

export interface TodayWorkout {
  title: string | null;
  durationMin: number | null;
  load: "LOW" | "MODERATE" | "HIGH" | "UNKNOWN";
  readinessScore: number | null;
  identityComplete: boolean;
}

export interface PersonaReply {
  message: string;
}

/** A slow or hung server shows the offline card instead of a spinner forever. */
export const REQUEST_TIMEOUT_MS = 15000;

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

async function call<T>(fetcher: FetchLike, url: string, init: RequestInit, parse: (body: unknown) => T): Promise<ApiResult<T>> {
  let res: Response;
  try {
    res = await fetcher(url, {
      ...init,
      credentials: "include",
      signal: init.signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: { Accept: "application/json", ...(init.headers ?? {}) }
    });
  } catch {
    return { ok: false, reason: "offline" };
  }
  if (res.status === 401 || res.status === 403) return { ok: false, reason: "signed_out", status: res.status };
  if (res.status === 503) return { ok: false, reason: "offline", status: res.status };
  if (!res.ok) return { ok: false, reason: "error", status: res.status };
  try {
    return { ok: true, data: parse(await res.json()) };
  } catch {
    return { ok: false, reason: "error", status: res.status };
  }
}

const LOADS = new Set(["LOW", "MODERATE", "HIGH", "UNKNOWN"]);

export function parseToday(body: unknown): TodayWorkout {
  const b = (body ?? {}) as Record<string, any>;
  const card = (b.today ?? {}) as Record<string, any>;
  const session = (card.session ?? {}) as Record<string, any>;
  const title = session.explanation?.what ?? session.intent ?? null;
  const duration = typeof session.durationMin === "number" ? session.durationMin : null;
  return {
    title: typeof title === "string" && title.trim() ? title : null,
    durationMin: duration,
    load: LOADS.has(card.trainingLoadLabel) ? card.trainingLoadLabel : "UNKNOWN",
    readinessScore: typeof card.readinessScore === "number" ? card.readinessScore : null,
    identityComplete: b.identityComplete !== false
  };
}

export function parseUnread(body: unknown): number {
  const list = (body as { notifications?: Array<{ read?: boolean }> })?.notifications;
  if (!Array.isArray(list)) return 0;
  return list.filter((n) => n && n.read === false).length;
}

export function parsePersona(body: unknown): PersonaReply {
  const msg = (body as { message?: unknown })?.message;
  if (typeof msg !== "string") throw new Error("invalid persona reply");
  return { message: msg };
}

export function createApi(origin: string, fetcher: FetchLike = (i, init) => fetch(i, init)) {
  return {
    today: () => call(fetcher, `${origin}/api/v1/training/today`, { method: "GET" }, parseToday),
    unread: () => call(fetcher, `${origin}/api/v1/notifications`, { method: "GET" }, parseUnread),
    persona: (message: string, persona: "leo" | "maya") => {
      const text = message.trim().slice(0, 1000);
      return call(
        fetcher,
        `${origin}/api/persona/chat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, persona, mode: "online" })
        },
        parsePersona
      );
    }
  };
}

/** Badge text for the toolbar icon: empty when zero, "99+" when large. */
export function badgeText(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return "";
  return count > 99 ? "99+" : String(Math.floor(count));
}
