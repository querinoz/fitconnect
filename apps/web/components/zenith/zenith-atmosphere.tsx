/**
 * Layer 1 of the Zenith depth system: Floor plus soft radial glows in palette hues.
 * Fixed, behind content, no pointer events. Pure CSS, no JavaScript.
 */
export function ZenithAtmosphere() {
  return <div className="zn-atmosphere-layer" aria-hidden data-testid="zenith-atmosphere" />;
}
