/**
 * FitConnect Persona AI — Multimodal Orchestrator
 * Pipeline: Intent -> Permission Check -> Tool Execution -> Context Assembly -> Persona Response
 */

import type {
  PersonaInput,
  PersonaResponse,
  PersonaContext,
  PersonaName,
  PersonaTone,
  PersonaMode,
  DataFreshness
} from "./types";
import { PersonaToolRegistry, formatMetric } from "./tools";
import { PersonaPermissionService } from "./permissions";
import { PersonaMemoryService } from "./memory";
import { PersonaSafetyEngine } from "./safety";
import { PersonaVoiceService } from "./voice";

export class PersonaOrchestrator {
  constructor(
    public readonly tools: PersonaToolRegistry = new PersonaToolRegistry(),
    public readonly permissions: PersonaPermissionService = new PersonaPermissionService(),
    public readonly memory: PersonaMemoryService = new PersonaMemoryService(),
    public readonly safety: PersonaSafetyEngine = new PersonaSafetyEngine(),
    public readonly voice: PersonaVoiceService = new PersonaVoiceService()
  ) {}

  async respond(input: PersonaInput): Promise<PersonaResponse> {
    const persona: PersonaName = input.personaName || "leo";
    const mode: PersonaMode = input.mode || (typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "online");

    // ── 1. Deterministic Safety Gate ──────────────────────────────────────────
    const emergencyCheck = this.safety.checkEmergencyIntent(input.message);
    if (emergencyCheck.isEmergency) {
      this.safety.triggerSOS({ source: "VERBAL_TRIGGER" });
      const personaTitle = persona === "leo" ? "Leo" : "Maya";
      return {
        message: `${personaTitle}: Alerta de emergência detectado! Iniciando contagem regressiva de segurança para conectar com o SAMU (192). Cancele na tela se estiver tudo bem.`,
        persona,
        tone: "calm",
        mode,
        grounded: true,
        toolResults: [{ tool: "safety.activateSOS", result: { triggered: true }, status: "SUCCESS" }],
        safetyStatus: {
          flagged: true,
          triggeredSos: true,
          reason: emergencyCheck.reason
        }
      };
    }

    // ── 2. Permissions & Context ──────────────────────────────────────────────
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
      timezone: "America/Sao_Paulo",
      connectedDevices: input.clientContext?.connectedDevices ?? [],
      memories: relevantMemories,
      permissions: userPermissions,
      workout: input.clientContext?.workout,
      recovery: input.clientContext?.recovery,
      location: input.clientContext?.location
    };

    // ── 3. Tool Selection & Execution ─────────────────────────────────────────
    const lowerQuery = input.message.toLowerCase();
    const toolResults: PersonaResponse["toolResults"] = [];
    let generatedText = "";
    let requiresActionConfirmation: PersonaResponse["requiresActionConfirmation"] = undefined;
    let metrics: PersonaResponse["metrics"] = undefined;

    // A. Calories / Workout metrics
    if (/caloria|gasto|queimei|kcal/i.test(lowerQuery)) {
      const auth = this.tools.authorize({ toolName: "fitness.getCalories", permissions: grantedList, mode });
      if (auth.authorized) {
        const calTool = this.tools.get("fitness.getCalories")!;
        const res = (await calTool.execute({}, { userId: input.userId, permissions: grantedList, mode })) as any;
        toolResults.push({ tool: "fitness.getCalories", result: res, status: "SUCCESS" });

        if (res.status === "AVAILABLE" && res.calories != null) {
          metrics = { calories: res.calories, freshness: res.freshness };
          if (/bater|meta|conseguir|700/i.test(lowerQuery)) {
            const projTool = this.tools.get("fitness.predictWorkoutTarget")!;
            const projRes = (await projTool.execute({ remainingMinutes: 18 }, { userId: input.userId, permissions: grantedList, mode })) as any;
            toolResults.push({ tool: "fitness.predictWorkoutTarget", result: projRes, status: "SUCCESS" });
            generatedText = `Até agora estás com ${res.calories} kcal no treino. Neste ritmo, a projeção está em aproximadamente ${projRes.projection.min}–${projRes.projection.max} kcal nos próximos 18 minutos. A estimativa pode variar conforme a intensidade.`;
          } else {
            generatedText = `Até agora estás com ${res.calories} kcal no treino monitorado via ${res.source}.`;
          }
        } else {
          generatedText = "Não estou recebendo dados de calorias do teu dispositivo neste momento.";
        }
      } else {
        generatedText = "Para acompanhar tuas calorias em tempo real, preciso de acesso aos dados de Saúde (Health Connect).";
        toolResults.push({ tool: "fitness.getCalories", result: null, status: "DENIED" });
      }
    }

    // B. Heart Rate
    else if (/batimento|frequ[eê]ncia|bpm|cora[çc][aã]o/i.test(lowerQuery)) {
      const auth = this.tools.authorize({ toolName: "fitness.getHeartRate", permissions: grantedList, mode });
      if (auth.authorized) {
        const hrTool = this.tools.get("fitness.getHeartRate")!;
        const res = (await hrTool.execute({}, { userId: input.userId, permissions: grantedList, mode })) as any;
        toolResults.push({ tool: "fitness.getHeartRate", result: res, status: "SUCCESS" });
        if (res.status === "AVAILABLE" && res.bpm != null) {
          metrics = { heartRate: res.bpm, freshness: res.freshness };
          generatedText = `Tua frequência cardíaca atual está em ${res.bpm} bpm (${res.zone}).`;
        } else {
          generatedText = "Não estou recebendo leituras de frequência cardíaca no momento.";
        }
      } else {
        generatedText = "Permissão de dados biométricos necessária para visualizar teus batimentos.";
      }
    }

    // C. Nutrition / Hunger post workout
    else if (/fome|comer|nutri[çc][aã]o|almo[çc]o|jantar|shake/i.test(lowerQuery)) {
      const nutTool = this.tools.get("nutrition.getPostWorkoutMeal")!;
      const res = (await nutTool.execute({ loadCalories: 487 }, { userId: input.userId, permissions: grantedList, mode })) as any;
      toolResults.push({ tool: "nutrition.getPostWorkoutMeal", result: res, status: "SUCCESS" });
      generatedText = `Excelente treino! Para tua recuperação, recomendo uma refeição com proteína e carboidratos de absorção equilibrada: ${res.recommendation.options[0]}. ${res.recommendation.timing} Hidrate-se com pelo menos ${res.recommendation.suggestedHydrationMl}ml de água.`;
    }

    // D. Weather / Spot conditions (evaluated before Spots — queries like "clima no Spot" must route here)
    else if (/clima|tempo|chuva|vento/i.test(lowerQuery)) {
      if (mode === "offline") {
        generatedText = "Estou sem Internet agora, então não consigo verificar o clima atual do Spot. Posso usar a última informação salva se quiser.";
        toolResults.push({ tool: "weather.getSpotConditions", result: null, status: "OFFLINE_BLOCKED" });
      } else {
        const weatherTool = this.tools.get("weather.getSpotConditions")!;
        const res = (await weatherTool.execute({ spotName: "Parque Ibirapuera" }, { userId: input.userId, permissions: grantedList, mode })) as any;
        toolResults.push({ tool: "weather.getSpotConditions", result: res, status: "SUCCESS" });
        const c = res.conditions;
        generatedText = `No momento em ${c.spot}: ${c.temperatureC}°C, umidade ${c.humidity}%, vento ${c.windKmh} km/h e ${c.rainProbability}% de probabilidade de chuva. ${c.sportRecommendation}`;
      }
    }

    // E. Transport / Route (evaluated before Spots — queries like "chegar ao Spot" must route here)
    else if (/chegar|transporte|rota|como vou/i.test(lowerQuery)) {
      if (mode === "offline") {
        generatedText = "Rotas em tempo real requerem conexão ativa com a Internet.";
        toolResults.push({ tool: "transport.getRoutes", result: null, status: "OFFLINE_BLOCKED" });
      } else {
        const transTool = this.tools.get("transport.getRoutes")!;
        const res = (await transTool.execute({ destination: "Spot" }, { userId: input.userId, permissions: grantedList, mode })) as any;
        toolResults.push({ tool: "transport.getRoutes", result: res, status: "SUCCESS" });
        const bike = res.routes.find((r: any) => r.mode === "CYCLING");
        const transit = res.routes.find((r: any) => r.mode === "PUBLIC_TRANSIT");
        generatedText = `Para chegar lá: de bike leva cerca de ${bike.durationMin} min (${bike.description}). De transporte público leva ${transit.durationMin} min (${transit.departureTime}).`;
      }
    }

    // F. Spots search
    else if (/spot|pista|skate|lugar|onde treinar/i.test(lowerQuery)) {
      const sport = /skate/i.test(lowerQuery) ? "Skate" : "Corrida";
      const spotTool = this.tools.get("spots.search")!;
      const res = (await spotTool.execute({ sport }, { userId: input.userId, permissions: grantedList, mode })) as any;
      toolResults.push({ tool: "spots.search", result: res, status: "SUCCESS" });
      const topSpot = res.spots[0];
      generatedText = `Encontrei um Spot ideal para ${sport}: ${topSpot.name} (${topSpot.spotKind} Spot), a ${topSpot.distanceKm} km daqui. Superfície: ${topSpot.surface}. Melhor horário recomendado: ${topSpot.bestTime}.`;
    }

    // G. Video recording
    else if (/gravar|vídeo|filmar|camera/i.test(lowerQuery)) {
      requiresActionConfirmation = {
        actionType: "camera.startRecording",
        description: "Iniciar gravação do treino com telemetria em tempo real (Modo Vídeo de Treino)",
        payload: { overlayMetrics: ["heartRate", "calories", "timer"] }
      };
      generatedText = "Pronto para iniciar a gravação do treino com sobreposição de dados biométricos. Por favor, confirme o acesso à câmera.";
    }

    // H. Memory preference
    else if (/lembr|prefer|sempre/i.test(lowerQuery)) {
      await this.memory.store({
        id: `mem-${Date.now()}`,
        userId: input.userId,
        category: "preference",
        content: input.message,
        confidence: 0.95,
        sensitivity: "NORMAL",
        source: "user_explicit",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      generatedText = `Entendido! Salvei essa preferência no teu perfil FitConnect: "${input.message}".`;
    }

    // I. Devices
    else if (/dispositivo|relógio|watch|strap|sensor/i.test(lowerQuery)) {
      const devTool = this.tools.get("devices.getConnectedDevices")!;
      const res = (await devTool.execute({}, { userId: input.userId, permissions: grantedList, mode })) as any;
      toolResults.push({ tool: "devices.getConnectedDevices", result: res, status: "SUCCESS" });
      const devNames = res.devices.map((d: any) => `${d.manufacturer} ${d.model} (${d.batteryLevel}%)`).join(", ");
      generatedText = `Dispositivos sincronizados no momento: ${devNames}. Todos com telemetria ativa.`;
    }

    // Default conversational grounding
    else {
      const greeting = persona === "leo" ? "Fala, atleta! Sou o Leo." : "Oi, atleta! Sou a Maya.";
      generatedText = `${greeting} Estou conectado ao teu treino, sensores e mapa esportivo. Em que posso te apoiar agora?`;
    }

    return {
      message: generatedText,
      persona,
      tone: context.profile.tone,
      mode,
      grounded: true,
      toolResults,
      requiresActionConfirmation,
      metrics
    };
  }
}
