/**
 * FitConnect Persona AI — Subsystem Types
 */

import type {
  PersonaName,
  PersonaTone,
  PersonaMode,
  DataFreshness,
  CapabilityStatus,
  PersonaOrbState,
  PermissionCategory,
  PermissionStatus,
  PermissionState,
  PersonaProfile,
  DeviceContext,
  PersonaMemory,
  PersonaContext,
  PersonaToolContext,
  PersonaToolDefinition,
  SOSState,
  SOSSignal,
  TrainingVideoState,
  VoiceProfile,
  PersonaMessage
} from "@fitconnect/types";

export type {
  PersonaName,
  PersonaTone,
  PersonaMode,
  DataFreshness,
  CapabilityStatus,
  PersonaOrbState,
  PermissionCategory,
  PermissionStatus,
  PermissionState,
  PersonaProfile,
  DeviceContext,
  PersonaMemory,
  PersonaContext,
  PersonaToolContext,
  PersonaToolDefinition,
  SOSState,
  SOSSignal,
  TrainingVideoState,
  VoiceProfile,
  PersonaMessage
};

export interface PersonaInput {
  userId: string;
  message: string;
  mode?: PersonaMode;
  personaName?: PersonaName;
  signal?: AbortSignal;
  clientContext?: Partial<PersonaContext>;
}

export interface PersonaResponse {
  message: string;
  persona: PersonaName;
  tone: PersonaTone;
  mode: PersonaMode;
  grounded: boolean;
  toolResults: Array<{
    tool: string;
    result: unknown;
    status: "SUCCESS" | "FAILED" | "DENIED" | "OFFLINE_BLOCKED";
  }>;
  audioUrl?: string;
  requiresActionConfirmation?: {
    actionType: string;
    description: string;
    payload: Record<string, unknown>;
  };
  metrics?: {
    calories?: number;
    heartRate?: number;
    readiness?: number;
    freshness: DataFreshness;
  };
  safetyStatus?: {
    flagged: boolean;
    triggeredSos: boolean;
    reason?: string;
    emergencyNumber?: string | null;
    status?: string;
  };
}

export interface AIProviderPort {
  id: string;
  generateResponse(params: {
    systemPrompt: string;
    messages: Array<{ role: "user" | "assistant" | "system" | "tool"; content: string }>;
    temperature?: number;
    tools?: PersonaToolDefinition[];
  }): Promise<{ content: string; toolCalls?: Array<{ name: string; args: Record<string, unknown> }> }>;
}
