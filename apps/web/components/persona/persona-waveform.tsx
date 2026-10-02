"use client";

import { motion } from "motion/react";

interface PersonaWaveformProps {
  active: boolean;
  barCount?: number;
  className?: string;
}

export function PersonaWaveform({
  active,
  barCount = 18,
  className = ""
}: PersonaWaveformProps) {
  const bars = Array.from({ length: barCount }, (_, i) => i);

  return (
    <div className={`flex items-center justify-center gap-1.5 h-12 ${className}`}>
      {bars.map((i) => {
        const baseHeight = 6 + (Math.sin((i / barCount) * Math.PI) * 16);
        return (
          <motion.div
            key={i}
            className="w-1 rounded-full bg-gradient-to-t from-[#6C63FF] via-[#3CD7FF] to-[#C8FF00]"
            animate={
              active
                ? {
                    height: [
                      baseHeight,
                      Math.max(6, Math.min(36, baseHeight * (1 + Math.sin(i * 1.3) * 0.8))),
                      baseHeight
                    ]
                  }
                : { height: 4 }
            }
            transition={
              active
                ? {
                    duration: 0.6 + (i % 4) * 0.15,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: (i % 6) * 0.08
                  }
                : { duration: 0.3 }
            }
          />
        );
      })}
    </div>
  );
}
