/**
 * FitConnect Persona AI — Multimodal Orchestrator
 * Pipeline: Intent -> Permission Check -> Tool Execution -> Honest status
 * grounded is true only when every tool result carries real provenance.
 */

import type { PersonaSourcePort } from "@fitconnect/types";
import type {
  PersonaInput,
  PersonaResponse,
  PersonaContext,
  PersonaName,
  PersonaTone,
  PersonaMode
} from "./types";
import { PersonaToolRegistry, responseIsGrounded } from "./tools";
import { PersonaPermissionService } from "./permissions";
import { PersonaMemoryService } from "./memory";
import { PersonaSafetyEngine, resolveEmergencyNumber } from "./safety";
import { PersonaVoiceService } from "./voice";

type ToolBag = NonNullable<PersonaResponse["toolResults"]>;

export class PersonaOrchestrator {
  constructor(
    public readonly tools: PersonaToolRegistry = new PersonaToolRegistry(),
    public readonly permissions: PersonaPermissionService = new PersonaPermissionService(),
    public readonly memory: PersonaMemoryService = new PersonaMemoryService(),
    public readonly safety: PersonaSafetyEngine = new PersonaSafetyEngine(),
    public readonly voice: PersonaVoiceService = new PersonaVoiceService(),
    public readonly sources: PersonaSourcePort = {}
  ) {}

  async respond(input: PersonaInput): Promise<PersonaResponse> {
    const persona: PersonaName = input.personaName || "leo";
    const mode: PersonaMode =
      input.mode || (typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "online");

    const emergencyCheck = this.safety.checkEmergencyIntent(input.message);
    if (emergencyCheck.isEmergency) {
      return this.respondToEmergency(input, persona, mode, emergencyCheck.reason);
    }

    const userPermissions = this.permissions.getForUser(input.userId);
    const grantedList = userPermissions
      .filter((p) => p.status === "GRANTED")
      .map((p) => p.permission);

    const structuredPrefs = await this.memory.getStructuredPreferences(input.userId);
    const relevantMemories = await this.memory.retrieveRelevant({
      userId: input.userId,
      query: input.message
    });

    const context: PersonaContext = {
      profile: {
        userId: input.userId,
        name: persona,
        tone: (structuredPrefs.communicationStyle as PersonaTone) || "friendly",
        language: structuredPrefs.preferredLanguage || "pt-BR",
        proactiveEnabled: true,
        memoryEnabled: true
      },
      currentTime: new Date().toISOString(),
      timezone: "UNKNOWN",
      connectedDevices: [],
      memories: relevantMemories,
      permissions: userPermissions,
      workout: undefined,
      recovery: undefined,
      location: undefined
    };

    const lowerQuery = input.message.toLowerCase();
    const toolResults: ToolBag = [];
    let generatedText = "";
    let requiresActionConfirmation: PersonaResponse["requiresActionConfirmation"] = undefined;
    let metrics: PersonaResponse["metrics"] = undefined;

    const ctx = {
      userId: input.userId,
      permissions: grantedList,
      mode,
      sources: this.sources
    };

    if (/caloria|gasto|queimei|kcal/i.test(lowerQuery)) {
      const auth = this.tools.authorize({
        toolName: "fitness.getCalories",
        permissions: grantedList,
        mode
      });
      if (!auth.authorized) {
        generatedText =
          "Calorias: PERMISSION_REQUIRED. Saúde não está concedida, por isso não há kcal para mostrar.";
        toolResults.push({ tool: "fitness.getCalories", result: null, status: "DENIED" });
      } else {
        const calTool = this.tools.get("fitness.getCalories")!;
        const res = (await calTool.execute({}, ctx)) as {
          status?: string;
          calories?: number | null;
          source?: string;
          freshness?: PersonaResponse["metrics"] extends infer M
            ? M extends { freshness: infer F }
              ? F
              : never
            : never;
        };
        toolResults.push({ tool: "fitness.getCalories", result: res, status: "SUCCESS" });
        if (res.status === "AVAILABLE" && res.calories != null) {
          metrics = { calories: res.calories, freshness: res.freshness ?? "UNKNOWN" };
          generatedText = `Calorias medidas: ${res.calories} kcal via ${res.source}.`;
        } else {
          generatedText = `Calorias ${res.status ?? "NOT_CONNECTED"}. Nenhuma fonte de saúde devolveu kcal.`;
        }
      }
    } else if (/batimento|frequ[eê]ncia|bpm|cora[çc][aã]o/i.test(lowerQuery)) {
      const auth = this.tools.authorize({
        toolName: "fitness.getHeartRate",
        permissions: grantedList,
        mode
      });
      if (!auth.authorized) {
        generatedText = "Frequência cardíaca: PERMISSION_REQUIRED. Saúde não está concedida.";
        toolResults.push({ tool: "fitness.getHeartRate", result: null, status: "DENIED" });
      } else {
        const hrTool = this.tools.get("fitness.getHeartRate")!;
        const res = (await hrTool.execute({}, ctx)) as {
          status?: string;
          bpm?: number | null;
          zone?: string | null;
          freshness?: "LIVE" | "RECENT" | "STALE" | "UNKNOWN";
        };
        toolResults.push({ tool: "fitness.getHeartRate", result: res, status: "SUCCESS" });
        if (res.status === "AVAILABLE" && res.bpm != null) {
          metrics = { heartRate: res.bpm, freshness: res.freshness ?? "UNKNOWN" };
          generatedText = `Frequência cardíaca medida: ${res.bpm} bpm${res.zone ? ` (${res.zone})` : ""}.`;
        } else {
          generatedText = `Frequência cardíaca ${res.status ?? "NOT_CONNECTED"}. Nenhum sensor devolveu bpm.`;
        }
      }
    } else if (/fome|comer|nutri[çc][aã]o|almo[çc]o|jantar|shake/i.test(lowerQuery)) {
      const nutTool = this.tools.get("nutrition.getPostWorkoutMeal")!;
      const res = await nutTool.execute({}, ctx);
      toolResults.push({ tool: "nutrition.getPostWorkoutMeal", result: res, status: "SUCCESS" });
      generatedText =
        "Plano nutricional NOT_CONFIGURED. Não há carga de treino medida, por isso não indico refeição nem macros.";
    } else if (/clima|tempo|chuva|vento/i.test(lowerQuery)) {
      if (mode === "offline") {
        generatedText = "Estou sem Internet agora, então não consigo verificar o clima. Estado: NOT_AVAILABLE.";
        toolResults.push({ tool: "weather.getSpotConditions", result: null, status: "OFFLINE_BLOCKED" });
      } else {
        const auth = this.tools.authorize({
          toolName: "weather.getSpotConditions",
          permissions: grantedList,
          mode
        });
        if (!auth.authorized) {
          generatedText = "Clima NOT_AVAILABLE. Permissão ou rede em falta.";
          toolResults.push({ tool: "weather.getSpotConditions", result: null, status: "DENIED" });
        } else {
          const weatherTool = this.tools.get("weather.getSpotConditions")!;
          const res = (await weatherTool.execute({}, ctx)) as {
            status?: string;
            conditions?: {
              spot?: string;
              temperatureC?: number;
              humidity?: number;
              windKmh?: number;
              rainProbability?: number;
              sportRecommendation?: string;
            } | null;
          };
          toolResults.push({ tool: "weather.getSpotConditions", result: res, status: "SUCCESS" });
          if (res.status === "AVAILABLE" && res.conditions) {
            const c = res.conditions;
            generatedText = `Clima medido em ${c.spot}: ${c.temperatureC}°C, umidade ${c.humidity}%, vento ${c.windKmh} km/h, chuva ${c.rainProbability}%.`;
          } else {
            generatedText =
              "Clima PROVIDER_DEPENDENT. Nenhum fornecedor devolveu temperatura, vento ou chuva.";
          }
        }
      }
    } else if (/chegar|transporte|rota|como vou/i.test(lowerQuery)) {
      if (mode === "offline") {
        generatedText = "Rotas em tempo real requerem Internet. Estado: NOT_AVAILABLE.";
        toolResults.push({ tool: "transport.getRoutes", result: null, status: "OFFLINE_BLOCKED" });
      } else {
        const auth = this.tools.authorize({
          toolName: "transport.getRoutes",
          permissions: grantedList,
          mode
        });
        if (!auth.authorized) {
          generatedText = "Transporte NOT_AVAILABLE. Localização ou Internet não concedidas.";
          toolResults.push({ tool: "transport.getRoutes", result: null, status: "DENIED" });
        } else {
          const transTool = this.tools.get("transport.getRoutes")!;
          const res = (await transTool.execute({ destination: "Spot" }, ctx)) as {
            status?: string;
            routes?: Array<{ mode?: string; durationMin?: number; description?: string; departureTime?: string }>;
          };
          toolResults.push({ tool: "transport.getRoutes", result: res, status: "SUCCESS" });
          if (res.status === "AVAILABLE" && res.routes && res.routes.length > 0) {
            generatedText = `Rotas medidas: ${res.routes
              .map((route) => `${route.mode} ${route.durationMin} min`)
              .join("; ")}.`;
          } else {
            generatedText =
              "Transporte PROVIDER_DEPENDENT. Nenhum fornecedor devolveu bike, trânsito ou caminhada.";
          }
        }
      }
    } else if (/spot|pista|skate|lugar|onde treinar/i.test(lowerQuery)) {
      const auth = this.tools.authorize({
        toolName: "spots.search",
        permissions: grantedList,
        mode
      });
      if (!auth.authorized) {
        generatedText =
          "Spots NOT_AVAILABLE. Localização não está concedida, por isso não listo pistas nem distâncias.";
        toolResults.push({ tool: "spots.search", result: null, status: "DENIED" });
      } else {
        const sport = /skate/i.test(lowerQuery) ? "Skate" : undefined;
        const spotTool = this.tools.get("spots.search")!;
        const res = (await spotTool.execute({ sport }, ctx)) as {
          status?: string;
          spots?: Array<{ name?: string; sport?: string; distanceKm?: number }>;
        };
        toolResults.push({ tool: "spots.search", result: res, status: "SUCCESS" });
        if (res.status === "AVAILABLE" && res.spots && res.spots.length > 0) {
          generatedText = `Spots da fonte: ${res.spots.map((spot) => spot.name).join(", ")}.`;
        } else {
          generatedText = "Spots NOT_CONNECTED. Nenhuma base de Spots devolveu resultados.";
        }
      }
    } else if (/gravar|vídeo|filmar|camera/i.test(lowerQuery)) {
      requiresActionConfirmation = {
        actionType: "camera.startRecording",
        description:
          "A câmara está DEVICE_DEPENDENT. Confirma no dispositivo; esta resposta não inicia uma gravação.",
        payload: {}
      };
      generatedText =
        "Gravação DEVICE_DEPENDENT. Não há sessão de câmara ativa e não invento telemetria por cima do vídeo.";
    } else if (/lembr|prefer|sempre/i.test(lowerQuery)) {
      await this.memory.store({
        id: `mem-${Date.now()}`,
        userId: input.userId,
        category: "preference",
        content: input.message,
        confidence: 1,
        sensitivity: "NORMAL",
        source: "user_explicit",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      generatedText = `Guardei o que escreveste: "${input.message}". Isto não é um dado de saúde medido.`;
    } else if (/dispositivo|relógio|relogio|watch|strap|sensor/i.test(lowerQuery)) {
      const auth = this.tools.authorize({
        toolName: "devices.getConnectedDevices",
        permissions: grantedList,
        mode
      });
      if (!auth.authorized) {
        generatedText = "Ainda não há dispositivos ligados: o Bluetooth não está autorizado e não há relógio associado.";
        toolResults.push({ tool: "devices.getConnectedDevices", result: null, status: "DENIED" });
      } else {
        const devTool = this.tools.get("devices.getConnectedDevices")!;
        const res = (await devTool.execute({}, ctx)) as {
          status?: string;
          devices?: Array<{ manufacturer?: string; model?: string }>;
        };
        toolResults.push({ tool: "devices.getConnectedDevices", result: res, status: "SUCCESS" });
        if (res.status === "AVAILABLE" && res.devices && res.devices.length > 0) {
          generatedText = `Dispositivos da fonte: ${res.devices
            .map((device) => `${device.manufacturer} ${device.model}`)
            .join(", ")}.`;
        } else {
          generatedText = "Ainda não há dispositivos ligados: nenhum sensor ou relógio foi reportado.";
        }
      }
    } else {
      const greeting = persona === "leo" ? "Olá! Sou o Leo." : "Olá! Sou a Maya.";
      generatedText = `${greeting} Ainda não tenho sensores, dados de saúde, Spots, clima nem transportes ligados, por isso não invento valores. Em que posso ajudar?`;
    }

    return {
      message: generatedText,
      persona,
      tone: context.profile.tone,
      mode,
      grounded: responseIsGrounded(toolResults),
      toolResults,
      requiresActionConfirmation,
      metrics
    };
  }

  private async respondToEmergency(
    input: PersonaInput,
    persona: PersonaName,
    mode: PersonaMode,
    reason?: string
  ): Promise<PersonaResponse> {
    const personaTitle = persona === "leo" ? "Leo" : "Maya";
    const countryCode = (await this.sources.countryCode?.(input.userId)) ?? null;
    const permitted =
      this.permissions.isGranted(input.userId, "LOCATION") ||
      this.permissions.isGranted(input.userId, "EMERGENCY_SERVICES");
    const resolved = resolveEmergencyNumber({ countryCode, permitted });
    const sosTool = this.tools.get("safety.activateSOS")!;
    const toolResult = await sosTool.execute(
      {
        emergencyNumber: resolved.emergencyNumber,
        countryCode: resolved.status === "AVAILABLE" ? resolved.countryCode : null,
        permitted: resolved.status === "AVAILABLE"
      },
      {
        userId: input.userId,
        permissions: permitted ? ["LOCATION"] : [],
        mode,
        sources: this.sources
      }
    );

    if (resolved.status !== "AVAILABLE") {
      return {
        message: `${personaTitle}: Emergência detectada. O número de emergência está NOT_CONFIGURED (${resolved.reason}). Nenhuma ligação foi feita.`,
        persona,
        tone: "calm",
        mode,
        grounded: false,
        toolResults: [{ tool: "safety.activateSOS", result: toolResult, status: "SUCCESS" }],
        safetyStatus: {
          flagged: true,
          triggeredSos: false,
          reason,
          emergencyNumber: null,
          status: "NOT_CONFIGURED"
        }
      };
    }

    const armed = this.safety.triggerSOS({
      source: "VERBAL_TRIGGER",
      emergencyNumber: resolved.emergencyNumber
    });

    return {
      message: `${personaTitle}: Emergência detectada. Número público para ${resolved.countryCode}: ${resolved.emergencyNumber}. Nenhuma ligação foi feita por este servidor.`,
      persona,
      tone: "calm",
      mode,
      grounded: responseIsGrounded([
        { status: "SUCCESS", result: toolResult }
      ]),
      toolResults: [{ tool: "safety.activateSOS", result: toolResult, status: "SUCCESS" }],
      safetyStatus: {
        flagged: true,
        triggeredSos: armed.status === "AVAILABLE",
        reason,
        emergencyNumber: resolved.emergencyNumber,
        status: "AVAILABLE"
      }
    };
  }
}
