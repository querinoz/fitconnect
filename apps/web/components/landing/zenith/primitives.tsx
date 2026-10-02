import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { stopFor, type LandingChapterId } from "@/lib/landing/scene-journey";
import { cn } from "@/lib/utils";

/** Declares which sport carries a chapter and its phase of the story (read by the scene engine). */
export function sceneAttrs(chapter: LandingChapterId) {
  const stop = stopFor(chapter);
  return { "data-zl-scene": stop.scene, "data-zl-arc": String(stop.arc) } as const;
}

/** Section header: index · eyebrow · headline · body. One `h2` per chapter. */
/**
 * Longest word (in characters) across headline lines. Display type is sized so that word always fits its
 * column in every locale (e.g. ES "ENTRENAMIENTO,"), instead of breaking mid-word.
 */
export function fitChars(...lines: unknown[]): number {
  let longest = 1;
  for (const line of lines) {
    if (typeof line !== "string") continue;
    for (const word of line.split(/\s+/)) longest = Math.max(longest, word.length);
  }
  return longest;
}

export function SectionHeader({
  index,
  total,
  eyebrow,
  title,
  body,
  id,
  align = "left",
  accent = "voltline",
  className
}: {
  index: number;
  total: number;
  eyebrow: string;
  title: ReactNode;
  body?: string;
  id?: string;
  align?: "left" | "center";
  accent?: "voltline" | "telemetry" | "iris" | "connect";
  className?: string;
}) {
  const accentClass = {
    voltline: "text-eos-voltline",
    telemetry: "text-eos-telemetry",
    iris: "text-eos-iris-soft",
    connect: "text-eos-connect"
  }[accent];
  return (
    <header className={cn("zl-fit flex flex-col gap-5", align === "center" && "items-center text-center", className)}>
      <p className="zl-mono flex items-center gap-3 text-eos-on-surface-subtle" data-zl-reveal>
        <span className={accentClass}>{String(index).padStart(2, "0")}</span>
        <span aria-hidden className="h-px w-8 bg-current opacity-40" />
        <span>{eyebrow}</span>
        <span className="sr-only">
          {" "}
          ({index} / {total})
        </span>
      </p>
      <h2 id={id} className={cn("zl-display zl-h2 max-w-[18ch] text-balance", align === "center" && "mx-auto")} data-zl-reveal style={{ ["--zl-i" as string]: 1, ["--zl-fit-chars" as string]: fitChars(title) } as CSSProperties}>
        {title}
      </h2>
      {body ? (
        <p className={cn("zl-lead", align === "center" && "mx-auto")} data-zl-reveal style={{ ["--zl-i" as string]: 2 } as CSSProperties}>
          {body}
        </p>
      ) : null}
    </header>
  );
}

export function CtaLink({
  href,
  children,
  variant = "primary",
  className,
  arrow = variant === "primary"
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
  arrow?: boolean;
}) {
  return (
    <Link href={href} prefetch={false} data-zl-magnetic className={cn("zl-btn", variant === "primary" ? "zl-btn--primary" : "zl-btn--ghost", className)}>
      {children}
      {arrow ? <ArrowRight className="h-4 w-4" aria-hidden /> : null}
    </Link>
  );
}

export function PreviewTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("zl-preview-tag zl-mono text-[0.625rem] text-eos-on-surface-muted", className)}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-eos-telemetry" />
      {children}
    </span>
  );
}

/** Phone frame. `label` is announced; the screen itself is decorative. */
export { DesktopFrame, PhoneFrame, WatchFrame } from "./frames";
