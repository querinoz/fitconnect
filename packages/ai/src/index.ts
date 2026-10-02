import type { ReadinessSnapshot, RecoveryStatus } from "@fitconnect/types";
import {
  evaluateAthleteState,
  evaluateReadiness as evaluateZenithReadinessCore,
  type AthleteStateInput,
} from "@fitconnect/zenith-core";

export type ReadinessInput = {
  athleteId: string;
  hrvSeries: number[];
  sleepHoursSeries: number[];
  trainingLoad7d: number;
  baselineHrv: number;
};

export type ReadinessGraphResult = Omit<ReadinessSnapshot, "score" | "hrvMs" | "sleepEfficiency"> & {
  score: number | null;
  hrvMs: number | null;
  sleepEfficiency: number | null;
  insufficientData: boolean;
  recommendation: string;
  source: "rules" | "llm";
  engineVersion?: string;
  readinessState?: string;
};

function avg(xs: number[]) {
  return xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0;
}

function statusFromZenithState(
  state: string,
  score: number | null
): RecoveryStatus {
  if (state === "OPTIMAL" || state === "GOOD") return "green";
  if (state === "MODERATE") return "amber";
  if (state === "LOW" || state === "CRITICAL") return "red";
  if (score == null) return "amber";
  if (score >= 75) return "green";
  if (score >= 55) return "amber";
  return "red";
}

/**
 * LangGraph-ready readiness evaluator.
 * Scoring is always deterministic via @fitconnect/zenith-core.
 * LLM path (when configured) may only rewrite explanation text — never scores.
 */
export async function evaluateReadinessGraph(
  input: ReadinessInput
): Promise<ReadinessGraphResult> {
  const hrvSeries = input.hrvSeries.filter((n) => Number.isFinite(n));
  const sleepHoursSeries = input.sleepHoursSeries.filter((n) => Number.isFinite(n));
  const recentHrv = avg(hrvSeries.slice(-3));
  const sleepAvg = avg(sleepHoursSeries.slice(-3));
  const hrvPresent = hrvSeries.length > 0;
  const sleepPresent = sleepHoursSeries.length > 0;
  if (!hrvPresent && !sleepPresent) {
    return {
      athleteId: input.athleteId,
      score: null,
      hrvMs: null,
      sleepHours: "insufficient",
      sleepEfficiency: null,
      recoveryStatus: "amber",
      capturedAt: new Date().toISOString(),
      insufficientData: true,
      recommendation:
        "Insufficient data — sync Health Connect or a wearable. We never invent HRV or sleep.",
      source: "rules",
      readinessState: "INSUFFICIENT"
    };
  }
  // Map 7d training load (AU) into 0–100 strain for the shared formula.
  const strainScore = Math.min(100, Math.round((input.trainingLoad7d / 4500) * 100));

  const engine = evaluateZenithReadinessCore({
    hrvMs: hrvPresent ? recentHrv : null,
    baselineHrvMs: input.baselineHrv,
    hrvHistory: hrvSeries,
    sleepHours: sleepPresent ? sleepAvg : null,
    sleepEfficiency: sleepPresent ? Math.round(Math.min(100, (sleepAvg / 8) * 100)) : null,
    strainScore,
    historyDays: 7,
  });

  const score = engine.score;
  const recoveryStatus = statusFromZenithState(engine.state, engine.score);

  let recommendation =
    engine.label ||
    "Insufficient data — sync wearable before training intensity advice.";
  if (engine.state === "MODERATE") {
    recommendation =
      "Reduce intensity 10–15% or swap intervals for Z2. (Zenith Core)";
  }
  if (engine.state === "LOW" || engine.state === "CRITICAL") {
    recommendation =
      "Recovery day — mobility, sleep, hydration focus. (Zenith Core)";
  }

  const useLlm = Boolean(process.env.OPENAI_API_KEY?.trim());
  if (useLlm && process.env.NODE_ENV === "development") {
    // LLM may only contextualize `recommendation` in a future provider — never mutate score.
  }

  return {
    athleteId: input.athleteId,
    score,
    hrvMs: hrvPresent ? Math.round(recentHrv) : null,
    sleepHours: sleepPresent ? `${sleepAvg.toFixed(1)}h` : "insufficient",
    sleepEfficiency: sleepPresent ? Math.round(Math.min(100, (sleepAvg / 8) * 100)) : null,
    recoveryStatus,
    capturedAt: new Date().toISOString(),
    insufficientData: false,
    recommendation,
    source: "rules",
    engineVersion: engine.engineVersion,
    readinessState: engine.state,
  };
}

/** @deprecated Use evaluateReadinessGraph — kept for callers expecting evaluateReadiness name. */
export async function evaluateReadiness(
  input: ReadinessInput
): Promise<ReadinessGraphResult> {
  return evaluateReadinessGraph(input);
}

export function buildAthletePerformanceState(input: AthleteStateInput) {
  return evaluateAthleteState(input);
}

export {
  evaluateAthleteState,
  evaluateZenithReadinessCore as evaluateZenithReadiness,
};

export {
  orchestrateZenith,
  resolveLlmRoute
} from "./orchestrator";
export type {
  ZenithOrchestratorInput,
  ZenithOrchestratorResult,
  ZenithSpecialist,
  LlmRoute
} from "./orchestrator";
export { resolveLlmProvider } from "./llm-provider";
export type { LLMProvider } from "./llm-provider";

// Persona AI Subsystem
export * from "./persona/types";
export * from "./persona/tools";
export * from "./persona/permissions";
export * from "./persona/memory";
export * from "./persona/safety";
export * from "./persona/voice";
export * from "./persona/orchestrator";

