"use client";

import { useState } from "react";
import { Volume2, Check } from "lucide-react";
import { usePersonaStore } from "@/lib/persona/store";
import type { PersonaName, PersonaTone } from "@fitconnect/types";

export function PersonaVoiceSettings() {
  const persona = usePersonaStore((s) => s.persona);
  const setPersona = usePersonaStore((s) => s.setPersona);
  const tone = usePersonaStore((s) => s.tone);
  const setTone = usePersonaStore((s) => s.setTone);
  const voiceGender = usePersonaStore((s) => s.voiceGender);
  const setVoiceGender = usePersonaStore((s) => s.setVoiceGender);

  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlayPreview = () => {
    setIsPlaying(true);
    // In web, use SpeechSynthesis if available
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const text =
        persona === "leo"
          ? "Fala, atleta! Sou o Leo. Vamos acelerar esse treino com inteligência e telemetria!"
          : "Oi, atleta! Sou a Maya. Estou conectada aos teus batimentos e ritmo para irmos além!";
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "pt-BR";
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setIsPlaying(false), 2000);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 space-y-6">
      {/* 1. Escolha de Persona */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-eos-on-surface-subtle block mb-3">
          Escolha tua Persona
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setPersona("leo")}
            className={`flex flex-col items-center rounded-2xl border p-4 text-center transition ${
              persona === "leo"
                ? "border-[#C8FF00] bg-[#C8FF00]/10 shadow-[0_0_20px_rgba(200,255,0,0.15)]"
                : "border-white/10 bg-white/5 hover:border-white/20"
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C8FF00]/20 text-lg font-bold text-[#C8FF00]">
              L
            </div>
            <h4 className="mt-2 text-sm font-bold text-white">Leo</h4>
            <span className="text-[11px] text-eos-on-surface-subtle">Voz Masculina • Esportiva</span>
            {persona === "leo" && (
              <span className="mt-2 flex items-center gap-1 text-[11px] font-bold text-[#C8FF00]">
                <Check className="h-3.5 w-3.5" /> Selecionado
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setPersona("maya")}
            className={`flex flex-col items-center rounded-2xl border p-4 text-center transition ${
              persona === "maya"
                ? "border-[#3CD7FF] bg-[#3CD7FF]/10 shadow-[0_0_20px_rgba(60,215,255,0.15)]"
                : "border-white/10 bg-white/5 hover:border-white/20"
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#3CD7FF]/20 text-lg font-bold text-[#3CD7FF]">
              M
            </div>
            <h4 className="mt-2 text-sm font-bold text-white">Maya</h4>
            <span className="text-[11px] text-eos-on-surface-subtle">Voz Feminina • Dinâmica</span>
            {persona === "maya" && (
              <span className="mt-2 flex items-center gap-1 text-[11px] font-bold text-[#3CD7FF]">
                <Check className="h-3.5 w-3.5" /> Selecionada
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 2. Tom de Comunicação */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-eos-on-surface-subtle block mb-3">
          Tom & Personalidade
        </label>
        <div className="space-y-2">
          {(
            [
              { tone: "friendly", title: "Amigável", desc: "Companheiro, motivador e acessível" },
              { tone: "coach", title: "Treinador (Coach)", desc: "Focado em metas, disciplina e superação" },
              { tone: "technical", title: "Técnico / Analítico", desc: "Detalhista em dados fisiológicos e métricas" },
              { tone: "energetic", title: "Energético", desc: "Alto astral, dinâmico e intenso" },
              { tone: "calm", title: "Sereno / Mindfulness", desc: "Equilibrado, focado em respiração e recuperação" }
            ] as Array<{ tone: PersonaTone; title: string; desc: string }>
          ).map((item) => (
            <button
              key={item.tone}
              type="button"
              onClick={() => setTone(item.tone)}
              className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                tone === item.tone
                  ? "border-[#C8FF00]/60 bg-[#C8FF00]/10"
                  : "border-white/10 bg-white/5 hover:border-white/20"
              }`}
            >
              <div>
                <h5 className="text-xs font-bold text-white">{item.title}</h5>
                <p className="text-[11px] text-eos-on-surface-subtle">{item.desc}</p>
              </div>
              {tone === item.tone && <Check className="h-4 w-4 text-[#C8FF00]" />}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Preview de Voz */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-white">Demonstração de Voz</h4>
            <span className="text-[11px] text-eos-on-surface-subtle">
              Português Brasileiro (pt-BR)
            </span>
          </div>

          <button
            type="button"
            onClick={handlePlayPreview}
            disabled={isPlaying}
            className="flex items-center gap-2 rounded-xl bg-[#C8FF00] px-3.5 py-1.5 text-xs font-bold text-[#070B14] shadow transition hover:bg-[#d4ff4d] active:scale-95 disabled:opacity-50"
          >
            <Volume2 className="h-4 w-4" />
            <span>{isPlaying ? "Reproduzindo..." : "Ouvir Exemplo"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
