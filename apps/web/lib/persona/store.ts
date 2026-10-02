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
    content: "Fala, atleta! Sou o Leo, teu parceiro de treino e inteligência no FitConnect. Estou conectado aos teus sensores, histórico e Spots. Como posso te apoiar hoje?",
    timestamp: new Date().toISOString(),
    freshness: "LIVE"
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
    sosCountdownSec: 5,
    trainingVideoState: "IDLE",
    videoDurationSec: 0,
    pendingConfirmation: null,
    memories: [
      {
        id: "mem-1",
        userId: "user-current",
        category: "preference",
        content: "Prefere treinar pela manhã em intensidade Z3/Z4",
        confidence: 0.95,
        sensitivity: "NORMAL",
        source: "user_explicit",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "mem-2",
        userId: "user-current",
        category: "nutrition",
        content: "Não consome laticínios no pós-treino imediato",
        confidence: 0.9,
        sensitivity: "NORMAL",
        source: "user_explicit",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ],
    devices: [
      {
        id: "dev-wearos-01",
        manufacturer: "Xiaomi",
        model: "Watch 2 (Wear OS)",
        platform: "Wear OS",
        status: "AVAILABLE",
        batteryLevel: 84,
        lastSyncAt: new Date().toISOString()
      },
      {
        id: "dev-ble-hr-01",
        manufacturer: "Polar",
        model: "H10 Chest Strap",
        platform: "BLE",
        status: "AVAILABLE",
        lastSyncAt: new Date().toISOString()
      }
    ],
    liveMetrics: {
      calories: 487,
      heartRate: 154,
      readiness: 82,
      freshness: "LIVE"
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
              ? "Oi, atleta! Sou a Maya, tua parceira de treino e inteligência no FitConnect. Estou conectada aos teus sensores e rotas. O que vamos conquistar agora?"
              : "Fala, atleta! Sou o Leo, teu parceiro de treino e inteligência no FitConnect. Como posso te apoiar hoje?",
            timestamp: new Date().toISOString(),
            freshness: "LIVE"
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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            persona,
            mode: isOnline ? "online" : "offline"
          })
        });

        if (!response.ok) {
          throw new Error("Chat request failed");
        }

        const data = await response.json();
        const assistantMsg: PersonaMessage = {
          id: `asst-${Date.now()}`,
          role: "assistant",
          content: data.message,
          timestamp: new Date().toISOString(),
          freshness: data.metrics?.freshness || "LIVE"
        };

        set((state) => ({
          messages: [...state.messages, assistantMsg],
          orbState: "speaking",
          pendingConfirmation: data.requiresActionConfirmation || null,
          liveMetrics: data.metrics ? { ...state.liveMetrics, ...data.metrics } : state.liveMetrics
        }));

        setTimeout(() => {
          set({ orbState: "idle" });
        }, 2400);
      } catch {
        // Fallback local response
        const fallbackText = isOnline
          ? "Não foi possível conectar aos servidores de voz. Usando motor local de apoio ao atleta."
          : "Estou no modo offline. Acesso disponível para dados do treino local e memória recente.";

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

    triggerSOS: (source = "MANUAL_USER") => {
      if (sosTimer) clearInterval(sosTimer);
      set({
        sosState: "COUNTDOWN",
        sosCountdownSec: 5,
        orbState: "sos",
        isOpen: true,
        activeTab: "sos"
      });

      // Haptic feedback if supported
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate([200, 100, 200, 100, 400]);
      }

      sosTimer = setInterval(() => {
        const current = get().sosCountdownSec;
        if (current <= 1) {
          clearInterval(sosTimer);
          sosTimer = undefined;
          set({ sosState: "CALLING" });
        } else {
          set({ sosCountdownSec: current - 1 });
        }
      }, 1000);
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
        userId: "user-current",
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
