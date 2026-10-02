"use client";

import { useState } from "react";
import { Mic, MicOff, Volume2, Sparkles } from "lucide-react";
import { usePersonaStore } from "@/lib/persona/store";
import { PersonaOrb } from "./persona-orb";
import { PersonaWaveform } from "./persona-waveform";
import type { PersonaTone } from "@fitconnect/types";

const TONES: Array<{ tone: PersonaTone; label: string }> = [
  { tone: "friendly", label: "Amigável" },
  { tone: "coach", label: "Treinador" },
  { tone: "technical", label: "Técnico" },
  { tone: "energetic", label: "Energético" },
  { tone: "calm", label: "Sereno" }
];

export function PersonaVoicePanel() {
  const [isListening, setIsListening] = useState(false);
  const persona = usePersonaStore((s) => s.persona);
  const tone = usePersonaStore((s) => s.tone);
  const setTone = usePersonaStore((s) => s.setTone);
  const orbState = usePersonaStore((s) => s.orbState);
  const setOrbState = usePersonaStore((s) => s.setOrbState);
  const sendMessage = usePersonaStore((s) => s.sendMessage);
  const messages = usePersonaStore((s) => s.messages);

  const lastAssistantMessage = [...messages].reverse().find((m) => m.role === "assistant");

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      setOrbState("thinking");
      // Simulate processed voice query
      setTimeout(() => {
        sendMessage("Quanto de caloria já perdi no treino?");
      }, 500);
    } else {
      setIsListening(true);
      setOrbState("listening");
    }
  };

  return (
    <div className="flex h-full flex-col items-center justify-between p-6 text-center">
      {/* Top Tone Selectors */}
      <div className="w-full">
        <span className="text-[11px] font-bold uppercase tracking-wider text-eos-on-surface-subtle block mb-2">
          Estilo de Comunicação
        </span>
        <div className="flex justify-center gap-1.5 overflow-x-auto pb-1">
          {TONES.map((t) => (
            <button
              key={t.tone}
              type="button"
              onClick={() => setTone(t.tone)}
              className={`rounded-xl px-3 py-1 text-xs font-semibold transition ${
                tone === t.tone
                  ? "bg-[#C8FF00] text-[#070B14] shadow"
                  : "border border-white/10 bg-white/5 text-eos-on-surface-subtle hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Central Expanded Persona Orb & Waveform */}
      <div className="flex flex-col items-center my-6">
        <PersonaOrb
          persona={persona}
          state={orbState}
          size="lg"
          onClick={toggleListening}
        />

        <div className="mt-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#C8FF00]" />
          <h3 className="text-lg font-bold text-white tracking-wide">
            {persona === "leo" ? "Leo AI" : "Maya AI"}
          </h3>
        </div>

        <p className="mt-1 text-xs text-eos-on-surface-subtle font-medium">
          {orbState === "listening"
            ? "Escutando tua voz..."
            : orbState === "thinking"
              ? "Processando inteligência..."
              : orbState === "speaking"
                ? "Falando resposta..."
                : "Toque no microfone para conversar"}
        </p>

        {/* Audio Waveform */}
        <div className="mt-4 w-full max-w-xs">
          <PersonaWaveform active={orbState === "listening" || orbState === "speaking"} />
        </div>
      </div>

      {/* Last message subtitle preview */}
      {lastAssistantMessage && (
        <div className="max-w-sm rounded-2xl border border-white/10 bg-white/5 p-3.5 text-xs text-eos-on-surface-muted leading-relaxed backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#3CD7FF] uppercase mb-1">
            <Volume2 className="h-3 w-3" />
            <span>Última resposta</span>
          </div>
          &ldquo;{lastAssistantMessage.content}&rdquo;
        </div>
      )}

      {/* Bottom Voice Push-to-Talk Button */}
      <div className="mt-6 w-full max-w-xs">
        <button
          type="button"
          onClick={toggleListening}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold shadow-xl transition active:scale-95 ${
            isListening
              ? "bg-[#FF3A5C] text-white animate-pulse"
              : "bg-[#C8FF00] text-[#070B14] hover:bg-[#d4ff4d]"
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="h-5 w-5" />
              <span>Parar de Escutar</span>
            </>
          ) : (
            <>
              <Mic className="h-5 w-5" />
              <span>Falar com {persona === "leo" ? "Leo" : "Maya"}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
