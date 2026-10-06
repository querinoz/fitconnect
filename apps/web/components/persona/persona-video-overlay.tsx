"use client";

import { Video, Heart, Flame, Navigation, Square, Sparkles } from "lucide-react";
import { usePersonaStore } from "@/lib/persona/store";
import { PersonaOrb } from "./persona-orb";

export function PersonaVideoOverlay() {
  const trainingVideoState = usePersonaStore((s) => s.trainingVideoState);
  const videoDurationSec = usePersonaStore((s) => s.videoDurationSec);
  const stopTrainingVideo = usePersonaStore((s) => s.stopTrainingVideo);
  const liveMetrics = usePersonaStore((s) => s.liveMetrics);
  const persona = usePersonaStore((s) => s.persona);
  const orbState = usePersonaStore((s) => s.orbState);

  if (trainingVideoState !== "RECORDING") {
    return null;
  }

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <div className="fixed inset-0 z-[120] pointer-events-none flex flex-col justify-between p-6 bg-black/40">
      {/* Top Telemetry HUD */}
      <div className="flex items-center justify-between">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-red-500/40 bg-black/70 px-3.5 py-1.5 backdrop-blur-md">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF3A5C] animate-ping" />
          <span className="font-mono text-sm font-bold text-white tracking-widest">
            REC {formatTime(videoDurationSec)}
          </span>
        </div>

        {/* GPS Badge */}
        <div className="flex items-center gap-1.5 rounded-full border border-[#3CD7FF]/40 bg-black/70 px-3 py-1 text-xs font-semibold text-[#3CD7FF] backdrop-blur-md">
          <Navigation className="h-3.5 w-3.5" />
          <span>GPS NOT_CONNECTED</span>
        </div>
      </div>

      {/* Floating Mini Persona Orb */}
      <div className="pointer-events-auto absolute right-6 top-24">
        <PersonaOrb persona={persona} state={orbState} size="sm" />
      </div>

      {/* Bottom Live Biometrics & Stop Button */}
      <div className="flex flex-col gap-4 items-center">
        {/* Real-time Cards */}
        <div className="flex gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-black/80 px-4 py-2 text-white backdrop-blur-md">
            <Heart className="h-5 w-5 text-[#FF3A5C] animate-pulse" />
            <div>
              <span className="text-[10px] text-eos-on-surface-subtle uppercase block">BPM</span>
              <span className="font-mono text-lg font-bold" data-testid="persona-hr">
                {liveMetrics.heartRate ?? "NOT_CONNECTED"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-black/80 px-4 py-2 text-white backdrop-blur-md">
            <Flame className="h-5 w-5 text-[#C8FF00]" />
            <div>
              <span className="text-[10px] text-eos-on-surface-subtle uppercase block">KCAL</span>
              <span className="font-mono text-lg font-bold" data-testid="persona-kcal">
                {liveMetrics.calories ?? "NOT_CONNECTED"}
              </span>
            </div>
          </div>
        </div>

        {/* Stop Button */}
        <button
          type="button"
          onClick={stopTrainingVideo}
          className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-[#FF3A5C] px-6 py-3 text-sm font-extrabold text-white shadow-2xl transition hover:bg-[#ff5270] active:scale-95"
        >
          <Square className="h-4 w-4 fill-white" />
          <span>Finalizar Gravação</span>
        </button>
      </div>
    </div>
  );
}
