import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ZenithSheetProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
  /** Show the grab handle (Canva map sheet). */
  handle?: boolean;
};

/**
 * Canva bottom sheet chrome — 24px top radius, hairline rim, glass fill, grab handle.
 * Non-modal: it sits on top of a surface (map) rather than trapping focus.
 */
export function ZenithSheet({ children, handle = true, className, ...props }: ZenithSheetProps) {
  return (
    <section
      data-zenith-sheet=""
      className={cn(
        "eos-glass zenith-glass rounded-t-[var(--zenith-radius-sheet)] border border-b-0 border-white/10 px-4 pb-4 pt-2",
        className
      )}
      data-intensity="premium"
      {...props}
    >
      {handle ? <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" aria-hidden /> : null}
      {children}
    </section>
  );
}
