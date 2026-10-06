/**
 * FitConnect Persona AI — Typed Tool Registry
 * Tools return AVAILABLE only when a server-side source produced the value.
 */

import type {
  PersonaToolDefinition,
  DataFreshness,
  CapabilityStatus,
  HonestDataStatus,
  PersonaMeasured
} from "@fitconnect/types";

export function formatMetric(
  value: number | null | undefined,
  unavailableMessage: string
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return unavailableMessage;
  }
  return String(value);
}

function measured<T>(
  reading: PersonaMeasured<T>,
  body: Record<string, unknown>
): Record<string, unknown> {
  return {
    status: "AVAILABLE" satisfies HonestDataStatus,
    ...body,
    source: reading.source,
    freshness: reading.freshness,
    timestamp: reading.observedAt,
    provenance: {
      real: true,
      source: reading.source,
      freshness: reading.freshness,
      observedAt: reading.observedAt
    }
  };
}

function unavailable(
  status: Exclude<HonestDataStatus, "AVAILABLE">,
  extra: Record<string, unknown> = {}
) {
  return { status, ...extra };
}

// ─── FITNESS TOOLS ────────────────────────────────────────────────────────────

export const getCurrentWorkout: PersonaToolDefinition = {
  name: "fitness.getCurrentWorkout",
  description: "Returns active workout session data if a connected source reports one.",
  requires: ["HEALTH"],
  execute: async (_input, context) => {
    if (!context.permissions.includes("HEALTH")) {
      return { status: "PERMISSION_REQUIRED", workout: null };
    }
    const reading = await context.sources?.activeWorkout?.(context.userId);
    if (!reading) {
      return unavailable("NOT_CONNECTED", { workout: null });
    }
    return measured(reading, {
      workout: {
        id: reading.value.id,
        sport: reading.value.sport,
        elapsedSeconds: reading.value.elapsedSeconds,
        freshness: reading.freshness
      }
    });
  }
};

export const getCalories: PersonaToolDefinition = {
  name: "fitness.getCalories",
  description: "Returns active calories from a connected wearable or health source.",
  requires: ["HEALTH"],
  execute: async (_input, context) => {
    if (!context.permissions.includes("HEALTH")) {
      return { status: "PERMISSION_REQUIRED", calories: null, unit: "kcal" };
    }
    const reading = await context.sources?.calories?.(context.userId);
    if (!reading || !Number.isFinite(reading.value)) {
      return unavailable("NOT_CONNECTED", { calories: null, unit: "kcal" });
    }
    return measured(reading, { calories: reading.value, unit: "kcal" });
  }
};

export const predictWorkoutTarget: PersonaToolDefinition = {
  name: "fitness.predictWorkoutTarget",
  description: "Projects a calorie range only from a measured current total and a measured rate.",
  requires: ["HEALTH"],
  execute: async (
    input: { currentCalories?: number; rateKcalPerMin?: number; remainingMinutes?: number },
    context
  ) => {
    if (!context.permissions.includes("HEALTH")) {
      return { status: "PERMISSION_REQUIRED" };
    }
    const current = input.currentCalories;
    const rate = input.rateKcalPerMin;
    const remaining = input.remainingMinutes;
    if (
      current == null ||
      rate == null ||
      remaining == null ||
      !Number.isFinite(current) ||
      !Number.isFinite(rate) ||
      !Number.isFinite(remaining)
    ) {
      return unavailable("NOT_AVAILABLE", { projection: null });
    }
    const projectedMin = Math.round(current + rate * remaining * 0.95);
    const projectedMax = Math.round(current + rate * remaining * 1.05);
    return {
      status: "AVAILABLE",
      projection: {
        min: projectedMin,
        max: projectedMax,
        unit: "kcal",
        confidence: null,
        assumptions: "Projection uses only the measured total and rate passed in. Confidence is UNKNOWN."
      },
      provenance: {
        real: true,
        source: "measured-inputs",
        freshness: "LIVE" as DataFreshness,
        observedAt: new Date().toISOString()
      }
    };
  }
};

export const getHeartRate: PersonaToolDefinition = {
  name: "fitness.getHeartRate",
  description: "Returns heart rate from a connected monitor.",
  requires: ["HEALTH"],
  execute: async (_input, context) => {
    if (!context.permissions.includes("HEALTH")) {
      return { status: "PERMISSION_REQUIRED", bpm: null };
    }
    const reading = await context.sources?.heartRate?.(context.userId);
    if (!reading || !Number.isFinite(reading.value.bpm)) {
      return unavailable("NOT_CONNECTED", { bpm: null });
    }
    return measured(reading, { bpm: reading.value.bpm, zone: reading.value.zone ?? null });
  }
};

export const getRecovery: PersonaToolDefinition = {
  name: "fitness.getRecovery",
  description: "Returns readiness and recovery only when a source supplied them.",
  requires: ["HEALTH"],
  execute: async (_input, context) => {
    if (!context.permissions.includes("HEALTH")) {
      return { status: "PERMISSION_REQUIRED" };
    }
    const reading = await context.sources?.recovery?.(context.userId);
    if (!reading || !Number.isFinite(reading.value.readinessScore)) {
      return unavailable("NOT_CONNECTED", {
        readinessScore: null,
        hrvMs: null,
        sleepHours: null
      });
    }
    return measured(reading, {
      readinessScore: reading.value.readinessScore,
      recoveryStatus: reading.value.recoveryStatus ?? null,
      hrvMs: reading.value.hrvMs ?? null,
      sleepHours: reading.value.sleepHours ?? null
    });
  }
};

export const getSleep: PersonaToolDefinition = {
  name: "fitness.getSleep",
  description: "Returns sleep only when a source supplied it.",
  requires: ["HEALTH"],
  execute: async (_input, context) => {
    if (!context.permissions.includes("HEALTH")) {
      return { status: "PERMISSION_REQUIRED" };
    }
    const reading = await context.sources?.sleep?.(context.userId);
    if (!reading || !Number.isFinite(reading.value.durationHours)) {
      return unavailable("NOT_CONNECTED", { durationHours: null });
    }
    return measured(reading, {
      durationHours: reading.value.durationHours,
      efficiencyPercent: reading.value.efficiencyPercent ?? null,
      deepSleepMinutes: reading.value.deepSleepMinutes ?? null,
      remSleepMinutes: reading.value.remSleepMinutes ?? null
    });
  }
};

// ─── NUTRITION TOOLS ──────────────────────────────────────────────────────────

export const getNutritionPlan: PersonaToolDefinition = {
  name: "nutrition.getPlan",
  description: "Returns the athlete nutrition plan when one is stored.",
  requires: [],
  execute: async (_input, context) => {
    const reading = await context.sources?.nutritionPlan?.(context.userId);
    if (!reading) {
      return unavailable("NOT_CONFIGURED", { plan: null });
    }
    return measured(reading, { plan: reading.value });
  }
};

export const getPostWorkoutMeal: PersonaToolDefinition = {
  name: "nutrition.getPostWorkoutMeal",
  description: "Does not invent a meal plan or a training load.",
  requires: [],
  execute: async (_input, context) => {
    const reading = await context.sources?.nutritionPlan?.(context.userId);
    if (!reading) {
      return unavailable("NOT_CONFIGURED", {
        recommendation: null,
        reason: "No stored nutrition plan and no measured training load."
      });
    }
    return measured(reading, {
      recommendation: null,
      plan: reading.value
    });
  }
};

// ─── SPOTS TOOLS ──────────────────────────────────────────────────────────────

export const searchSpots: PersonaToolDefinition = {
  name: "spots.search",
  description: "Searches training spots from a real spots source.",
  requires: ["LOCATION"],
  execute: async (input: { sport?: string }, context) => {
    if (!context.permissions.includes("LOCATION")) {
      return unavailable("NOT_AVAILABLE", { spots: [], reason: "PERMISSION_REQUIRED" });
    }
    const reading = await context.sources?.spots?.(context.userId, { sport: input.sport });
    if (!reading) {
      return unavailable("NOT_CONNECTED", { spots: [] });
    }
    return measured(reading, { spots: reading.value });
  }
};

export const getSpotConditions: PersonaToolDefinition = {
  name: "weather.getSpotConditions",
  description: "Returns weather only from a configured provider.",
  requires: ["INTERNET"],
  onlineOnly: true,
  execute: async (input: { spotId?: string; spotName?: string }, context) => {
    if (context.mode === "offline") {
      return {
        status: "NOT_AVAILABLE",
        message: "Estou sem Internet agora, então não consigo verificar o clima."
      };
    }
    const reading = await context.sources?.weather?.(context.userId, {
      spotName: input.spotName
    });
    if (!reading) {
      return unavailable("PROVIDER_DEPENDENT", { conditions: null });
    }
    return measured(reading, {
      conditions: {
        ...reading.value,
        freshness: reading.freshness,
        source: reading.source,
        timestamp: reading.observedAt
      }
    });
  }
};

// ─── TRANSPORT TOOLS ──────────────────────────────────────────────────────────

export const getTransportRoutes: PersonaToolDefinition = {
  name: "transport.getRoutes",
  description: "Returns routes only from a configured transport provider.",
  requires: ["LOCATION", "INTERNET"],
  onlineOnly: true,
  execute: async (input: { destination: string }, context) => {
    if (context.mode === "offline") {
      return {
        status: "NOT_AVAILABLE",
        message: "Rotas de transporte requerem conexão com a Internet."
      };
    }
    if (!context.permissions.includes("LOCATION")) {
      return unavailable("NOT_AVAILABLE", { routes: [], reason: "PERMISSION_REQUIRED" });
    }
    const reading = await context.sources?.transport?.(context.userId, {
      destination: input.destination
    });
    if (!reading) {
      return unavailable("PROVIDER_DEPENDENT", { routes: [] });
    }
    return measured(reading, { routes: reading.value });
  }
};

// ─── DEVICE TOOLS ─────────────────────────────────────────────────────────────

export const getConnectedDevices: PersonaToolDefinition = {
  name: "devices.getConnectedDevices",
  description: "Lists devices reported by a real device source.",
  requires: ["BLUETOOTH"],
  execute: async (_input, context) => {
    if (!context.permissions.includes("BLUETOOTH")) {
      return unavailable("NOT_CONNECTED", { devices: [], reason: "PERMISSION_REQUIRED" });
    }
    const reading = await context.sources?.devices?.(context.userId);
    if (!reading) {
      return unavailable("NOT_CONNECTED", { devices: [] });
    }
    return measured(reading, {
      devices: reading.value.map((device) => ({
        ...device,
        status: "AVAILABLE" as CapabilityStatus
      }))
    });
  }
};

// ─── CAMERA & VIDEO TOOLS ─────────────────────────────────────────────────────

export const startRecording: PersonaToolDefinition = {
  name: "camera.startRecording",
  description: "Requests training video mode. Does not claim a recording started.",
  requires: ["CAMERA"],
  requiresConfirmation: true,
  sensitivity: "HIGH",
  execute: async (_input, context) => {
    if (!context.permissions.includes("CAMERA")) {
      return { status: "PERMISSION_REQUIRED", recording: false };
    }
    return unavailable("DEVICE_DEPENDENT", {
      recording: false,
      mode: "TRAINING_VIDEO_MODE"
    });
  }
};

export const stopRecording: PersonaToolDefinition = {
  name: "camera.stopRecording",
  description: "Stops a recording only when a device session exists.",
  requires: ["CAMERA"],
  execute: async () => {
    return unavailable("NOT_AVAILABLE", { recording: false, savedAssetId: null });
  }
};

// ─── SAFETY & SOS TOOLS ───────────────────────────────────────────────────────

export const activateSOS: PersonaToolDefinition = {
  name: "safety.activateSOS",
  description: "Resolves a public emergency number only when country and permission are known. Does not dial.",
  requires: ["LOCATION"],
  requiresConfirmation: true,
  sensitivity: "HIGH",
  execute: async (
    input: { emergencyNumber?: string | null; countryCode?: string | null; permitted?: boolean }
  ) => {
    if (!input.permitted || !input.emergencyNumber) {
      return unavailable("NOT_CONFIGURED", {
        engineTriggered: false,
        emergencyNumber: null,
        called: false
      });
    }
    return {
      status: "AVAILABLE",
      engineTriggered: false,
      called: false,
      emergencyNumber: input.emergencyNumber,
      countryCode: input.countryCode ?? null,
      provenance: {
        real: true,
        source: "public-emergency-directory",
        freshness: "UNKNOWN" as DataFreshness,
        observedAt: new Date().toISOString()
      }
    };
  }
};

// ─── ALL TOOLS REGISTRY ───────────────────────────────────────────────────────

export const ALL_PERSONA_TOOLS: PersonaToolDefinition[] = [
  getCurrentWorkout,
  getCalories,
  predictWorkoutTarget,
  getHeartRate,
  getRecovery,
  getSleep,
  getNutritionPlan,
  getPostWorkoutMeal,
  searchSpots,
  getSpotConditions,
  getTransportRoutes,
  getConnectedDevices,
  startRecording,
  stopRecording,
  activateSOS
];

export class PersonaToolRegistry {
  private tools: Map<string, PersonaToolDefinition> = new Map();

  constructor() {
    for (const tool of ALL_PERSONA_TOOLS) {
      this.tools.set(tool.name, tool);
    }
  }

  get(name: string): PersonaToolDefinition | undefined {
    return this.tools.get(name);
  }

  getAll(): PersonaToolDefinition[] {
    return Array.from(this.tools.values());
  }

  authorize({
    toolName,
    permissions,
    mode
  }: {
    toolName: string;
    permissions: string[];
    mode: import("@fitconnect/types").PersonaMode;
  }): { authorized: boolean; reason?: string } {
    const tool = this.tools.get(toolName);
    if (!tool) {
      return { authorized: false, reason: "Tool not found" };
    }

    if (mode === "offline" && tool.onlineOnly) {
      return { authorized: false, reason: "NOT_AVAILABLE_OFFLINE" };
    }

    for (const req of tool.requires) {
      if (!permissions.includes(req)) {
        return { authorized: false, reason: `PERMISSION_REQUIRED: ${req}` };
      }
    }

    return { authorized: true };
  }
}

export function toolResultIsMeasured(result: unknown): boolean {
  if (!result || typeof result !== "object") return false;
  const row = result as { status?: string; provenance?: { real?: boolean } };
  return row.status === "AVAILABLE" && row.provenance?.real === true;
}

export function responseIsGrounded(
  toolResults: Array<{ status: string; result: unknown }>
): boolean {
  if (toolResults.length === 0) return false;
  return toolResults.every(
    (entry) => entry.status === "SUCCESS" && toolResultIsMeasured(entry.result)
  );
}
