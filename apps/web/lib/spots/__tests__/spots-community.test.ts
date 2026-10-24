import { describe, expect, it } from "vitest";
import { parseReportInput, parseReviewInput, COMMENT_MAX } from "@/lib/spots/community";
import { containsMetadataMarkers, sanitizeImage, PHOTO_MAX_BYTES } from "@/lib/spots/image-sanitize";
import { WindyWebcamsProvider } from "@/lib/spots/webcams";
import { directionsLinks } from "@/lib/spots/directions";
import { buildMapQuery } from "@/lib/spots/map-query";
import { parseCreateSpot } from "@/lib/spots/create-spot";

describe("review/report input", () => {
  it("accepts 0..5 and comment-only, rejects bad values", () => {
    expect(parseReviewInput({ rating: 0 }).ok).toBe(true);
    expect(parseReviewInput({ rating: 5, comment: "Bom" }).ok).toBe(true);
    expect(parseReviewInput({ comment: "Só comentário" }).ok).toBe(true);
    expect(parseReviewInput({ rating: 6 }).ok).toBe(false);
    expect(parseReviewInput({ rating: 2.5 }).ok).toBe(false);
    expect(parseReviewInput({ rating: 3, comment: "x".repeat(COMMENT_MAX + 1) }).ok).toBe(false);
    expect(parseReviewInput({}).ok).toBe(false);
  });
  it("validates report reasons", () => {
    expect(parseReportInput({ reason: "CLOSED" }).ok).toBe(true);
    expect(parseReportInput({ reason: "NOPE" }).ok).toBe(false);
  });
});

function jpegWithExif(): Uint8Array {
  const exif = [0xff, 0xe1, 0x00, 0x10, ...Buffer.from("Exif\0\0GPSLAT\0\0")];
  // SOI, APP1(EXIF), SOF0 (64x64), SOS, data, EOI
  const sof = [0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x40, 0x00, 0x40, 0x01, 0x01, 0x11, 0x00];
  const sos = [0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, 0x12, 0x34, 0xff, 0xd9];
  return new Uint8Array([0xff, 0xd8, ...exif, ...sof, ...sos]);
}

describe("image sanitize", () => {
  it("strips EXIF/GPS from JPEG", () => {
    const src = jpegWithExif();
    expect(containsMetadataMarkers(src)).toBe(true);
    const r = sanitizeImage(src);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(containsMetadataMarkers(r.image.bytes)).toBe(false);
    expect(Buffer.from(r.image.bytes).includes(Buffer.from("GPSLAT"))).toBe(false);
  });
  it("rejects SVG/HTML, empty and oversized input", () => {
    expect(sanitizeImage(new TextEncoder().encode("<svg onload=alert(1)>")).ok).toBe(false);
    expect(sanitizeImage(new TextEncoder().encode("<html></html>")).ok).toBe(false);
    expect(sanitizeImage(new Uint8Array()).ok).toBe(false);
    const big = new Uint8Array(PHOTO_MAX_BYTES + 1);
    big.set([0xff, 0xd8, 0xff]);
    const r = sanitizeImage(big);
    expect(r.ok ? null : r.error).toBe("too_large");
  });
});

describe("webcams adapter", () => {
  const res = (status: number, body: unknown) => async () => ({ ok: status < 400, status, json: async () => body });
  it("reports NOT_CONFIGURED without a key", async () => {
    expect((await new WindyWebcamsProvider(undefined).nearby(38.7, -9.1, 10)).status).toBe("NOT_CONFIGURED");
  });
  it("handles 429, empty, offline and valid results", async () => {
    expect((await new WindyWebcamsProvider("k", res(429, {})).nearby(38.7, -9.1, 10)).status).toBe("RATE_LIMITED");
    expect((await new WindyWebcamsProvider("k", res(200, { webcams: [] })).nearby(38.7, -9.1, 10)).status).toBe("NONE_FOUND");
    const offline = async () => {
      throw new Error("offline");
    };
    expect((await new WindyWebcamsProvider("k", offline).nearby(38.7, -9.1, 10)).status).toBe("PROVIDER_ERROR");
    const ok = await new WindyWebcamsProvider(
      "k",
      res(200, { webcams: [{ webcamId: 1, title: "Praia", status: "active", location: { latitude: 38.71, longitude: -9.1 }, player: { live: "https://webcams.windy.com/x" }, urls: { detail: "https://www.windy.com/webcams/1" } }] })
    ).nearby(38.7, -9.1, 10);
    expect(ok.status).toBe("OK");
    expect(ok.webcams[0]?.live).toBe(true);
    expect(ok.webcams[0]?.detailUrl).toContain("windy.com");
  });
});

describe("directions / map query / create extras", () => {
  it("builds destination-only links", () => {
    const l = directionsLinks(38.7, -9.1)!;
    expect(l.google).toContain("destination=38.7");
    expect(l.google).not.toContain("origin");
    expect(directionsLinks(999, 0)).toBeNull();
  });
  it("parameterises filters and caps the limit", () => {
    const q = buildMapQuery({ sport: "CLIMBING", indoor: "INDOOR", minRating: 3, q: "x'; drop", limit: 9999 } as never)!;
    expect(q.sql).not.toContain("drop");
    expect(q.params).toContainEqual(["CLIMBING"]);
    expect(q.params).toContain(501);
  });
  it("accepts extra sports, rejects more than five", () => {
    const base = { confirm: true, name: "Muro", sportKey: "CLIMBING", approxLat: 38.7, approxLng: -9.1 };
    const ok = parseCreateSpot({ ...base, extraSports: ["HIKING"], indoor: true, accessStatus: "PUBLIC", difficultyValue: "6a" });
    expect(ok.ok).toBe(true);
    expect(parseCreateSpot({ ...base, extraSports: ["RUNNING", "HIKING", "SURF", "YOGA", "BOXING", "TENNIS"] }).ok).toBe(false);
  });
});
