"use client";

import { motion, AnimatePresence } from "motion/react";
import { X, MessageSquare, Mic, Brain, Sliders, ShieldAlert, Watch, WifiOff, Wifi } from "lucide-react";
import { usePersonaStore } from "@/lib/persona/store";
import { PersonaOrb } from "./persona-orb";
import { PersonaChat } from "./persona-chat";
import { PersonaVoicePanel } from "./persona-voice-panel";
import { PersonaVoiceSettings } from "./persona-voice-settings";
import { PersonaMemoryCenter } from "./persona-memory-center";
import { PersonaSOSCard, PersonaDeviceCard } from "./persona-cards";

export function PersonaSheet() {
  const isOpen = usePersonaStore((s) => s.isOpen);
  const setOpen = usePersonaStore((s) => s.setOpen);
  const persona = usePersonaStore((s) => s.persona);
  const orbState = usePersonaStore((s) => s.orbState);
  const activeTab = usePersonaStore((s) => s.activeTab);
  const setActiveTab = usePersonaStore((s) => s.setActiveTab);
  const isOnline = usePersonaStore((s) => s.isOnline);
  const sosCountdownSec = usePersonaStore((s) => s.sosCountdownSec);
  const emergencyNumber = usePersonaStore((s) => s.emergencyNumber);
  const sosAvailability = usePersonaStore((s) => s.sosAvailability);
  const cancelSOS = usePersonaStore((s) => s.cancelSOS);
  const devices = usePersonaStore((s) => s.devices);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex justify-end bg-black/60 backdrop-blur-sm">
        {/* Backdrop click to close */}
        <div
          className="absolute inset-0"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />

        {/* Panel Sheet Container */}
        <motion.div
          initial={{ opacity: 0, x: 20, y: 40 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 20, y: 40 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          data-testid="persona-sheet"
          data-glass="1"
          className="eos-persona-sheet relative z-10 flex h-full w-full max-w-md flex-col overflow-hidden lg:max-w-3xl"
        >
          <div className="eos-persona-sheet__rim" data-testid="persona-sheet-rim" aria-hidden="true" />
          {/* Header */}
          <div className="relative z-[2] flex items-center justify-between border-b border-white/10 px-5 py-3.5 bg-eos-carbon/40 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <PersonaOrb persona={persona} state={orbState} size="sm" />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-white tracking-wide">
                    {persona === "leo" ? "Leo AI" : "Maya AI"}
                  </h3>
                  <span
                    className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                      isOnline
                        ? "bg-[#C8FF00]/15 text-[#C8FF00] border border-[#C8FF00]/30"
                        : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                    }`}
                  >
                    {isOnline ? (
                      <>
                        <Wifi className="h-2.5 w-2.5" />
                        <span>Online</span>
                      </>
                    ) : (
                      <>
                        <WifiOff className="h-2.5 w-2.5" />
                        <span>Offline</span>
                      </>
                    )}
                  </span>
                </div>
                <span className="text-[11px] text-eos-on-surface-subtle">
                  Parceiro de Treino & Inteligência FitConnect
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar painel da Persona"
              className="rounded-full p-2 text-eos-on-surface-subtle hover:bg-white/10 hover:text-white transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="relative z-[2] flex border-b border-white/10 bg-white/5 px-2">
            {[
              { id: "chat", label: "Chat", icon: MessageSquare },
              { id: "voice", label: "Voz", icon: Mic },
              { id: "devices", label: "Aparelhos", icon: Watch },
              { id: "memory", label: "Memória", icon: Brain },
              { id: "settings", label: "Voz & Tom", icon: Sliders },
              { id: "sos", label: "SOS", icon: ShieldAlert }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isSosTab = tab.id === "sos";

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition border-b-2 ${
                    isActive
                      ? isSosTab
                        ? "border-[#FF3A5C] text-[#FF3A5C]"
                        : "border-[#C8FF00] text-[#C8FF00]"
                      : "border-transparent text-eos-on-surface-subtle hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="relative z-[2] flex-1 overflow-hidden">
            {activeTab === "chat" && <PersonaChat />}
            {activeTab === "voice" && <PersonaVoicePanel />}
            {activeTab === "settings" && <PersonaVoiceSettings />}
            {activeTab === "memory" && <PersonaMemoryCenter />}

            {activeTab === "devices" && (
              <div className="h-full overflow-y-auto p-4 space-y-3" data-testid="persona-devices">
                <span className="text-xs font-bold uppercase tracking-wider text-eos-on-surface-subtle block mb-1">
                  Dispositivos & Sensores
                </span>
                {devices.length === 0 ? (
                  <p className="text-sm text-eos-on-surface" data-testid="persona-devices-status">
                    Sem dispositivos ligados. Nenhum relógio ou sensor foi reportado por uma fonte real.
                  </p>
                ) : (
                  devices.map((d) => (
                    <PersonaDeviceCard
                      key={d.id}
                      manufacturer={d.manufacturer}
                      model={d.model}
                      platform={d.platform}
                      batteryLevel={d.batteryLevel}
                      status={d.status}
                    />
                  ))
                )}
              </div>
            )}

            {activeTab === "sos" && (
              <div className="flex h-full items-center justify-center p-4">
                <PersonaSOSCard
                  countdownSec={sosCountdownSec}
                  emergencyNumber={emergencyNumber}
                  availability={sosAvailability}
                  onCancel={cancelSOS}
                  onCallNow={() => {
                    if (typeof window !== "undefined" && emergencyNumber) {
                      window.location.href = `tel:${emergencyNumber}`;
                    }
                  }}
                />
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
