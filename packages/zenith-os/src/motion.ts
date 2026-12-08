export const ZENITH_MOTION = {
  microMs: 120,
  uiMs: 220,
  screenMs: 280,
  easeOut: "cubic-bezier(0.16, 1, 0.3, 1)"
} as const;

export function motionDurations(reduced: boolean) {
  if (reduced) return { microMs: 0, uiMs: 0, screenMs: 0 };
  return {
    microMs: ZENITH_MOTION.microMs,
    uiMs: ZENITH_MOTION.uiMs,
    screenMs: ZENITH_MOTION.screenMs
  };
}
