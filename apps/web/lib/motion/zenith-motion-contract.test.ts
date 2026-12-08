import { describe, expect, it } from "vitest";
import { ZENITH_MOTION, motionDurations } from "@fitconnect/zenith-os";
import { EOS_MOTION } from "@/lib/design-system/tokens";
import { eliteFadeUp, muteEliteMotion } from "@/lib/motion/elite-motion";

describe("Zenith motion contract", () => {
  it("keeps the web duration ladder on the zenith-os tokens", () => {
    expect(EOS_MOTION.duration.micro).toBe(ZENITH_MOTION.microMs / 1000);
    expect(EOS_MOTION.duration.ui).toBe(ZENITH_MOTION.uiMs / 1000);
    expect(EOS_MOTION.duration.screen).toBe(ZENITH_MOTION.screenMs / 1000);
    expect(EOS_MOTION.easeOut).toEqual([0.16, 1, 0.3, 1]);
  });

  it("zeroes durations when motion is reduced", () => {
    expect(motionDurations(true)).toEqual({ microMs: 0, uiMs: 0, screenMs: 0 });
    expect(muteEliteMotion(eliteFadeUp, true).transition).toEqual({ duration: 0 });
  });
});
