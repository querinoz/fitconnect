"use client";

import { create } from "zustand";
import type {
  PersonaName,
  PersonaTone,
  PersonaOrbState,
  PersonaMessage,
  SOSState,
  TrainingVideoState,
  PersonaMemory,
  DeviceContext,
  DataFreshness
} from "@fitconnect/types";

export interface PersonaState {
  persona: PersonaName;
  tone: PersonaTone;
  voiceGender: "male" | "female";
  orbState: PersonaOrbState;
  isOpen: boolean;
  activeTab: "chat" | "voice" | "settings" | "memory" | "devices" | "video" | "sos";
  isOnline: boolean;
  messages: PersonaMessage[];
  sosState: SOSState;
  sosCountdownSec: number;
  sosAvailability: "NOT_CONFIGURED" | "AVAILABLE" | "UNKNOWN";
  emergencyNumber: string | null;
  trainingVideoState: TrainingVideoState;
  videoDurationSec: number;
  pendingConfirmation: {
    actionType: string;
    description: string;
    payload: Record<string, unknown>;
  } | null;
  memories: PersonaMemory[];
  devices: DeviceContext[];
  liveMetrics: {
    calories?: number;
    heartRate?: number;
    readiness?: number;
    freshness: DataFreshness;
  };

  // Actions
  setPersona: (persona: PersonaName) => void;
  setTone: (tone: PersonaTone) => void;
  setVoiceGender: (gender: "male" | "female") => void;
  setOrbState: (state: PersonaOrbState) => void;
  setOpen: (isOpen: boolean) => void;
  setActiveTab: (tab: PersonaState["activeTab"]) => void;
  setIsOnline: (isOnline: boolean) => void;
  sendMessage: (text: string) => Promise<void>;
  triggerSOS: (source?: "MANUAL_USER" | "VERBAL_TRIGGER") => void;
  cancelSOS: () => void;
  confirmAction: () => Promise<void>;
  rejectAction: () => void;
  startTrainingVideo: () => void;
  stopTrainingVideo: () => void;
  addMemory: (content: string, category?: string) => void;
  deleteMemory: (id: string) => void;
  clearMemories: () => void;
}

const DEFAULT_MESSAGES: PersonaMessage[] = [
  {
    id: "welcome-1",
    role: "assistant",
    content:
      "Olá! Sou o Leo. Ainda não tenho sensores, dados de saúde nem Spots ligados: só respondo com o que uma fonte real confirmar.",
    timestamp: new Date().toISOString(),
    freshness: "UNKNOWN"
  }
];

export const usePersonaStore = create<PersonaState>((set, get) => {
  let sosTimer: NodeJS.Timeout | undefined;
  let videoTimer: NodeJS.Timeout | undefined;

  return {
    persona: "leo",
    tone: "friendly",
    voiceGender: "male",
    orbState: "idle",
    isOpen: false,
    activeTab: "chat",
    isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
    messages: DEFAULT_MESSAGES,
    sosState: "IDLE",
    sosCountdownSec: 0,
    sosAvailability: "NOT_CONFIGURED",
    emergencyNumber: null,
    trainingVideoState: "IDLE",
    videoDurationSec: 0,
    pendingConfirmation: null,
    memories: [],
    devices: [],
    liveMetrics: {
      freshness: "UNKNOWN"
    },

    setPersona: (persona) => {
      const isMaya = persona === "maya";
      set({
        persona,
        voiceGender: isMaya ? "female" : "male",
        messages: [
          {
            id: `welcome-${Date.now()}`,
            role: "assistant",
            content: isMaya
              ? "Olá! Sou a Maya. Ainda não tenho sensores, dados de saúde nem rotas ligados: só respondo com o que uma fonte real confirmar."
              : "Olá! Sou o Leo. Ainda não tenho sensores, dados de saúde nem Spots ligados: só respondo com o que uma fonte real confirmar.",
            timestamp: new Date().toISOString(),
            freshness: "UNKNOWN"
          }
        ]
      });
    },

    setTone: (tone) => set({ tone }),
    setVoiceGender: (voiceGender) => set({ voiceGender }),
    setOrbState: (orbState) => set({ orbState }),
    setOpen: (isOpen) => set({ isOpen }),
    setActiveTab: (activeTab) => set({ activeTab }),
    setIsOnline: (isOnline) => set({ isOnline, orbState: isOnline ? "idle" : "offline" }),

    sendMessage: async (text: string) => {
      const { persona, isOnline, messages } = get();
      const userMsg: PersonaMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: text,
        timestamp: new Date().toISOString()
      };

      set({
        messages: [...messages, userMsg],
        orbState: "thinking"
      });

      try {
        const response = await fetch("/api/persona/chat", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            persona,
            mode: isOnline ? "online" : "offline"
          })
        });

        if (response.status === 401 || response.status === 403) {
          throw new Error("unauthenticated");
        }
        if (!response.ok) {
          throw new Error("Chat request failed");
        }

        const data = await response.json();
        const grounded = data.grounded === true;
        const assistantMsg: PersonaMessage = {
          id: `asst-${Date.now()}`,
          role: "assistant",
          content: data.message,
          timestamp: new Date().toISOString(),
          freshness: grounded && data.metrics?.freshness ? data.metrics.freshness : "UNKNOWN"
        };

        const emergencyNumber =
          typeof data.safetyStatus?.emergencyNumber === "string"
            ? data.safetyStatus.emergencyNumber
            : null;

        set((state) => ({
          messages: [...state.messages, assistantMsg],
          orbState: data.safetyStatus?.flagged ? "sos" : "speaking",
          pendingConfirmation: data.requiresActionConfirmation || null,
          liveMetrics:
            grounded && data.metrics
              ? { freshness: data.metrics.freshness ?? "UNKNOWN", ...data.metrics }
              : state.liveMetrics,
          ...(data.safetyStatus?.flagged
            ? {
                isOpen: true,
                activeTab: "sos" as const,
                emergencyNumber,
                sosAvailability: emergencyNumber ? ("AVAILABLE" as const) : ("NOT_CONFIGURED" as const),
                sosState: emergencyNumber ? ("CONFIRMATION" as const) : ("IDLE" as const)
              }
            : {})
        }));

        setTimeout(() => {
          set({ orbState: "idle" });
        }, 2400);
      } catch (error) {
        const unauthenticated = error instanceof Error && error.message === "unauthenticated";
        const fallbackText = unauthenticated
          ? "Sessão não autenticada. Não consultei sensores nem dados de saúde."
          : isOnline
            ? "Não foi possível obter resposta. Nenhum dado de saúde foi inventado."
            : "Estou no modo offline. Clima, transportes e saúde externa estão NOT_AVAILABLE.";

        const fallbackMsg: PersonaMessage = {
          id: `asst-${Date.now()}`,
          role: "assistant",
          content: fallbackText,
          timestamp: new Date().toISOString(),
          offlineGenerated: true
        };

        set((state) => ({
          messages: [...state.messages, fallbackMsg],
          orbState: isOnline ? "idle" : "offline"
        }));
      }
    },

    triggerSOS: () => {
      if (sosTimer) {
        clearInterval(sosTimer);
        sosTimer = undefined;
      }
      const number = get().emergencyNumber;
      set({
        sosState: number ? "CONFIRMATION" : "IDLE",
        sosCountdownSec: 0,
        sosAvailability: number ? "AVAILABLE" : "NOT_CONFIGURED",
        orbState: "sos",
        isOpen: true,
        activeTab: "sos"
      });
    },

    cancelSOS: () => {
      if (sosTimer) {
        clearInterval(sosTimer);
        sosTimer = undefined;
      }
      set({ sosState: "CANCELLED", orbState: "idle" });
    },

    confirmAction: async () => {
      const { pendingConfirmation } = get();
      if (!pendingConfirmation) return;

      if (pendingConfirmation.actionType === "camera.startRecording") {
        get().startTrainingVideo();
      }
      set({ pendingConfirmation: null });
    },

    rejectAction: () => set({ pendingConfirmation: null }),

    startTrainingVideo: () => {
      if (videoTimer) clearInterval(videoTimer);
      set({
        trainingVideoState: "RECORDING",
        videoDurationSec: 0,
        activeTab: "video"
      });

      videoTimer = setInterval(() => {
        set((s) => ({ videoDurationSec: s.videoDurationSec + 1 }));
      }, 1000);
    },

    stopTrainingVideo: () => {
      if (videoTimer) {
        clearInterval(videoTimer);
        videoTimer = undefined;
      }
      set({ trainingVideoState: "SAVED" });
    },

    addMemory: (content, category = "preference") => {
      const newMem: PersonaMemory = {
        id: `mem-${Date.now()}`,
        userId: "local",
        category,
        content,
        confidence: 1.0,
        sensitivity: "NORMAL",
        source: "user_explicit",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      set((s) => ({ memories: [newMem, ...s.memories] }));
    },

    deleteMemory: (id) => {
      set((s) => ({ memories: s.memories.filter((m) => m.id !== id) }));
    },

    clearMemories: () => set({ memories: [] })
  };
});
