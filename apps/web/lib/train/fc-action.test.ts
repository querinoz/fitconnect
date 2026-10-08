import { describe, expect, it } from "vitest";
import { filterPlans } from "./catalog";
import { fcActionCommands, parseFcAction, stripFcAction } from "./fc-action";
import { IDLE_SNAPSHOT, reduceTrain } from "./machine";
import type { TrainSnapshot } from "./types";

const planId = filterPlans({
  sport: "all",
  difficulty: "all",
  location: "all",
  equipment: "all",
  trainingType: "all"
})[0]!.id;

function apply(snapshot: TrainSnapshot, action: "start" | "pause", fallbackPlanId: string | null = planId) {
  return fcActionCommands(action, snapshot, { nowMs: 1_000, sessionId: "s1", fallbackPlanId }).reduce(
    reduceTrain,
    snapshot
  );
}

describe("fc_action from the desktop app / extension", () => {
  it("parses only start and pause", () => {
    expect(parseFcAction("?fc_action=start")).toBe("start");
    expect(parseFcAction("?sport=run&fc_action=PAUSE")).toBe("pause");
    expect(parseFcAction("?fc_action=delete")).toBeNull();
    expect(parseFcAction("")).toBeNull();
  });

  it("start from idle previews and starts the fallback plan", () => {
    const next = apply({ ...IDLE_SNAPSHOT }, "start");
    expect(["active", "warmup"]).toContain(next.phase);
    expect(next.planId).toBe(planId);
    expect(next.sessionId).toBe("s1");
    expect(next.lastError).toBeNull();
  });

  it("start without a fallback plan does nothing on idle", () => {
    expect(apply({ ...IDLE_SNAPSHOT }, "start", null)).toEqual(IDLE_SNAPSHOT);
  });

  it("pause pauses a running session and start resumes it", () => {
    const running = apply({ ...IDLE_SNAPSHOT }, "start");
    const paused = apply(running, "pause");
    expect(paused.phase).toBe("paused");
    const resumed = apply(paused, "start");
    expect(resumed.phase).toBe(running.phase);
    expect(resumed.sessionId).toBe("s1");
  });

  it("start on a previewed plan starts it; pause on idle is a no-op", () => {
    const prep = reduceTrain({ ...IDLE_SNAPSHOT }, { type: "select_plan", planId });
    expect(apply(prep, "start").phase).not.toBe("prep");
    expect(fcActionCommands("pause", { ...IDLE_SNAPSHOT }, { nowMs: 0, sessionId: "x" })).toEqual([]);
  });

  it("strips fc_action and keeps the rest of the URL", () => {
    expect(stripFcAction("/train?fc_action=start")).toBe("/train");
    expect(stripFcAction("/train?sport=martial_arts&fc_action=pause#live")).toBe("/train?sport=martial_arts#live");
  });
});
