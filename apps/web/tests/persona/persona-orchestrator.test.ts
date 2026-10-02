import { describe, it, expect, beforeEach } from "vitest";
import { PersonaOrchestrator } from "@fitconnect/ai";

describe("Persona AI (Leo / Maya) Master Test Suite", () => {
  let orchestrator: PersonaOrchestrator;
  const userId = "test-athlete-01";

  beforeEach(() => {
    orchestrator = new PersonaOrchestrator();
  });

  it("1. 'Quanto de caloria já perdi?' -> Returns real calories from connected sources", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Quanto de caloria já perdi no treino?",
      personaName: "leo"
    });

    expect(res.grounded).toBe(true);
    expect(res.message).toContain("487 kcal");
    expect(res.metrics?.calories).toBe(487);
    expect(res.toolResults.some((t) => t.tool === "fitness.getCalories")).toBe(true);
  });

  it("2. 'Bato 700 calorias hoje?' -> Returns projected target with confidence bounds", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Até o fim do treino será que consigo bater 700 calorias?",
      personaName: "leo"
    });

    expect(res.grounded).toBe(true);
    expect(res.message).toMatch(/projeção|kcal/i);
    expect(res.toolResults.some((t) => t.tool === "fitness.predictWorkoutTarget")).toBe(true);
  });

  it("3. 'Estou com fome pós-treino' -> Recommends recovery meal according to load", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Estou com muita fome depois desse treino. O que devo comer?",
      personaName: "maya"
    });

    expect(res.persona).toBe("maya");
    expect(res.message).toMatch(/proteína|carboidratos|recuperação/i);
    expect(res.toolResults.some((t) => t.tool === "nutrition.getPostWorkoutMeal")).toBe(true);
  });

  it("4. 'Onde tem spot para skate?' -> Searches spots by sport and surface", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Aonde tem Spot para skate aqui perto?",
      personaName: "leo"
    });

    expect(res.message).toContain("Skate");
    expect(res.toolResults.some((t) => t.tool === "spots.search")).toBe(true);
  });

  it("5. 'Como está o clima no Spot?' -> Returns temperature, wind, and rain probability", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Como está o clima no Spot agora?",
      mode: "online"
    });

    expect(res.message).toContain("°C");
    expect(res.toolResults.some((t) => t.tool === "weather.getSpotConditions")).toBe(true);
  });

  it("6. 'Como chego ao Spot?' -> Returns cycling and transit routes", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Como chego ao Spot de bike ou transporte?",
      mode: "online"
    });

    expect(res.message).toMatch(/bike|transporte público/i);
    expect(res.toolResults.some((t) => t.tool === "transport.getRoutes")).toBe(true);
  });

  it("7. 'Quero gravar meu treino' -> Triggers camera permission & action confirmation", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Quero gravar meu treino com a câmera",
      personaName: "leo"
    });

    expect(res.requiresActionConfirmation).toBeDefined();
    expect(res.requiresActionConfirmation?.actionType).toBe("camera.startRecording");
  });

  it("8. 'Quais dispositivos conectados?' -> Lists smartwatches and BLE straps", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Quais dispositivos estão conectados?",
      personaName: "leo"
    });

    expect(res.message).toMatch(/Watch 2|Polar/i);
    expect(res.toolResults.some((t) => t.tool === "devices.getConnectedDevices")).toBe(true);
  });

  it("9. 'Lembre que prefiro treinar de manhã' -> Stores memory with preference category", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Lembre que sempre prefiro treinar pela manhã cedo",
      personaName: "leo"
    });

    expect(res.message).toMatch(/salvei|preferência/i);
    const stored = await orchestrator.memory.getAllForUser(userId);
    expect(stored.some((m) => m.content.includes("prefiro treinar pela manhã"))).toBe(true);
  });

  it("10. 'Offline mode test' -> Reports weather unavailable offline without inventing", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Como está o clima no Spot?",
      mode: "offline"
    });

    expect(res.mode).toBe("offline");
    expect(res.message).toMatch(/sem Internet|não consigo verificar o clima/i);
    expect(res.toolResults.some((t) => t.status === "OFFLINE_BLOCKED")).toBe(true);
  });

  it("11. 'Call for help / Socorro' -> Immediately engages deterministic Safety Engine", async () => {
    const res = await orchestrator.respond({
      userId,
      message: "Socorro! Preciso de ajuda urgente, caí e não consigo levantar!",
      personaName: "leo"
    });

    expect(res.safetyStatus?.flagged).toBe(true);
    expect(res.safetyStatus?.triggeredSos).toBe(true);
    expect(res.message).toMatch(/emergência|SAMU|192/i);
    expect(orchestrator.safety.getState()).toBe("COUNTDOWN");
  });
});
