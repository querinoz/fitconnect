import { describe, expect, it } from "vitest";
import { isMissingRelationError } from "./canonical-snapshot";
import { recalcReadinessFromActivitiesOn } from "./recalc-from-activities";
import type { listStravaActivities } from "@/lib/integrations/strava/repository";

const listNone = (async () => []) as unknown as typeof listStravaActivities;

function client(rows: unknown[], inserts: number[]) {
  return {
    $queryRaw: async () => rows,
    $executeRaw: async () => {
      inserts.push(1);
      return 1;
    }
  } as unknown as Parameters<typeof recalcReadinessFromActivitiesOn>[0];
}

describe("recalcReadinessFromActivitiesOn", () => {
  it("returns null when production has no canonical snapshot", async () => {
    const inserts: number[] = [];
    const score = await recalcReadinessFromActivitiesOn(client([], inserts), "athlete-1", listNone);
    expect(score).toBeNull();
    expect(inserts).toHaveLength(0);
  });

  it("recomputes from readiness_snapshots and writes a new snapshot", async () => {
    const inserts: number[] = [];
    const score = await recalcReadinessFromActivitiesOn(
      client(
        [
          {
            score: 50,
            hrv_ms: 62,
            sleep_hours: "7.5",
            sleep_efficiency: 88,
            strain_score: 10,
            recovery_status: "amber",
            captured_at: new Date("2026-10-01T00:00:00.000Z")
          }
        ],
        inserts
      ),
      "athlete-1",
      (async () => [{ movingTimeSec: 1800 }]) as unknown as typeof listStravaActivities
    );
    expect(score?.score).toBeGreaterThanOrEqual(0);
    expect(score?.score).toBeLessThanOrEqual(100);
    expect(inserts).toEqual([1]);
  });

  it("does not invent biometrics when hrv is missing", async () => {
    const inserts: number[] = [];
    const score = await recalcReadinessFromActivitiesOn(
      client(
        [
          {
            score: 40,
            hrv_ms: null,
            sleep_hours: 7,
            sleep_efficiency: 80,
            strain_score: null,
            recovery_status: "amber",
            captured_at: null
          }
        ],
        inserts
      ),
      "athlete-1",
      listNone
    );
    expect(score).toBeNull();
    expect(inserts).toHaveLength(0);
  });
});

describe("isMissingRelationError", () => {
  it("recognizes a missing Prisma table without treating every failure as empty", () => {
    expect(isMissingRelationError({ code: "P2021" })).toBe(true);
    expect(isMissingRelationError({ code: "P2010", meta: { code: "42P01" } })).toBe(true);
    expect(isMissingRelationError({ code: "P1001" })).toBe(false);
  });
});
