import { inflateSync } from "node:zlib";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export type RgbStats = {
  unique: number;
  dominantShare: number;
  dominant: readonly [number, number, number];
  pixels: number;
};

export function colourStats(rgb: Uint8Array): RgbStats {
  if (rgb.length === 0 || rgb.length % 3 !== 0) {
    throw new Error("rgb buffer length must be a positive multiple of 3");
  }
  const counts = new Map<number, number>();
  const pixels = rgb.length / 3;
  for (let i = 0; i < rgb.length; i += 3) {
    const key = ((rgb[i] ?? 0) << 16) | ((rgb[i + 1] ?? 0) << 8) | (rgb[i + 2] ?? 0);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  let dominantKey = 0;
  let dominantCount = 0;
  for (const [key, count] of counts) {
    if (count > dominantCount) {
      dominantCount = count;
      dominantKey = key;
    }
  }
  return {
    unique: counts.size,
    dominantShare: dominantCount / pixels,
    dominant: [(dominantKey >> 16) & 255, (dominantKey >> 8) & 255, dominantKey & 255],
    pixels
  };
}

export function isSingleColour(rgb: Uint8Array): boolean {
  return colourStats(rgb).unique <= 1;
}

/** Fails the map gate when the canvas never painted anything but the background. */
export function assertMapCanvasNotSingleColour(rgb: Uint8Array): void {
  const stats = colourStats(rgb);
  if (stats.unique <= 1) {
    const [r, g, b] = stats.dominant;
    throw new Error(`map canvas is a single colour rgb(${r},${g},${b})`);
  }
}

/**
 * Evidence gate: a black shell is one colour, or one colour plus a few marker
 * pixels. Real OpenFreeMap tiles are not near-uniform.
 */
export function assertMapCanvasPainted(rgb: Uint8Array): void {
  assertMapCanvasNotSingleColour(rgb);
  const stats = colourStats(rgb);
  if (stats.unique < 16 || stats.dominantShare > 0.985) {
    const [r, g, b] = stats.dominant;
    throw new Error(
      `map canvas is near-uniform rgb(${r},${g},${b}) ${stats.unique} colours, dominant ${(stats.dominantShare * 100).toFixed(1)}%`
    );
  }
}

function paeth(left: number, up: number, upLeft: number): number {
  const estimate = left + up - upLeft;
  const distLeft = Math.abs(estimate - left);
  const distUp = Math.abs(estimate - up);
  const distUpLeft = Math.abs(estimate - upLeft);
  if (distLeft <= distUp && distLeft <= distUpLeft) return left;
  if (distUp <= distUpLeft) return up;
  return upLeft;
}

function readChunks(png: Buffer): Map<string, Buffer[]> {
  if (png.length < 8 || !png.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("not a png");
  }
  const chunks = new Map<string, Buffer[]>();
  let offset = 8;
  while (offset + 12 <= png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.subarray(offset + 4, offset + 8).toString("ascii");
    const end = offset + 8 + length;
    if (end + 4 > png.length) throw new Error("truncated png chunk");
    const data = Buffer.from(png.subarray(offset + 8, end));
    const list = chunks.get(type) ?? [];
    list.push(data);
    chunks.set(type, list);
    offset = end + 4;
    if (type === "IEND") break;
  }
  return chunks;
}

/** Decode an 8-bit RGB or RGBA PNG (Playwright canvas screenshots) to packed RGB. */
export function rgbFromPng(png: Buffer): Uint8Array {
  const chunks = readChunks(png);
  const ihdr = chunks.get("IHDR")?.[0];
  if (!ihdr || ihdr.length < 13) throw new Error("png missing IHDR");
  const width = ihdr.readUInt32BE(0);
  const height = ihdr.readUInt32BE(4);
  const bitDepth = ihdr[8];
  const colorType = ihdr[9];
  const interlace = ihdr[12];
  if (bitDepth !== 8 || interlace !== 0 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`unsupported png bitDepth=${bitDepth} colorType=${colorType} interlace=${interlace}`);
  }
  const idatParts = chunks.get("IDAT");
  if (!idatParts?.length) throw new Error("png missing IDAT");
  const inflated = inflateSync(Buffer.concat(idatParts));
  const channels = colorType === 6 ? 4 : 3;
  const stride = width * channels;
  const expected = height * (stride + 1);
  if (inflated.length < expected) {
    throw new Error(`png image data truncated (${inflated.length} < ${expected})`);
  }
  const rgb = new Uint8Array(width * height * 3);
  const prev = new Uint8Array(stride);
  const row = new Uint8Array(stride);
  let src = 0;
  for (let y = 0; y < height; y++) {
    const filter = inflated[src++] ?? 0;
    if (filter > 4) throw new Error(`unsupported png filter ${filter}`);
    for (let i = 0; i < stride; i++) {
      const raw = inflated[src++] ?? 0;
      const left = i >= channels ? (row[i - channels] ?? 0) : 0;
      const up = prev[i] ?? 0;
      const upLeft = i >= channels ? (prev[i - channels] ?? 0) : 0;
      let value = raw;
      if (filter === 1) value = (raw + left) & 255;
      else if (filter === 2) value = (raw + up) & 255;
      else if (filter === 3) value = (raw + Math.floor((left + up) / 2)) & 255;
      else if (filter === 4) value = (raw + paeth(left, up, upLeft)) & 255;
      row[i] = value;
    }
    for (let x = 0; x < width; x++) {
      const source = x * channels;
      const dest = (y * width + x) * 3;
      rgb[dest] = row[source] ?? 0;
      rgb[dest + 1] = row[source + 1] ?? 0;
      rgb[dest + 2] = row[source + 2] ?? 0;
    }
    prev.set(row);
  }
  return rgb;
}
