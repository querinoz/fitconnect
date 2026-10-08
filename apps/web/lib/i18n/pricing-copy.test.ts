import { describe, expect, it } from "vitest";
import { PRICING_COPY } from "./pricing-copy";

describe("pricing copy", () => {
  it("every language has the same shape and no raw status enum", () => {
    const en = PRICING_COPY.en;
    for (const copy of Object.values(PRICING_COPY)) {
      expect(copy.reassurance).toHaveLength(en.reassurance.length);
      expect(copy.faqs).toHaveLength(en.faqs.length);
      expect(copy.sports).toHaveLength(en.sports.length);
      expect(JSON.stringify(copy)).not.toMatch(/NOT_VERIFIED|DATA[ _]REQUIRED|TELEMETRY|Deploy/);
      for (const faq of copy.faqs.slice(0, 1)) expect(faq.a).toContain("{monthlyPrice}");
    }
  });

  it("pt-PT is the default hero", () => {
    expect(PRICING_COPY.pt.eyebrow).toBe("Preços");
    expect(PRICING_COPY.pt.popular).toBe("Mais popular");
  });
});
