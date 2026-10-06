import { describe, expect, it } from "vitest";
import { computeReadiness } from "@/lib/readiness/compute";
import { getAthleteReadiness } from "@/lib/db/repository";
import { buildReadinessInput, SEED_ATHLETE_ID } from "../fixtures/domain";

describe("readiness domain integration", () => {
  it("does not invent a readiness snapshot for the seed athlete", async () => {
    const snapshot = await getAthleteReadiness(SEED_ATHLETE_ID);
    expect(snapshot).toBeNull();
  });

  it("should_compute_consistent_score_from_explicit_inputs", () => {
    const computed = computeReadiness(
      buildReadinessInput({
        hrvMs: 62,
        baselineHrvMs: 58,
        sleepHours: 7.5,
        sleepEfficiency: 88,
        strainScore: 28
      })
    );

    expect(computed.recoveryStatus).toMatch(/^(green|amber|red)$/);
    expect(computed.score).toBeGreaterThanOrEqual(0);
    expect(computed.score).toBeLessThanOrEqual(100);
  });

  it("should_preserve_recovery_status_invariant_for_a_critical_input", async () => {
    const snapshot = await getAthleteReadiness(SEED_ATHLETE_ID);
    const critical = computeReadiness(
      buildReadinessInput({
        hrvMs: 38,
        baselineHrvMs: 64,
        sleepHours: 4.2,
        sleepEfficiency: 55,
        strainScore: 92
      })
    );

    expect(critical.recoveryStatus).toBe("red");
    expect(critical.score).toBeGreaterThanOrEqual(0);
    expect(critical.score).toBeLessThanOrEqual(100);
    expect(snapshot).toBeNull();
  });
});
