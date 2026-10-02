import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Device frames for product previews. Dependency-free so a client island (the device showcase)
 * can render them too. `html` takes pre-rendered screen markup (lib/landing/static-markup.ts).
 */

/**
 * What fills a frame's screen: pre-rendered markup (`html`), a static fragment injected near the
 * viewport (`src`, screen-loader.ts), or React children.
 */
function screenContent(children: ReactNode, html: string | undefined, src: string | undefined) {
  if (html !== undefined) return { dangerouslySetInnerHTML: { __html: html } };
  if (src !== undefined) return { "data-zl-screen-src": src };
  return { children };
}

export function PhoneFrame({
  children,
  html,
  src,
  label,
  width = "19rem",
  glow,
  className
}: {
  children?: ReactNode;
  /** Pre-rendered screen markup — keeps the preview out of hydration. */
  html?: string;
  /** Static fragment loaded shortly before the frame scrolls into view. */
  src?: string;
  label: string;
  width?: string;
  glow?: string;
  className?: string;
}) {
  return (
    <figure
      className={cn("zl-phone shrink-0", className)}
      style={{ ["--zl-phone-w" as string]: width, ...(glow ? { ["--zl-glow" as string]: glow } : {}) } as CSSProperties}
      aria-label={label}
      role="img"
    >
      <div className="zl-phone__screen" aria-hidden="true" {...screenContent(children, html, src)} />
    </figure>
  );
}

export function WatchFrame({ children, html, src, label, width = "8.5rem", className }: { children?: ReactNode; html?: string; src?: string; label: string; width?: string; className?: string }) {
  return (
    <figure className={cn("zl-watch shrink-0", className)} style={{ ["--zl-watch-w" as string]: width } as CSSProperties} aria-label={label} role="img">
      <div className="zl-watch__screen" aria-hidden="true" {...screenContent(children, html, src)} />
    </figure>
  );
}

export function DesktopFrame({ children, html, src, label, className }: { children?: ReactNode; html?: string; src?: string; label: string; className?: string }) {
  return (
    <figure className={cn("zl-desktop", className)} aria-label={label} role="img">
      <div className="zl-desktop__screen" aria-hidden="true" {...screenContent(children, html, src)} />
    </figure>
  );
}
