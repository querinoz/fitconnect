"use client";

import { useState } from "react";
import { ShieldCheck, Trash2, Plus, Brain } from "lucide-react";
import { usePersonaStore } from "@/lib/persona/store";

export function PersonaMemoryCenter() {
  const memories = usePersonaStore((s) => s.memories);
  const addMemory = usePersonaStore((s) => s.addMemory);
  const deleteMemory = usePersonaStore((s) => s.deleteMemory);
  const clearMemories = usePersonaStore((s) => s.clearMemories);

  const [newContent, setNewContent] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    addMemory(newContent);
    setNewContent("");
  };

  return (
    <div className="h-full overflow-y-auto p-4 space-y-6">
      {/* Privacy Notice Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#3CD7FF]/30 bg-[#3CD7FF]/10 p-3.5 backdrop-blur-md">
        <ShieldCheck className="h-5 w-5 shrink-0 text-[#3CD7FF] mt-0.5" />
        <div className="text-xs">
          <h4 className="font-bold text-white">Privacidade & Memória Soberana</h4>
          <p className="mt-0.5 text-eos-on-surface-subtle leading-relaxed">
            A Persona não grava tudo arbitrariamente. Ela aprende apenas preferências explícitas de treino e nutrição. Seus dados nunca são usados para treinar modelos públicos.
          </p>
        </div>
      </div>

      {/* Add Memory Manually */}
      <form onSubmit={handleAdd} className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-eos-on-surface-subtle block">
          Adicionar Preferência de Treino
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Ex: 'Evito treinar pernas às sextas-feiras'..."
            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder-eos-on-surface-subtle focus:border-[#C8FF00]/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newContent.trim()}
            className="flex items-center gap-1.5 rounded-xl bg-[#C8FF00] px-3.5 py-2 text-xs font-bold text-[#070B14] shadow disabled:opacity-40 transition active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Salvar</span>
          </button>
        </div>
      </form>

      {/* Memories List */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-[#C8FF00]" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Memórias Ativas ({memories.length})
            </h4>
          </div>

          {memories.length > 0 && (
            <button
              type="button"
              onClick={clearMemories}
              className="text-[11px] font-semibold text-[#FF3A5C] hover:underline"
            >
              Limpar Todas
            </button>
          )}
        </div>

        {memories.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-xs text-eos-on-surface-subtle">
            Nenhuma memória registrada no momento. Conforme conversa com a Persona, ela aprenderá tuas preferências.
          </div>
        ) : (
          <div className="space-y-2.5">
            {memories.map((m) => (
              <div
                key={m.id}
                className="flex items-start justify-between rounded-xl border border-white/10 bg-[#070B14]/80 p-3 backdrop-blur-md"
              >
                <div className="space-y-1">
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#C8FF00]">
                    {m.category}
                  </span>
                  <p className="text-xs text-white font-medium">{m.content}</p>
                  <span className="text-[10px] text-eos-on-surface-subtle block">
                    Confiança: {Math.round(m.confidence * 100)}% • Origem: {m.source}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => deleteMemory(m.id)}
                  aria-label="Excluir memória"
                  className="rounded-lg p-1.5 text-eos-on-surface-subtle hover:bg-[#FF3A5C]/20 hover:text-[#FF3A5C] transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
