import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type GlassGlow = "volt" | "iris" | "telemetry";

export type GlassCardProps = HTMLAttributes<HTMLElement> & {
  /** Element to render (div, section, article, li...). */
  as?: ElementType;
  /** Position in a list: staggers the entrance (capped at 8). */
  index?: number;
  /** Real backdrop blur. Off by default: the blur budget is three layers per screen. */
  blur?: boolean;
  /** Neon halo for the hero card or an active state. */
  glow?: GlassGlow;
  /** Press feedback (scale 0.96) for tappable cards. */
  interactive?: boolean;
  /** Staggered rise-in entrance (CSS, collapses under reduced motion). */
  enter?: boolean;
  children?: ReactNode;
};

/**
 * Zenith glass surface: translucent fill over the atmosphere, 1px light-catching gradient border,
 * inner top highlight and a soft shadow. Pure CSS (zenith-depth.css), so it works in server
 * components and costs no JavaScript.
 */
export function GlassCard({
  as: Tag = "div",
  index,
  blur = false,
  glow,
  interactive = false,
  enter = true,
  className,
  style,
  children,
  ...rest
}: GlassCardProps) {
  const merged: CSSProperties | undefined =
    index === undefined
      ? style
      : ({ ...style, ["--zn-i" as string]: Math.min(Math.max(index, 0), 8) } as CSSProperties);
  return (
    <Tag
      data-zn-glass=""
      className={cn(
        "zn-glass",
        blur && "zn-glass--blur",
        glow && `zn-glow-${glow}`,
        interactive && "zn-pressable",
        enter && "zn-rise",
        className
      )}
      style={merged}
      {...rest}
    >
      {children}
    </Tag>
  );
}
