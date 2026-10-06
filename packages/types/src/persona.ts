/**
 * FitConnect Persona AI — Leo & Maya
 * Canonical domain types and interfaces.
 */

export type PersonaName = "leo" | "maya";

export type PersonaTone =
  | "friendly"
  | "coach"
  | "technical"
  | "energetic"
  | "calm";

export type PersonaMode = "online" | "offline" | "hybrid";

export type DataFreshness = "LIVE" | "RECENT" | "STALE" | "UNKNOWN";

export type CapabilityStatus =
  | "AVAILABLE"
  | "PARTIAL"
  | "DEVICE_DEPENDENT"
  | "PROVIDER_DEPENDENT"
  | "PERMISSION_REQUIRED"
  | "NOT_CONNECTED"
  | "NOT_AVAILABLE"
  | "NOT_SUPPORTED"
  | "STALE"
  | "ERROR"
  | "UNKNOWN";

export type PersonaOrbState =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "tool"
  | "offline"
  | "sos";

export type PermissionCategory =
  | "LOCATION"
  | "CAMERA"
  | "MICROPHONE"
  | "HEALTH"
  | "CONTACTS"
  | "CALENDAR"
  | "INTERNET"
  | "NOTIFICATIONS"
  | "BLUETOOTH";

export type PermissionStatus =
  | "NOT_REQUESTED"
  | "REQUESTED"
  | "GRANTED"
  | "PARTIALLY_GRANTED"
  | "DENIED"
  | "RESTRICTED"
  | "UNAVAILABLE";

export interface PermissionState {
  permission: PermissionCategory | string;
  status: PermissionStatus;
  grantedAt?: string;
  updatedAt?: string;
}

export interface PersonaProfile {
  userId: string;
  name: PersonaName;
  tone: PersonaTone;
  language: "pt-BR" | "pt-PT" | "en";
  voiceId?: string;
  proactiveEnabled: boolean;
  memoryEnabled: boolean;
}

export interface DeviceContext {
  id: string;
  manufacturer: string;
  model: string;
  platform: string;
  status: CapabilityStatus;
  lastSyncAt?: string;
  batteryLevel?: number;
  capabilities?: string[];
}

export interface PersonaMemory {
  id: string;
  userId: string;
  category: string;
  content: string;
  confidence: number;
  sensitivity: "NORMAL" | "SENSITIVE";
  source: string;
  createdAt: string;
  updatedAt: string;
  lastUsedAt?: string;
  consentGiven?: boolean;
  expiresAt?: string;
}

export interface PersonaContext {
  profile: PersonaProfile;
  currentTime: string;
  timezone: string;
  workout?: {
    id: string;
    sport: string;
    elapsedSeconds: number;
    calories?: number;
    heartRate?: number;
    targetCalories?: number;
    freshness: DataFreshness;
    source?: string;
  };
  recovery?: {
    readiness?: number;
    sleepHours?: number;
    hrvMs?: number;
    freshness: DataFreshness;
    source?: string;
  };
  location?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    region?: string;
    freshness: DataFreshness;
  };
  connectedDevices: DeviceContext[];
  memories: PersonaMemory[];
  permissions: PermissionState[];
}

/** Honest availability for a measurement. AVAILABLE only with real provenance. */
export type HonestDataStatus =
  | "AVAILABLE"
  | "MISSING"
  | "UNAVAILABLE"
  | "NOT_CONNECTED"
  | "NOT_CONFIGURED"
  | "NOT_AVAILABLE"
  | "UNKNOWN"
  | "PROVIDER_DEPENDENT"
  | "DEVICE_DEPENDENT";

/** A value returned by a real adapter. Absence is null, never a stand-in number. */
export interface PersonaMeasured<T> {
  value: T;
  source: string;
  freshness: DataFreshness;
  observedAt: string;
}

/**
 * Server-side sources the Persona tools may read.
 * A missing method or a null result is not a measurement.
 */
export interface PersonaSourcePort {
  activeWorkout?: (
    userId: string
  ) => Promise<PersonaMeasured<{ id: string; sport: string; elapsedSeconds: number }> | null>;
  calories?: (userId: string) => Promise<PersonaMeasured<number> | null>;
  heartRate?: (
    userId: string
  ) => Promise<PersonaMeasured<{ bpm: number; zone?: string }> | null>;
  recovery?: (
    userId: string
  ) => Promise<
    PersonaMeasured<{
      readinessScore: number;
      hrvMs?: number;
      sleepHours?: number;
      recoveryStatus?: string;
    }> | null
  >;
  sleep?: (
    userId: string
  ) => Promise<
    PersonaMeasured<{
      durationHours: number;
      efficiencyPercent?: number;
      deepSleepMinutes?: number;
      remSleepMinutes?: number;
    }> | null
  >;
  nutritionPlan?: (
    userId: string
  ) => Promise<
    PersonaMeasured<{
      calorieTarget: number;
      proteinGrams: number;
      carbGrams: number;
      fatGrams: number;
      dietPattern?: string;
    }> | null
  >;
  spots?: (
    userId: string,
    query: { sport?: string }
  ) => Promise<
    PersonaMeasured<
      Array<{
        id: string;
        name: string;
        sport: string;
        spotKind?: string;
        distanceKm?: number;
        surface?: string;
        bestTime?: string;
      }>
    > | null
  >;
  weather?: (
    userId: string,
    query: { spotName?: string }
  ) => Promise<
    PersonaMeasured<{
      spot: string;
      temperatureC: number;
      humidity: number;
      windKmh: number;
      rainProbability: number;
      uvIndex?: number;
      sportRecommendation?: string;
    }> | null
  >;
  transport?: (
    userId: string,
    query: { destination: string }
  ) => Promise<
    PersonaMeasured<
      Array<{
        mode: string;
        durationMin: number;
        distanceKm?: number;
        description?: string;
        departureTime?: string;
      }>
    > | null
  >;
  devices?: (
    userId: string
  ) => Promise<
    PersonaMeasured<
      Array<{
        id: string;
        manufacturer: string;
        model: string;
        platform: string;
        batteryLevel?: number;
        lastSyncAt?: string;
      }>
    > | null
  >;
  /** ISO 3166-1 alpha-2 from a stored profile. Never inferred from language. */
  countryCode?: (userId: string) => Promise<string | null>;
}

export interface PersonaToolContext {
  userId: string;
  permissions: string[];
  mode: PersonaMode;
  signal?: AbortSignal;
  sources?: PersonaSourcePort;
}


export interface PersonaToolDefinition<TInput = Record<string, unknown>, TOutput = unknown> {
  name: string;
  description: string;
  requires: string[];
  onlineOnly?: boolean;
  requiresConfirmation?: boolean;
  sensitivity?: "LOW" | "MEDIUM" | "HIGH";
  execute(input: TInput, context: PersonaToolContext): Promise<TOutput>;
}

export type SOSState =
  | "IDLE"
  | "POSSIBLE_EMERGENCY"
  | "CONFIRMATION"
  | "COUNTDOWN"
  | "CALLING"
  | "HELP_REQUESTED"
  | "CANCELLED"
  | "RESOLVED";

export interface SOSSignal {
  id: string;
  source: "MANUAL_USER" | "FALL_DETECTION" | "VERBAL_TRIGGER" | "HIGH_RISK_SENSOR";
  triggeredAt: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  };
  emergencyNumber: string;
  userNotified: boolean;
}

export type TrainingVideoState =
  | "IDLE"
  | "STARTING"
  | "RECORDING"
  | "PAUSED"
  | "STOPPED"
  | "ANALYZING"
  | "SAVED";

export interface VoiceProfile {
  id: string;
  persona: PersonaName;
  gender: "male" | "female";
  tone: PersonaTone;
  provider: "elevenlabs" | "azure" | "native" | "piper";
  voiceId: string;
  locale: string;
  name: string;
}

export interface PersonaMessage {
  id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  timestamp: string;
  toolCalls?: Array<{
    name: string;
    arguments: Record<string, unknown>;
    result?: unknown;
    status: "SUCCESS" | "FAILED" | "DENIED";
  }>;
  audioUrl?: string;
  offlineGenerated?: boolean;
  freshness?: DataFreshness;
}
