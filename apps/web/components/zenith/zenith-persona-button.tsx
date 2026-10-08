"use client";

import { useId, useRef } from "react";
import { ZenithOrb, type ZenithOrbState, type ZenithPersonaFace } from "./zenith-orb";

/** Long-press threshold for the floating Persona (opens the Persona chat directly). */
export const PERSONA_LONG_PRESS_MS = 450;
/** Owner decision 28: small floating Persona, 48px. */
export const PERSONA_BUTTON_SIZE = 48;

/** Routes where the floating Persona would cover a primary CTA, so it hides (reachable from Mais). */
export const PERSONA_HIDDEN_ROUTES = ["/map", "/train"];

export function personaHiddenOn(pathname: string): boolean {
  return PERSONA_HIDDEN_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

/**
 * Persona floating button (owner decision 28): the code-built orb (Leo/Maya face, Iris ring,
 * idle/listening/thinking/speaking, reduced motion respected) at 48px, bottom-right, 8px above the
 * bar and inside the safe area. Tap = onPress (athlete: radial shortcuts; coach: Persona);
 * long press / Shift+F10 = onLongPress (Persona chat). Small screens only.
 */
export function ZenithPersonaButton({
  label,
  hint,
  onPress,
  onLongPress,
  state = "idle",
  face = "leo"
}: {
  label: string;
  hint?: string;
  onPress: () => void;
  onLongPress?: () => void;
  state?: ZenithOrbState;
  face?: ZenithPersonaFace;
}) {
  const hintId = useId();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longFired = useRef(false);
  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const fireLong = () => {
    longFired.current = true;
    clear();
    onLongPress?.();
  };
  return (
    <div className="zn-persona-fab lg:hidden" data-testid="zenith-persona-fab">
      <button
        type="button"
        aria-label={label}
        aria-describedby={hint && onLongPress ? hintId : undefined}
        aria-keyshortcuts={onLongPress ? "Shift+F10" : undefined}
        data-testid="zenith-orb-button"
        className="zn-persona-fab__button zn-pressable"
        onPointerDown={() => {
          longFired.current = false;
          if (!onLongPress) return;
          clear();
          timer.current = setTimeout(fireLong, PERSONA_LONG_PRESS_MS);
        }}
        onPointerUp={clear}
        onPointerLeave={clear}
        onPointerCancel={clear}
        onContextMenu={(e) => {
          if (!onLongPress) return;
          e.preventDefault();
          fireLong();
        }}
        onKeyDown={(e) => {
          if (onLongPress && (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10"))) {
            e.preventDefault();
            fireLong();
          }
        }}
        onClick={() => {
          if (longFired.current) {
            longFired.current = false;
            return;
          }
          onPress();
        }}
      >
        <ZenithOrb size={PERSONA_BUTTON_SIZE} state={state} face={face} />
      </button>
      {hint && onLongPress ? (
        <span id={hintId} className="sr-only">
          {hint}
        </span>
      ) : null}
    </div>
  );
}
