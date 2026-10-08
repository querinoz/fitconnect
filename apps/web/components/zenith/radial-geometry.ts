/**
 * Canva 02 "Orb global expandido", measured on the frame as fractions of the screen width W
 * (same numbers as Android ZenithRadialMenu): buttons 0.24W, orb 0.36W centred at 45.8 % of
 * the screen height, close button 0.88W below the centre, W capped at 430 px.
 */
export const RADIAL_BUTTON_FRACTION = 0.24;
export const RADIAL_ORB_FRACTION = 0.36;
export const RADIAL_CENTER_Y_FRACTION = 0.458;
export const RADIAL_CLOSE_FRACTION = 0.88;
export const RADIAL_MAX_WIDTH = 430;

/** Button centres (x right, y down) as fractions of W, clockwise from the top like Canva 02. */
export const RADIAL_CANVA_POSITIONS: ReadonlyArray<readonly [number, number]> = [
  [0, -0.53], // Treino
  [0.34, -0.3], // Nutrição
  [0.34, 0.25], // Sono
  [0, 0.52], // Definições
  [-0.34, 0.25], // Insights
  [-0.34, -0.3] // Recuperação
];

export function radialWidth(viewportWidth: number): number {
  return Math.min(viewportWidth, RADIAL_MAX_WIDTH);
}

/** Button centres in px relative to the orb centre. Six items use the Canva positions; other counts an ellipse. */
export function radialItemCenters(count: number, viewportWidth: number): Array<[number, number]> {
  if (count <= 0) return [];
  const w = radialWidth(viewportWidth);
  if (count === RADIAL_CANVA_POSITIONS.length) return RADIAL_CANVA_POSITIONS.map(([x, y]) => [x * w, y * w]);
  return Array.from({ length: count }, (_, i) => {
    const a = ((-90 + (360 * i) / count) * Math.PI) / 180;
    return [0.36 * w * Math.cos(a), 0.5 * w * Math.sin(a)] as [number, number];
  });
}
