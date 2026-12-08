export type GlassLevel = 0 | 1 | 2 | 3;

export type GlassContract = {
  level: GlassLevel;
  blurPx: number;
  displacement: number;
  /** What to render when the requested level cannot run. */
  fallback: GlassLevel;
  /** Level 3 stays out of the product runtime until a bounded scene exists. */
  runtime: "css" | "svg-sample" | "off";
};

export function glassContract(level: GlassLevel): GlassContract {
  if (level === 0) return { level, blurPx: 0, displacement: 0, fallback: 0, runtime: "css" };
  if (level === 1) return { level, blurPx: 16, displacement: 0, fallback: 0, runtime: "css" };
  if (level === 2) return { level, blurPx: 10, displacement: 12, fallback: 1, runtime: "svg-sample" };
  return { level, blurPx: 0, displacement: 0, fallback: 1, runtime: "off" };
}
