import { deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import {
  assertMapCanvasNotSingleColour,
  assertMapCanvasPainted,
  colourStats,
  isSingleColour,
  rgbFromPng
} from "./canvas-colour";

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of buf) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), 8 + data.length);
  return out;
}

/** 8-bit RGB PNG, filter None, two pixels per the given colours. */
function rgbPng(pixels: Array<[number, number, number]>, width: number): Buffer {
  const height = pixels.length / width;
  const raw = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    const row = y * (1 + width * 3);
    raw[row] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixels[y * width + x]!;
      const i = row + 1 + x * 3;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0))
  ]);
}

const black = new Uint8Array([12, 12, 12, 12, 12, 12]);
const tiles = new Uint8Array([12, 12, 12, 27, 27, 29, 80, 80, 90]);

describe("map canvas single-colour gate", () => {
  it("fails when the map canvas is a single colour", () => {
    expect(isSingleColour(black)).toBe(true);
    expect(colourStats(black).dominant).toEqual([12, 12, 12]);
    expect(() => assertMapCanvasNotSingleColour(black)).toThrow(/single colour rgb\(12,12,12\)/);
    expect(() => assertMapCanvasPainted(black)).toThrow(/single colour/);
  });

  it("passes when the canvas has more than one colour", () => {
    expect(isSingleColour(tiles)).toBe(false);
    expect(() => assertMapCanvasNotSingleColour(tiles)).not.toThrow();
  });

  it("rejects a near-uniform canvas and a uniform png", () => {
    const mostlyBlack = new Uint8Array(16 * 3);
    mostlyBlack.fill(12);
    mostlyBlack[0] = 27;
    mostlyBlack[1] = 27;
    mostlyBlack[2] = 29;
    expect(() => assertMapCanvasPainted(mostlyBlack)).toThrow(/near-uniform/);

    const png = rgbPng(
      [
        [12, 12, 12],
        [12, 12, 12]
      ],
      2
    );
    const rgb = rgbFromPng(png);
    expect(Array.from(rgb)).toEqual([12, 12, 12, 12, 12, 12]);
    expect(() => assertMapCanvasNotSingleColour(rgb)).toThrow(/single colour/);
  });

  it("decodes a multi-colour png", () => {
    const png = rgbPng(
      [
        [12, 12, 12],
        [27, 27, 29],
        [180, 180, 170],
        [40, 90, 70]
      ],
      2
    );
    const rgb = rgbFromPng(png);
    expect(colourStats(rgb).unique).toBe(4);
    expect(() => assertMapCanvasNotSingleColour(rgb)).not.toThrow();
  });
});
