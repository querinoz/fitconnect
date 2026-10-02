"use client";

import { useCallback, useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Volume2, Check } from "lucide-react";
import { usePersonaStore } from "@/lib/persona/store";
import { PersonaOrb } from "./persona-orb";
import type { PersonaName, PersonaTone } from "@fitconnect/types";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PersonaOnboardingProps {
  /** Called when the user confirms a persona and is ready to proceed */
  onConfirm: (persona: PersonaName) => void;
}

interface PersonaDef {
  id: PersonaName;
  label: string;
  gender: "Masculino" | "Feminino";
  traits: string[];
  toneLabel: PersonaTone;
  dotColor: string;
  ringColor: string;
  borderActive: string;
  glowActive: string;
  /** Web Speech API preview sentence */
  previewText: string;
  previewVoiceLang: string;
}

const PERSONAS: PersonaDef[] = [
  {
    id: "leo",
    label: "Leo",
    gender: "Masculino",
    traits: ["Direto", "Motivador", "Técnico"],
    toneLabel: "coach",
    dotColor: "#C8FF00",
    ringColor: "rgba(200,255,0,0.25)",
    borderActive: "rgba(200,255,0,0.7)",
    glowActive: "0 0 28px rgba(200,255,0,0.28), inset 0 0 20px rgba(108,99,255,0.15)",
    previewText: "Fala, atleta! Estou aqui para te apoiar em cada treino.",
    previewVoiceLang: "pt-BR",
  },
  {
    id: "maya",
    label: "Maya",
    gender: "Feminino",
    traits: ["Empática", "Analítica", "Encorajadora"],
    toneLabel: "friendly",
    dotColor: "#3CD7FF",
    ringColor: "rgba(60,215,255,0.2)",
    borderActive: "rgba(60,215,255,0.6)",
    glowActive: "0 0 28px rgba(60,215,255,0.22), inset 0 0 18px rgba(108,99,255,0.15)",
    previewText: "Oi! Sou a Maya. Vamos conquistar os teus objectivos juntos.",
    previewVoiceLang: "pt-BR",
  },
];

// ─── Isolated orb animation component (CPU isolated per skill rules) ──────────

function PersonaCardOrb({
  persona,
  isSelected,
}: {
  persona: PersonaDef;
  isSelected: boolean;
}) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: 96, height: 96 }}>
      {/* Outer pulse ring — only when selected */}
      <AnimatePresence>
        {isSelected && (
          <motion.span
            key="pulse-outer"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0.6, 0], scale: [1, 1.6] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
            className="absolute inset-0 rounded-full"
            style={{ border: `1px solid ${persona.ringColor}` }}
          />
        )}
      </AnimatePresence>

      {/* Orb body */}
      <motion.div
        className="rounded-full flex items-center justify-center"
        style={{
          width: 80,
          height: 80,
          background: isSelected
            ? `linear-gradient(145deg, ${persona.ringColor}, rgba(7,11,20,0.9))`
            : "linear-gradient(145deg, rgba(255,255,255,0.04), rgba(7,11,20,0.8))",
          border: isSelected
            ? `1.5px solid ${persona.borderActive}`
            : "1px solid rgba(255,255,255,0.10)",
          boxShadow: isSelected ? persona.glowActive : "none",
        }}
        animate={
          isSelected
            ? { scale: [1, 1.04, 1] }
            : { scale: 1 }
        }
        transition={
          isSelected
            ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.3 }
        }
      >
        {/* Core dot */}
        <motion.div
          className="rounded-full"
          style={{
            width: 14,
            height: 14,
            backgroundColor: isSelected ? persona.dotColor : "rgba(255,255,255,0.25)",
            boxShadow: isSelected ? `0 0 14px ${persona.dotColor}` : "none",
          }}
          animate={isSelected ? { scale: [1, 1.2, 1] } : { scale: 1 }}
          transition={
            isSelected
              ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
              : {}
          }
        />
      </motion.div>
    </div>
  );
}

// ─── Voice preview (Web Speech API) ──────────────────────────────────────────

function useVoicePreview() {
  const [speaking, setSpeaking] = useState<PersonaName | null>(null);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  const preview = useCallback((persona: PersonaDef) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    const utter = new SpeechSynthesisUtterance(persona.previewText);
    utter.lang = persona.previewVoiceLang;
    utter.rate = 0.96;
    utter.pitch = persona.id === "leo" ? 0.88 : 1.12;
    utter.volume = 0.9;

    // Try to match a native pt-BR voice
    const voices = window.speechSynthesis.getVoices();
    const ptVoice = voices.find(
      (v) =>
        v.lang.startsWith("pt") &&
        (persona.id === "leo" ? v.name.toLowerCase().includes("male") || true : true)
    );
    if (ptVoice) utter.voice = ptVoice;

    utter.onstart = () => setSpeaking(persona.id);
    utter.onend = () => setSpeaking(null);
    utter.onerror = () => setSpeaking(null);

    utterRef.current = utter;
    window.speechSynthesis.speak(utter);
  }, []);

  const cancel = useCallback(() => {
    if (typeof window !== "undefined") window.speechSynthesis.cancel();
    setSpeaking(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => () => { cancel(); }, [cancel]);

  return { preview, cancel, speaking };
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function PersonaOnboarding({ onConfirm }: PersonaOnboardingProps) {
  const [selected, setSelected] = useState<PersonaName>("leo");
  const setPersona = usePersonaStore((s) => s.setPersona);
  const { preview, speaking } = useVoicePreview();

  const selectedDef = PERSONAS.find((p) => p.id === selected)!;

  function handleSelect(id: PersonaName) {
    setSelected(id);
  }

  function handleConfirm() {
    setPersona(selected);
    onConfirm(selected);
  }

  function handlePreview(e: React.MouseEvent, persona: PersonaDef) {
    e.stopPropagation();
    preview(persona);
  }

  return (
    <div className="flex flex-col min-h-[100dvh] bg-[#070B14] px-5 pt-10 pb-6">
      {/* Title block */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mb-8"
      >
        <h2 className="text-2xl font-extrabold tracking-tight text-white leading-none">
          Conhece teu Parceiro
          <br />
          de Treino
        </h2>
        <p className="mt-2 text-sm text-white/45">
          Escolhe quem te acompanha no FitConnect — podes trocar a qualquer momento.
        </p>
      </motion.div>

      {/* Persona Cards */}
      <div className="grid grid-cols-2 gap-3 flex-1">
        {PERSONAS.map((persona, i) => {
          const isSelected = selected === persona.id;

          return (
            <motion.button
              key={persona.id}
              type="button"
              onClick={() => handleSelect(persona.id)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileTap={{ scale: 0.97 }}
              className="relative flex flex-col items-center rounded-2xl px-3 pt-5 pb-4 text-left transition-shadow focus:outline-none"
              style={{
                background: isSelected
                  ? `linear-gradient(170deg, rgba(7,11,20,0.98) 0%, ${persona.ringColor} 100%)`
                  : "rgba(255,255,255,0.03)",
                border: isSelected
                  ? `1.5px solid ${persona.borderActive}`
                  : "1px solid rgba(255,255,255,0.08)",
                boxShadow: isSelected ? persona.glowActive : "none",
              }}
              aria-pressed={isSelected}
              aria-label={`Selecionar ${persona.label}`}
            >
              {/* Selected checkmark */}
              <AnimatePresence>
                {isSelected && (
                  <motion.div
                    key="check"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    className="absolute top-3 right-3 rounded-full flex items-center justify-center"
                    style={{
                      width: 20,
                      height: 20,
                      backgroundColor: persona.dotColor,
                    }}
                  >
                    <Check className="h-3 w-3 text-[#070B14]" strokeWidth={3} />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Orb */}
              <PersonaCardOrb persona={persona} isSelected={isSelected} />

              {/* Name */}
              <p
                className="mt-4 text-xl font-extrabold tracking-tight"
                style={{ color: isSelected ? "white" : "rgba(255,255,255,0.55)" }}
              >
                {persona.label}
              </p>

              {/* Gender label */}
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-white/30">
                Parceiro {persona.gender}
              </p>

              {/* Trait chips */}
              <div className="mt-3 flex flex-wrap justify-center gap-1">
                {persona.traits.map((t) => (
                  <span
                    key={t}
                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={
                      isSelected
                        ? {
                            backgroundColor: `${persona.dotColor}18`,
                            color: persona.dotColor,
                            border: `1px solid ${persona.dotColor}35`,
                          }
                        : {
                            backgroundColor: "rgba(255,255,255,0.05)",
                            color: "rgba(255,255,255,0.38)",
                            border: "1px solid rgba(255,255,255,0.08)",
                          }
                    }
                  >
                    {t}
                  </span>
                ))}
              </div>

              {/* Voice preview button */}
              <button
                type="button"
                onClick={(e) => handlePreview(e, persona)}
                aria-label={`Ouvir prévia da voz de ${persona.label}`}
                className="mt-4 flex items-center justify-center rounded-full transition-transform active:scale-90"
                style={{
                  width: 36,
                  height: 36,
                  backgroundColor: isSelected
                    ? `${persona.dotColor}22`
                    : "rgba(255,255,255,0.06)",
                  border: `1px solid ${isSelected ? persona.dotColor + "55" : "rgba(255,255,255,0.10)"}`,
                }}
              >
                <motion.div
                  animate={speaking === persona.id ? { scale: [1, 1.2, 1] } : { scale: 1 }}
                  transition={{ duration: 0.5, repeat: speaking === persona.id ? Infinity : 0 }}
                >
                  <Volume2
                    className="h-4 w-4"
                    style={{ color: isSelected ? persona.dotColor : "rgba(255,255,255,0.35)" }}
                  />
                </motion.div>
              </button>

              {/* Speaking indicator */}
              <AnimatePresence>
                {speaking === persona.id && (
                  <motion.p
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="mt-1.5 text-[9px] font-bold uppercase tracking-widest"
                    style={{ color: persona.dotColor }}
                  >
                    Ouvindo...
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 space-y-3"
      >
        <motion.button
          type="button"
          onClick={handleConfirm}
          whileTap={{ scale: 0.97 }}
          className="w-full rounded-2xl py-4 text-[15px] font-extrabold tracking-tight transition-shadow focus:outline-none"
          style={{
            backgroundColor: selectedDef.dotColor,
            color: "#070B14",
            boxShadow: `0 4px 20px ${selectedDef.dotColor}40`,
          }}
        >
          Continuar com {selectedDef.label}
        </motion.button>

        <p className="text-center text-[11px] text-white/28">
          Podes trocar a qualquer momento em Definições
        </p>
      </motion.div>
    </div>
  );
}
