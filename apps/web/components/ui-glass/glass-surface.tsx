import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type GlassSurfaceProps = HTMLAttributes<HTMLDivElement> & {
  /** Chrome (rail, bar, sheet) may blur. Cards stay translucent so lists do not stack blur layers. */
  chrome?: boolean;
};

/**
 * ZENITH glass primitive.
 * Scrim is Floor #070B14 at 78% so text stays AA on top of backdrop-blur.
 * Voltline is never used as the fill — it stays the accent.
 */
export function GlassSurface({ chrome = false, className, children, ...props }: GlassSurfaceProps) {
  return (
    <div className={cn(chrome ? "fc-glass-chrome" : "fc-glass", className)} {...props}>
      {children}
    </div>
  );
}
