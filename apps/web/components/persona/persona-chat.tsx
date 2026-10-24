"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Mic, Sparkles } from "lucide-react";
import { usePersonaStore } from "@/lib/persona/store";
import { useLanguage } from "@/lib/i18n-provider";
import { PersonaMetricCard, PersonaActionConfirmation } from "./persona-cards";

type L3 = "pt" | "en" | "es";
/** Free-text shortcuts: each one is sent as the message itself (spec 6.15), nothing is pre-answered. */
const SUGGESTIONS: Record<L3, string[]> = {
  pt: ["Como está a minha recuperação?", "O que comer depois do treino?", "Que dispositivos tenho ligados?"],
  en: ["How is my recovery?", "What should I eat after training?", "Which devices are connected?"],
  es: ["¿Cómo va mi recuperación?", "¿Qué como después de entrenar?", "¿Qué dispositivos tengo conectados?"]
};
const COPY: Record<L3, Record<string, string>> = {
  pt: { noSensors: "Sem dados de sensores ligados. As respostas não usam métricas ao vivo.", live: "Ao vivo", thinking: "A pensar…", placeholder: "Escreve uma mensagem…", voice: "Abrir modo voz", send: "Enviar mensagem", kcal: "Gasto calórico atual" },
  en: { noSensors: "No sensor data connected. Answers don't use live metrics.", live: "Live", thinking: "Thinking…", placeholder: "Type a message…", voice: "Open voice mode", send: "Send message", kcal: "Current calorie burn" },
  es: { noSensors: "Sin datos de sensores conectados. Las respuestas no usan métricas en vivo.", live: "En vivo", thinking: "Pensando…", placeholder: "Escribe un mensaje…", voice: "Abrir modo voz", send: "Enviar mensaje", kcal: "Gasto calórico actual" }
};

export function PersonaChat() {
  const [input, setInput] = useState("");
  const { lang } = useLanguage();
  const l3: L3 = lang === "en" || lang === "es" ? lang : "pt";
  const c = COPY[l3];
  const messages = usePersonaStore((s) => s.messages);
  const sendMessage = usePersonaStore((s) => s.sendMessage);
  const persona = usePersonaStore((s) => s.persona);
  const orbState = usePersonaStore((s) => s.orbState);
  const pendingConfirmation = usePersonaStore((s) => s.pendingConfirmation);
  const confirmAction = usePersonaStore((s) => s.confirmAction);
  const rejectAction = usePersonaStore((s) => s.rejectAction);
  const setActiveTab = usePersonaStore((s) => s.setActiveTab);
  const liveMetrics = usePersonaStore((s) => s.liveMetrics);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pendingConfirmation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || orbState === "thinking") return;
    const text = input;
    setInput("");
    sendMessage(text);
  };

  const handleChipClick = (suggestion: string) => {
    if (orbState === "thinking") return;
    sendMessage(suggestion);
  };

  return (
    <div className="flex h-full flex-col justify-between">
      {/* Messages Scroll Area */}
      <div
        className="border-b border-white/10 px-4 py-2 text-xs text-eos-on-surface-subtle"
        data-testid="persona-live-metrics"
      >
        {liveMetrics.calories == null && liveMetrics.heartRate == null && liveMetrics.readiness == null
          ? c.noSensors
          : [
              c.live,
              liveMetrics.calories != null ? `${liveMetrics.calories} kcal` : null,
              liveMetrics.heartRate != null ? `${liveMetrics.heartRate} bpm` : null,
              liveMetrics.readiness != null ? `readiness ${liveMetrics.readiness}` : null,
              liveMetrics.freshness
            ]
              .filter(Boolean)
              .join(" · ")}
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {messages.map((m) => {
          const isUser = m.role === "user";
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? "bg-[#C8FF00] font-medium text-[#070B14] shadow-md"
                    : "border border-white/10 bg-[#070B14]/90 text-eos-on-surface shadow-xl backdrop-blur-md"
                }`}
              >
                {!isUser && (
                  <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#C8FF00]">
                    <Sparkles className="h-3 w-3" />
                    <span>{persona === "leo" ? "Leo AI" : "Maya AI"}</span>
                    {m.freshness && m.freshness.toLowerCase() !== "unknown" && (
                      <span className="ml-auto text-[9px] text-eos-on-surface-subtle font-mono">
                        {m.freshness}
                      </span>
                    )}
                  </div>
                )}
                <p className="whitespace-pre-wrap">{m.content}</p>

                {/* If assistant message returned calories, render card */}
                {!isUser && m.content.includes("kcal") && liveMetrics.calories != null && (
                  <div className="mt-3">
                    <PersonaMetricCard
                      title={c.kcal}
                      value={liveMetrics.calories}
                      unit="kcal"
                      source="Health Connect / BLE"
                      freshness={liveMetrics.freshness}
                      type="calories"
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Action Confirmation Card if triggered */}
        {pendingConfirmation && (
          <div className="mt-2">
            <PersonaActionConfirmation
              actionType={pendingConfirmation.actionType}
              description={pendingConfirmation.description}
              onConfirm={confirmAction}
              onReject={rejectAction}
            />
          </div>
        )}

        {/* Thinking Indicator */}
        {orbState === "thinking" && (
          <div className="flex items-center gap-2 text-xs text-eos-on-surface-subtle bg-white/5 py-2 px-3 rounded-xl w-fit">
            <span className="h-2 w-2 rounded-full bg-[#C8FF00] animate-ping" />
            <span>{c.thinking}</span>
          </div>
        )}

        <div ref={scrollRef} />
      </div>

      {/* Suggestion Chips */}
      <div className="border-t border-white/5 px-4 pt-2.5 pb-1.5">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {SUGGESTIONS[l3].map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleChipClick(chip)}
              className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-eos-on-surface transition hover:border-[#C8FF00]/40 hover:bg-[#C8FF00]/10 hover:text-[#C8FF00] active:scale-95"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Input Composer */}
      <form onSubmit={handleSubmit} className="border-t border-white/10 bg-[#070B14]/95 p-3">
        <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-3 py-1.5 focus-within:border-[#C8FF00]/60 transition">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={c.placeholder}
            className="min-h-11 flex-1 bg-transparent text-sm text-white placeholder-eos-on-surface-subtle focus:outline-none"
          />

          <button
            type="button"
            onClick={() => setActiveTab("voice")}
            aria-label={c.voice}
            className="rounded-xl p-2 text-eos-on-surface-subtle hover:text-[#3CD7FF] transition"
          >
            <Mic className="h-4 w-4" />
          </button>

          <button
            type="submit"
            disabled={!input.trim() || orbState === "thinking"}
            aria-label={c.send}
            className="rounded-xl bg-[#C8FF00] p-2 text-[#070B14] font-bold shadow disabled:opacity-40 transition active:scale-95"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
