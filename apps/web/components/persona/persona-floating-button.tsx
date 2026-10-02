"use client";

import { usePersonaStore } from "@/lib/persona/store";
import { PersonaOrb } from "./persona-orb";

export function PersonaFloatingButton() {
  const persona = usePersonaStore((s) => s.persona);
  const orbState = usePersonaStore((s) => s.orbState);
  const isOpen = usePersonaStore((s) => s.isOpen);
  const setOpen = usePersonaStore((s) => s.setOpen);

  return (
    <div className="fixed bottom-20 right-4 z-[90] lg:bottom-8 lg:right-8">
      <div className="group relative">
        <PersonaOrb
          persona={persona}
          state={orbState}
          size="md"
          onClick={() => setOpen(!isOpen)}
        />
        {/* Tooltip on desktop */}
        <div className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#070B14]/90 px-2.5 py-1 text-xs font-medium text-eos-on-surface opacity-0 backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100 hidden sm:block">
          {persona === "leo" ? "Leo AI" : "Maya AI"} • Treinador Multimodal
        </div>
      </div>
    </div>
  );
}
