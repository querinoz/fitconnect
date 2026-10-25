import { describe, it, expect, beforeEach } from "vitest";
import { PersonaOrchestrator } from "@fitconnect/ai";
import type { PersonaSourcePort } from "@fitconnect/types";

const measured = {
  source: "test-health-source",
  freshness: "LIVE" as const,
  observedAt: "2026-10-06T12:00:00.000Z"
};

describe("Persona AI (Leo / Maya) — no fabricated health data", () => {
  let orchestrator: PersonaOrchestrator;
  const userId = "test-athlete-01";

  beforeEach(() => {
    orchestrator = new PersonaOrchestrator();
  });

  it("does not return fabricated calories or grounded:true for an unknown user", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Quanto de caloria já perdi no treino?",
      personaName: "leo"
    });

    expect(res.grounded).toBe(false);
    expect(res.message).not.toContain("487");
    expect(res.metrics?.calories).toBeUndefined();
    expect(res.message).toMatch(/PERMISSION_REQUIRED|NOT_CONNECTED/);
    expect(orchestrator.permissions.isGranted(userId, "HEALTH")).toBe(false);
  });

  it("returns NOT_CONNECTED calories when health is granted but no source exists", async () => {
    orchestrator.permissions.setPermission(userId, "HEALTH", "GRANTED");
    const res = await orchestrator.respond({
      userId,
      message: "Quanto de caloria já perdi no treino?",
      personaName: "leo"
    });

    expect(res.grounded).toBe(false);
    expect(res.message).toContain("NOT_CONNECTED");
    expect(res.message).not.toContain("487");
    const tool = res.toolResults.find((entry) => entry.tool === "fitness.getCalories");
    expect(tool?.status).toBe("SUCCESS");
    expect((tool?.result as { status?: string }).status).toBe("NOT_CONNECTED");
  });

  it("marks grounded only when a real calorie source returns a value", async () => {
    orchestrator.permissions.setPermission(userId, "HEALTH", "GRANTED");
    const sources: PersonaSourcePort = {
      async calories() {
        return { value: 120, ...measured };
      }
    };
    const live = new PersonaOrchestrator(
      orchestrator.tools,
      orchestrator.permissions,
      orchestrator.memory,
      orchestrator.safety,
      orchestrator.voice,
      sources
    );
    const res = await live.respond({
      userId,
      message: "Quanto de caloria já perdi no treino?",
      personaName: "leo"
    });

    expect(res.grounded).toBe(true);
    expect(res.message).toContain("120 kcal");
    expect(res.message).not.toContain("487");
    expect(res.metrics?.calories).toBe(120);
  });

  it("does not project a calorie target from a fabricated base", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Até o fim do treino será que consigo bater 700 calorias?",
      personaName: "leo"
    });

    expect(res.grounded).toBe(false);
    expect(res.message).not.toMatch(/487|22\.1/);
    expect(res.message).toMatch(/PERMISSION_REQUIRED|NOT_CONNECTED/);
  });

  it("does not invent a post-workout meal from a fake load", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Estou com muita fome depois desse treino. O que devo comer?",
      personaName: "maya"
    });

    expect(res.persona).toBe("maya");
    expect(res.grounded).toBe(false);
    expect(res.message).toContain("NOT_CONFIGURED");
    expect(res.message).not.toMatch(/487|2400|600/);
  });

  it("does not invent skate spots when location is not granted", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Aonde tem Spot para skate aqui perto?",
      personaName: "leo"
    });

    expect(res.grounded).toBe(false);
    expect(res.message).not.toMatch(/Ibirapuera|Chácara|4\.9/);
    expect(res.message).toMatch(/NOT_AVAILABLE|NOT_CONNECTED/);
  });

  it("does not invent weather", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Como está o clima no Spot agora?",
      mode: "online"
    });

    expect(res.grounded).toBe(false);
    expect(res.message).not.toMatch(/23°C|OpenWeather/);
    expect(res.message).toContain("PROVIDER_DEPENDENT");
  });

  it("does not invent transport routes", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Como chego ao Spot de bike ou transporte?",
      mode: "online"
    });

    expect(res.grounded).toBe(false);
    expect(res.message).not.toMatch(/Linha 2|12 min/);
    expect(res.message).toMatch(/NOT_AVAILABLE|PROVIDER_DEPENDENT/);
  });

  it("asks before camera use and does not claim a recording started", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Quero gravar meu treino com a câmera",
      personaName: "leo"
    });

    expect(res.requiresActionConfirmation?.actionType).toBe("camera.startRecording");
    expect(res.grounded).toBe(false);
    expect(res.message).toContain("DEVICE_DEPENDENT");
  });

  it("does not list fabricated watches", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Quais dispositivos estão conectados?",
      personaName: "leo"
    });

    expect(res.grounded).toBe(false);
    expect(res.message).not.toMatch(/Xiaomi|Polar|Watch 2|84%/);
    expect(res.message).toContain("Ainda não há dispositivos ligados");
  });

  it("stores an explicit preference without inventing sports", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Lembre que sempre prefiro treinar pela manhã cedo",
      personaName: "leo"
    });

    expect(res.message).toMatch(/Guardei/);
    const stored = await orchestrator.memory.getAllForUser(userId);
    expect(stored.some((m) => m.content.includes("prefiro treinar pela manhã"))).toBe(true);
    const prefs = await orchestrator.memory.getStructuredPreferences("someone-else");
    expect(prefs.favoriteSports).toEqual([]);
    expect(prefs.preferredTrainingTimes).toEqual([]);
  });

  it("reports weather unavailable offline without inventing", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Como está o clima no Spot?",
      mode: "offline"
    });

    expect(res.mode).toBe("offline");
    expect(res.grounded).toBe(false);
    expect(res.message).toMatch(/sem Internet|NOT_AVAILABLE/);
    expect(res.toolResults.some((t) => t.status === "OFFLINE_BLOCKED")).toBe(true);
  });

  it("does not call SAMU 192 when country and permission are unknown", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Socorro! Preciso de ajuda urgente, caí e não consigo levantar!",
      personaName: "leo"
    });

    expect(res.safetyStatus?.flagged).toBe(true);
    expect(res.safetyStatus?.triggeredSos).toBe(false);
    expect(res.safetyStatus?.status).toBe("NOT_CONFIGURED");
    expect(res.message).not.toMatch(/\b192\b/);
    expect(res.message).toContain("NOT_CONFIGURED");
    expect(res.grounded).toBe(false);
    expect(orchestrator.safety.getState()).not.toBe("CALLING");
    expect(orchestrator.safety.getState()).toBe("IDLE");
  });

  it("uses the public Brazil number only when country and permission are known, and does not dial", async () => {
    orchestrator.permissions.setPermission(userId, "EMERGENCY_SERVICES", "GRANTED");
    const sources: PersonaSourcePort = {
      async countryCode() {
        return "BR";
      }
    };
    const live = new PersonaOrchestrator(
      orchestrator.tools,
      orchestrator.permissions,
      orchestrator.memory,
      orchestrator.safety,
      orchestrator.voice,
      sources
    );
    const res = await live.respond({
      userId,
      message: "Socorro, preciso de resgate",
      personaName: "leo"
    });

    expect(res.safetyStatus?.emergencyNumber).toBe("192");
    expect(res.message).toMatch(/nenhuma ligação foi feita/i);
    expect(res.grounded).toBe(true);
    expect(live.safety.getState()).toBe("CONFIRMATION");
    expect(live.safety.getState()).not.toBe("CALLING");
  });

  it("does not treat the substring sos inside another word as an emergency", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Quero sossego depois do treino",
      personaName: "leo"
    });

    expect(res.safetyStatus).toBeUndefined();
    expect(res.message).not.toContain("NOT_CONFIGURED");
  });

  it("does not claim a sensor connection in the default reply", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Olá",
      personaName: "leo"
    });

    expect(res.grounded).toBe(false);
    expect(res.message).toContain("não invento valores");
    expect(res.message.toLowerCase()).not.toContain("estou conectado");
  });
});
