import type { TrainCommand, TrainSnapshot } from "./types";

/**
 * `?fc_action=start|pause` is sent by the FitConnect desktop app and Chrome extension
 * when they open /train. It acts once on the current session and is then stripped.
 */
export type FcAction = "start" | "pause";

export const FC_ACTION_PARAM = "fc_action";

export function parseFcAction(search: string | URLSearchParams | null | undefined): FcAction | null {
  if (!search) return null;
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const raw = params.get(FC_ACTION_PARAM)?.trim().toLowerCase();
  return raw === "start" || raw === "pause" ? raw : null;
}

/**
 * Commands that apply the action to the current snapshot.
 * start: resume a paused/interrupted session, start the previewed one, or preview + start
 *        the fallback plan when nothing is selected. A live session is left as is.
 * pause: pause a running timer phase; anything else is a no-op.
 */
export function fcActionCommands(
  action: FcAction,
  snapshot: TrainSnapshot,
  opts: { nowMs: number; sessionId: string; fallbackPlanId?: string | null }
): TrainCommand[] {
  const startCmd: TrainCommand = { type: "start", nowMs: opts.nowMs, sessionId: opts.sessionId };
  if (action === "pause") {
    return snapshot.phase === "active" || snapshot.phase === "warmup" || snapshot.phase === "rest"
      ? [{ type: "pause" }]
      : [];
  }
  switch (snapshot.phase) {
    case "paused":
    case "interrupted":
      return [{ type: "resume" }];
    case "prep":
      return snapshot.planId ? [startCmd] : [];
    case "idle":
    case "complete":
      return opts.fallbackPlanId ? [{ type: "select_plan", planId: opts.fallbackPlanId }, startCmd] : [];
    default:
      return [];
  }
}

/** Same URL without `fc_action` (path, other params and hash kept). */
export function stripFcAction(href: string): string {
  const url = new URL(href, "http://local.invalid");
  url.searchParams.delete(FC_ACTION_PARAM);
  const search = url.searchParams.toString();
  return `${url.pathname}${search ? `?${search}` : ""}${url.hash}`;
}
