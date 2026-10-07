import { describe, expect, it } from "vitest";
import { PersonaVoiceService } from "@fitconnect/ai";

describe("persona voice defaults", () => {
  it("does not ship invented ElevenLabs voice ids", () => {
    const service = new PersonaVoiceService();
    for (const persona of ["leo", "maya"] as const) {
      const profile = service.getDefaultVoice(persona, "coach");
      expect(profile.voiceId).toBe("NOT_CONFIGURED");
      expect(profile.provider).toBe("native");
      expect(profile.voiceId).not.toMatch(/eleven|leo-pt|maya-pt/i);
    }
  });
});
