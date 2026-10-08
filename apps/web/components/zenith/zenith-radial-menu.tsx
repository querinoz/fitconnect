"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Barbell, ChartBar, ForkKnife, Gear, Heart, Moon, X, type Icon } from "@phosphor-icons/react";
import { ZN_MOTION, ZN_EASE, useZenithReducedMotion } from "./motion";
import { ZenithOrb, type ZenithPersonaFace } from "./zenith-orb";
import {
  RADIAL_BUTTON_FRACTION,
  RADIAL_CENTER_Y_FRACTION,
  RADIAL_CLOSE_FRACTION,
  RADIAL_ORB_FRACTION,
  radialItemCenters,
  radialWidth
} from "./radial-geometry";
import type { ZenithRadialLabels } from "./bar-labels";

export type ZenithRadialItem = { key: keyof Omit<ZenithRadialLabels, "title" | "close" | "orb">; href: string; icon: Icon };

/** Canva 02 order, clockwise from the top: Treino, Nutrição, Sono, Definições, Insights, Recuperação. */
export const ZENITH_RADIAL_ITEMS: ZenithRadialItem[] = [
  { key: "train", href: "/train", icon: Barbell },
  { key: "nutrition", href: "/nutrition", icon: ForkKnife },
  { key: "sleep", href: "/recovery", icon: Moon },
  { key: "settings", href: "/settings", icon: Gear },
  { key: "insights", href: "/insights", icon: ChartBar },
  { key: "recovery", href: "/recovery", icon: Heart }
];

function useViewport() {
  const [vp, setVp] = useState({ w: 390, h: 844 });
  useEffect(() => {
    const read = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return vp;
}

/**
 * Canva 02 "Orb global expandido": the Persona orb centred on a near-opaque Floor scrim with six
 * shortcuts on a dotted ellipse around it and a close button underneath. Opened by a long press on
 * the bar orb (or the context-menu key). Items scale in with a stagger; reduced motion shows them at once.
 */
export function ZenithRadialMenu({
  open,
  labels,
  onClose,
  onOrb,
  face = "leo"
}: {
  open: boolean;
  labels: ZenithRadialLabels;
  onClose: () => void;
  onOrb?: () => void;
  face?: ZenithPersonaFace;
}) {
  const router = useRouter();
  const reduced = useZenithReducedMotion();
  const { w: vw, h: vh } = useViewport();
  const firstRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    firstRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const w = radialWidth(vw);
  const button = RADIAL_BUTTON_FRACTION * w;
  const orb = RADIAL_ORB_FRACTION * w;
  const cy = vh * RADIAL_CENTER_Y_FRACTION;
  const centers = radialItemCenters(ZENITH_RADIAL_ITEMS.length, vw);
  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={labels.title}
      data-testid="zenith-radial-menu"
      className="zn-radial fixed inset-0 z-[70]"
      onClick={onClose}
    >
      <span
        aria-hidden
        className="zn-radial__guide"
        style={{ left: vw / 2 - 0.36 * w, top: cy - 0.5 * w, width: 0.72 * w, height: w }}
      />
      <span
        aria-hidden
        className="zn-radial__guide zn-radial__guide--inner"
        style={{ left: vw / 2 - 0.252 * w, top: cy - 0.252 * w, width: 0.504 * w, height: 0.504 * w }}
      />
      <button
        type="button"
        aria-label={labels.orb}
        className="zn-radial__orb"
        style={{ left: vw / 2 - orb / 2, top: cy - orb / 2, width: orb, height: orb }}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
          onOrb?.();
        }}
      >
        <ZenithOrb size={orb} face={face} />
      </button>
      {ZENITH_RADIAL_ITEMS.map((item, i) => {
        const [x, y] = centers[i]!;
        const IconCmp = item.icon;
        return (
          <motion.button
            key={item.key}
            ref={i === 0 ? firstRef : undefined}
            type="button"
            data-testid={`zenith-radial-${item.key}`}
            className="zn-radial__item"
            style={{ left: vw / 2 + x - (button + 36) / 2, top: cy + y - button / 2, width: button + 36 }}
            initial={reduced ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={
              reduced ? { duration: 0 } : { duration: ZN_MOTION.radialMenuMs / 1000, delay: (i * ZN_MOTION.staggerMs) / 1000, ease: ZN_EASE }
            }
            onClick={(e) => {
              e.stopPropagation();
              go(item.href);
            }}
          >
            <span className="zn-radial__disc" style={{ width: button, height: button }}>
              <IconCmp size={Math.round(button * 0.36)} weight="regular" aria-hidden />
            </span>
            <span className="zn-radial__label">{labels[item.key]}</span>
          </motion.button>
        );
      })}
      <button
        type="button"
        aria-label={labels.close}
        data-testid="zenith-radial-close"
        className="zn-radial__close"
        style={{ left: vw / 2 - 26, top: cy + RADIAL_CLOSE_FRACTION * w - 26 }}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      >
        <X size={22} aria-hidden />
      </button>
    </div>
  );
}
