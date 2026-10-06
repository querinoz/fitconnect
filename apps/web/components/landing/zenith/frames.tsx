import type { CSSProperties, ReactNode } from "react";
import DOMPurify from "isomorphic-dompurify";
import { cn } from "@/lib/utils";

/**
 * Device frames for product previews. Safe to import from a client island (the device showcase).
 * `html` is pre-rendered screen markup (lib/landing/static-markup.ts) and is sanitized before
 * it is inserted.
 */

/**
 * HTML + SVG profiles cover what `renderStatic` emits (div/span/svg, class, style, aria-*).
 * DOMPurify strips script, event handlers, and javascript: URLs. Style *elements* are forbidden.
 * Style *attributes* are kept only when every declaration is a presentational length or the
 * `inline-size` keyword the desktop frame uses — so `url()` and `javascript:` cannot survive.
 */
const SCREEN_HTML_CONFIG = {
  USE_PROFILES: { html: true, svg: true, svgFilters: true },
  FORBID_TAGS: ["script", "iframe", "object", "embed", "foreignObject", "form", "input", "textarea", "button", "select", "link", "meta", "base", "style"],
  ALLOW_DATA_ATTR: false
};

const SAFE_STYLE_PROP = /^[a-z][a-z0-9-]*$/i;
const SAFE_STYLE_VALUE = /^(?:-?\d*\.?\d+(?:em|px|rem|%|cqw|cqh|vw|vh)?|inline-size)$/i;

/** True when a style attribute cannot carry a URL, expression, or other active CSS. */
function isPresentationalStyle(value: string): boolean {
  const decls = value.split(";").map((part) => part.trim()).filter(Boolean);
  if (decls.length === 0) return false;
  return decls.every((decl) => {
    const splitAt = decl.indexOf(":");
    if (splitAt <= 0) return false;
    const prop = decl.slice(0, splitAt).trim();
    const val = decl.slice(splitAt + 1).trim();
    return SAFE_STYLE_PROP.test(prop) && SAFE_STYLE_VALUE.test(val);
  });
}

function keepPresentationalStyle(_node: Element, data: { attrName: string; attrValue: string; keepAttr?: boolean }) {
  if (data.attrName === "style" && !isPresentationalStyle(data.attrValue)) data.keepAttr = false;
}

DOMPurify.addHook("uponSanitizeAttribute", keepPresentationalStyle);

/** Screen HTML with scripts, handlers, and active CSS removed. */
export function sanitizeScreenHtml(html: string): string {
  return DOMPurify.sanitize(html, SCREEN_HTML_CONFIG);
}

/**
 * What fills a frame's screen: sanitized pre-rendered markup (`html`), a static fragment injected
 * near the viewport (`src`, screen-loader.ts), or React children.
 */
function screenContent(children: ReactNode, html: string | undefined, src: string | undefined) {
  // The sink must call DOMPurify.sanitize directly. Semgrep's taint rule only treats that
  // call as a sanitizer; a wrapper does not clear the finding.
  if (html !== undefined) return { dangerouslySetInnerHTML: { __html: DOMPurify.sanitize(html, SCREEN_HTML_CONFIG) } };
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
