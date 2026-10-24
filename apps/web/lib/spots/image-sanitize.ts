/**
 * Server-side photo sanitising for spot uploads (OWASP File Upload cheat sheet):
 *  - the real format is sniffed from magic bytes (Content-Type and file name are ignored);
 *  - only JPEG, PNG and WebP are accepted (no SVG/HTML/GIF/HEIC);
 *  - size and pixel dimensions are bounded;
 *  - metadata is removed by rewriting the container: JPEG APP1..APP15 (EXIF/GPS, XMP, IPTC)
 *    and COM segments, PNG ancillary text/time/eXIf chunks, WebP EXIF/XMP chunks.
 * The pixel data is copied unchanged (no decode), so no new decoder attack surface is added.
 */

export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PHOTO_MAX_DIMENSION = 8000;
export const PHOTO_MIN_DIMENSION = 64;

export type SanitizedImage = { mime: "image/jpeg" | "image/png" | "image/webp"; bytes: Uint8Array; width: number; height: number };
export type SanitizeError =
  | "empty"
  | "too_large"
  | "unsupported_format"
  | "corrupt"
  | "dimensions_out_of_range";

export function sniffImage(b: Uint8Array): SanitizedImage["mime"] | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return "image/png";
  if (b.length >= 12 && ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") return "image/webp";
  return null;
}

function ascii(b: Uint8Array, off: number, len: number): string {
  let s = "";
  for (let i = off; i < off + len && i < b.length; i++) s += String.fromCharCode(b[i]);
  return s;
}
const u16be = (b: Uint8Array, o: number) => (b[o] << 8) | b[o + 1];
const u32be = (b: Uint8Array, o: number) => ((b[o] << 24) >>> 0) + (b[o + 1] << 16) + (b[o + 2] << 8) + b[o + 3];
const u32le = (b: Uint8Array, o: number) => b[o] + (b[o + 1] << 8) + (b[o + 2] << 16) + ((b[o + 3] << 24) >>> 0);
const u24le = (b: Uint8Array, o: number) => b[o] + (b[o + 1] << 8) + (b[o + 2] << 16);

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

function stripJpeg(b: Uint8Array): { bytes: Uint8Array; width: number; height: number } | null {
  const parts: Uint8Array[] = [b.subarray(0, 2)];
  let i = 2;
  let width = 0;
  let height = 0;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker === 0xd9) {
      parts.push(b.subarray(i, i + 2));
      break;
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      parts.push(b.subarray(i, i + 2));
      i += 2;
      continue;
    }
    const len = u16be(b, i + 2);
    if (len < 2 || i + 2 + len > b.length) return null;
    const seg = b.subarray(i, i + 2 + len);
    // SOF0..SOF15 (except DHT C4, JPG C8, DAC CC) carry dimensions.
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      height = u16be(b, i + 5);
      width = u16be(b, i + 7);
    }
    const isApp = marker >= 0xe1 && marker <= 0xef; // keep APP0 (JFIF); drop APP1 EXIF/XMP .. APP15
    const keepAdobe = marker === 0xee; // APP14 Adobe: colour transform flag needed for CMYK/YCCK
    const isIcc = marker === 0xe2 && ascii(b, i + 4, 11) === "ICC_PROFILE";
    if ((isApp && !keepAdobe && !isIcc) || marker === 0xfe) {
      i += 2 + len;
      continue;
    }
    parts.push(seg);
    i += 2 + len;
    if (marker === 0xda) {
      // Entropy-coded data until EOI; copy the rest verbatim.
      parts.push(b.subarray(i));
      break;
    }
  }
  if (!width || !height) return null;
  return { bytes: concat(parts), width, height };
}

const PNG_KEEP = new Set(["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "gAMA", "cHRM", "sRGB", "iCCP", "sBIT", "pHYs", "bKGD"]);

function stripPng(b: Uint8Array): { bytes: Uint8Array; width: number; height: number } | null {
  const parts: Uint8Array[] = [b.subarray(0, 8)];
  let i = 8;
  let width = 0;
  let height = 0;
  let sawEnd = false;
  while (i + 12 <= b.length) {
    const len = u32be(b, i);
    const type = ascii(b, i + 4, 4);
    if (i + 12 + len > b.length) return null;
    if (type === "IHDR") {
      width = u32be(b, i + 8);
      height = u32be(b, i + 12);
    }
    if (PNG_KEEP.has(type)) parts.push(b.subarray(i, i + 12 + len));
    i += 12 + len;
    if (type === "IEND") {
      sawEnd = true;
      break;
    }
  }
  if (!sawEnd || !width || !height) return null;
  return { bytes: concat(parts), width, height };
}

function stripWebp(b: Uint8Array): { bytes: Uint8Array; width: number; height: number } | null {
  const chunks: Uint8Array[] = [];
  let i = 12;
  let width = 0;
  let height = 0;
  let vp8xIndex = -1;
  while (i + 8 <= b.length) {
    const type = ascii(b, i, 4);
    const len = u32le(b, i + 4);
    const padded = len + (len & 1);
    if (i + 8 + len > b.length) return null;
    const chunk = b.subarray(i, Math.min(b.length, i + 8 + padded));
    if (type === "VP8X") {
      width = u24le(b, i + 12) + 1;
      height = u24le(b, i + 15) + 1;
      vp8xIndex = chunks.length;
      chunks.push(new Uint8Array(chunk));
    } else if (type === "VP8 ") {
      if (!width) {
        width = (b[i + 14] | (b[i + 15] << 8)) & 0x3fff;
        height = (b[i + 16] | (b[i + 17] << 8)) & 0x3fff;
      }
      chunks.push(chunk);
    } else if (type === "VP8L") {
      if (!width) {
        const bits = u32le(b, i + 9);
        width = (bits & 0x3fff) + 1;
        height = ((bits >> 14) & 0x3fff) + 1;
      }
      chunks.push(chunk);
    } else if (type !== "EXIF" && type !== "XMP ") {
      chunks.push(chunk);
    }
    i += 8 + padded;
  }
  if (vp8xIndex >= 0) {
    // Clear the EXIF (0x08) and XMP (0x04) flags now that those chunks are gone.
    chunks[vp8xIndex][8] &= ~(0x08 | 0x04);
  }
  if (!width || !height) return null;
  const body = concat(chunks);
  const header = new Uint8Array(12);
  header.set([0x52, 0x49, 0x46, 0x46]);
  const size = body.length + 4;
  header[4] = size & 0xff;
  header[5] = (size >> 8) & 0xff;
  header[6] = (size >> 16) & 0xff;
  header[7] = (size >>> 24) & 0xff;
  header.set([0x57, 0x45, 0x42, 0x50], 8);
  return { bytes: concat([header, body]), width, height };
}

export function sanitizeImage(input: Uint8Array): { ok: true; image: SanitizedImage } | { ok: false; error: SanitizeError } {
  if (!input || input.length === 0) return { ok: false, error: "empty" };
  if (input.length > PHOTO_MAX_BYTES) return { ok: false, error: "too_large" };
  const mime = sniffImage(input);
  if (!mime) return { ok: false, error: "unsupported_format" };
  const r = mime === "image/jpeg" ? stripJpeg(input) : mime === "image/png" ? stripPng(input) : stripWebp(input);
  if (!r) return { ok: false, error: "corrupt" };
  if (r.width < PHOTO_MIN_DIMENSION || r.height < PHOTO_MIN_DIMENSION || r.width > PHOTO_MAX_DIMENSION || r.height > PHOTO_MAX_DIMENSION) {
    return { ok: false, error: "dimensions_out_of_range" };
  }
  return { ok: true, image: { mime, bytes: r.bytes, width: r.width, height: r.height } };
}

/** True when the byte string still contains an EXIF or XMP marker (used by tests). */
export function containsMetadataMarkers(b: Uint8Array): boolean {
  const s = ascii(b, 0, b.length);
  return s.includes("Exif\0\0") || s.includes("http://ns.adobe.com/xap/") || s.includes("eXIf");
}
