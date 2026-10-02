import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";

export type ZenithButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
};

/**
 * Canva Voltline primary CTA — pill, 48px min height, floor text on volt fill.
 */
export function ZenithButton({
  variant = "primary",
  className,
  children,
  ...props
}: ZenithButtonProps) {
  return (
    <button
      type="button"
      data-zenith-button={variant}
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold tracking-wide transition-opacity disabled:opacity-40",
        variant === "primary" &&
          "bg-[var(--zenith-voltline,#C8FF00)] text-[var(--zenith-floor,#070B14)] shadow-[0_10px_28px_-4px_rgba(200,255,0,0.35)]",
        variant === "secondary" &&
          "border border-white/15 bg-white/[0.06] text-white",
        variant === "ghost" && "text-white/70 hover:text-white",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
