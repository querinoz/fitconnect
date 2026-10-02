import { Fragment, type ReactNode } from "react";

/**
 * A tiny element-tree → HTML serializer for the landing's purely presentational pieces (scene art,
 * map art, product-screen previews). Rendering them to a string and inserting it with
 * `dangerouslySetInnerHTML` keeps them out of the RSC payload as element trees (one string instead
 * of thousands of nodes to decode) and out of hydration entirely.
 *
 * Deliberately limited: host elements, fragments, arrays and plain function / forwardRef / memo
 * components that use no hooks and no context. Modules rendered through here opt out of the React
 * Compiler ("use no memo"), whose memo cache is a hook. Anything interactive stays a React island.
 */

const FORWARD_REF = Symbol.for("react.forward_ref");
const MEMO = Symbol.for("react.memo");

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const BOOLEAN_HTML = new Set(["hidden", "disabled", "checked", "selected", "readonly", "multiple", "open", "required", "autoplay", "muted", "loop", "playsinline", "inert"]);

const ATTR_NAMES: Record<string, string> = {
  className: "class",
  htmlFor: "for",
  tabIndex: "tabindex",
  readOnly: "readonly",
  playsInline: "playsinline",
  autoPlay: "autoplay",
  crossOrigin: "crossorigin",
  fetchPriority: "fetchpriority",
  srcSet: "srcset",
  xlinkHref: "xlink:href",
  xmlnsXlink: "xmlns:xlink"
};

/** SVG presentation attributes React writes in kebab-case. (viewBox, pathLength, gradientUnits… stay camelCase.) */
const KEBAB_SVG = new Set([
  "strokeWidth",
  "strokeLinecap",
  "strokeLinejoin",
  "strokeDasharray",
  "strokeDashoffset",
  "strokeOpacity",
  "strokeMiterlimit",
  "fillOpacity",
  "fillRule",
  "clipRule",
  "clipPath",
  "stopColor",
  "stopOpacity",
  "textAnchor",
  "dominantBaseline",
  "fontSize",
  "fontWeight",
  "fontFamily",
  "letterSpacing",
  "vectorEffect",
  "shapeRendering",
  "colorInterpolationFilters",
  "floodColor",
  "floodOpacity",
  "markerEnd",
  "markerStart",
  "paintOrder"
]);

const UNITLESS = new Set(["opacity", "zIndex", "flex", "flexGrow", "flexShrink", "fontWeight", "lineHeight", "order", "zoom", "fillOpacity", "strokeOpacity"]);

const kebab = (name: string) => name.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function styleText(style: Record<string, unknown>): string {
  return Object.entries(style)
    .filter(([, v]) => v !== null && v !== undefined && v !== false && v !== "")
    .map(([k, v]) => {
      const prop = k.startsWith("--") ? k : kebab(k);
      const value = typeof v === "number" && v !== 0 && !k.startsWith("--") && !UNITLESS.has(k) ? `${v}px` : String(v);
      return `${prop}:${value}`;
    })
    .join(";");
}

function attributes(props: Record<string, unknown>): string {
  let out = "";
  for (const [key, value] of Object.entries(props)) {
    if (key === "children" || key === "key" || key === "ref" || key === "dangerouslySetInnerHTML") continue;
    if (value === null || value === undefined || value === false) {
      // aria-* / data-* keep an explicit "false" (React does the same)
      if (value === false && (key.startsWith("aria-") || key.startsWith("data-"))) out += ` ${key}="false"`;
      continue;
    }
    if (typeof value === "function") continue; // event handlers never reach static markup
    if (key === "style" && typeof value === "object") {
      const css = styleText(value as Record<string, unknown>);
      if (css) out += ` style="${escapeHtml(css)}"`;
      continue;
    }
    const name = ATTR_NAMES[key] ?? (KEBAB_SVG.has(key) ? kebab(key) : key);
    if (value === true) {
      out += BOOLEAN_HTML.has(name.toLowerCase()) ? ` ${name}=""` : ` ${name}="true"`;
      continue;
    }
    out += ` ${name}="${escapeHtml(String(value))}"`;
  }
  return out;
}

type AnyElement = { type: unknown; props: Record<string, unknown> };

function isElement(node: unknown): node is AnyElement {
  return typeof node === "object" && node !== null && "type" in node && "props" in node && "$$typeof" in node;
}

export function renderStatic(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string") return escapeHtml(node);
  if (typeof node === "number" || typeof node === "bigint") return String(node);
  if (Array.isArray(node)) return node.map((n) => renderStatic(n as ReactNode)).join("");
  if (!isElement(node)) throw new Error("renderStatic: unsupported node");

  const { type, props } = node;
  if (type === Fragment) return renderStatic(props.children as ReactNode);
  if (typeof type === "function") return renderStatic((type as (p: unknown) => ReactNode)(props));
  if (typeof type === "object" && type !== null) {
    const t = type as { $$typeof?: symbol; render?: (p: unknown, r: unknown) => ReactNode; type?: unknown };
    if (t.$$typeof === FORWARD_REF && t.render) return renderStatic(t.render(props, null));
    if (t.$$typeof === MEMO) return renderStatic({ ...node, type: t.type } as unknown as ReactNode);
  }
  if (typeof type !== "string") throw new Error(`renderStatic: unsupported element type ${String(type)}`);

  const open = `<${type}${attributes(props)}`;
  if (VOID.has(type)) return `${open}>`;
  const inner = props.dangerouslySetInnerHTML as { __html?: string } | undefined;
  const children = inner?.__html ?? renderStatic(props.children as ReactNode);
  return `${open}>${children}</${type}>`;
}
