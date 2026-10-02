"use client";

import { motion, AnimatePresence } from "motion/react";
import type { PersonaName, PersonaOrbState } from "@fitconnect/types";

interface PersonaOrbProps {
  persona: PersonaName;
  state: PersonaOrbState;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  className?: string;
}

export function PersonaOrb({
  persona,
  state,
  size = "md",
  onClick,
  className = ""
}: PersonaOrbProps) {
  const sizePx = size === "sm" ? 40 : size === "lg" ? 72 : 56;
  const dotPx = size === "sm" ? 8 : size === "lg" ? 14 : 12;

  const isSos = state === "sos";
  const isOffline = state === "offline";

  return (
    <motion.button
      type="button"
      aria-label={`Falar com ${persona === "leo" ? "Leo" : "Maya"}`}
      onClick={onClick}
      className={`relative flex items-center justify-center rounded-full transition-transform active:scale-95 ${className}`}
      style={{
        width: sizePx,
        height: sizePx,
        background: isSos
          ? "linear-gradient(145deg, rgba(255, 58, 92, 0.35), rgba(255, 58, 92, 0.15))"
          : isOffline
            ? "linear-gradient(145deg, rgba(138, 147, 160, 0.2), rgba(7, 11, 20, 0.6))"
            : "linear-gradient(145deg, rgba(200, 255, 0, 0.22), rgba(108, 99, 255, 0.24))",
        border: isSos
          ? "1.5px solid #FF3A5C"
          : isOffline
            ? "1px solid rgba(138, 147, 160, 0.4)"
            : "1.5px solid rgba(200, 255, 0, 0.6)",
        boxShadow: isSos
          ? "0 0 35px rgba(255, 58, 92, 0.4), inset 0 0 15px rgba(255, 58, 92, 0.2)"
          : isOffline
            ? "0 0 15px rgba(0, 0, 0, 0.5)"
            : "0 0 30px rgba(200, 255, 0, 0.18), inset 0 0 20px rgba(60, 215, 255, 0.12)"
      }}
      animate={
        isSos
          ? { scale: [1, 1.12, 1] }
          : state === "idle"
            ? { scale: [1, 1.035, 1] }
            : state === "thinking"
              ? { rotate: 360 }
              : state === "speaking"
                ? { scale: [1, 1.08, 1] }
                : undefined
      }
      transition={
        isSos
          ? { duration: 0.6, repeat: Infinity, ease: "easeInOut" }
          : state === "idle"
            ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
            : state === "thinking"
              ? { duration: 1.8, repeat: Infinity, ease: "linear" }
              : { duration: 0.8, repeat: Infinity, ease: "easeInOut" }
      }
    >
      {/* Listening pulse rings */}
      {state === "listening" && (
        <>
          <span className="absolute inset-0 rounded-full border border-[#3CD7FF]/60 animate-ping" />
          <span className="absolute -inset-2 rounded-full border border-[#C8FF00]/40 animate-pulse" />
        </>
      )}

      {/* Thinking orbital segment */}
      {state === "thinking" && (
        <span
          className="absolute inset-1 rounded-full border-2 border-t-[#C8FF00] border-r-transparent border-b-[#6C63FF] border-l-transparent animate-spin"
        />
      )}

      {/* Tool running telemetry ring */}
      {state === "tool" && (
        <span
          className="absolute inset-1 rounded-full border-2 border-dashed border-[#3CD7FF] animate-spin"
        />
      )}

      {/* Core glowing dot */}
      <AnimatePresence mode="wait">
        <motion.span
          key={state}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.2 }}
          className="rounded-full shadow-lg"
          style={{
            width: dotPx,
            height: dotPx,
            backgroundColor: isSos
              ? "#FF3A5C"
              : isOffline
                ? "#8A93A0"
                : state === "speaking"
                  ? "#3CD7FF"
                  : "#C8FF00",
            boxShadow: isSos
              ? "0 0 12px #FF3A5C"
              : isOffline
                ? "none"
                : "0 0 14px #C8FF00"
          }}
        />
      </AnimatePresence>
    </motion.button>
  );
}
