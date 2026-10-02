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

export interface PersonaToolContext {
  userId: string;
  permissions: string[];
  mode: PersonaMode;
  signal?: AbortSignal;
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
