import { describe, expect, it } from "vitest";
import { nextActionFromToday, type TodayTrainingResponse } from "./today-training";

function res(partial: Partial<TodayTrainingResponse["today"]["session"]>): TodayTrainingResponse {
  return {
    today: {
      sportId: "RUNNING",
      readinessState: "MISSING",
      readinessScore: null,
      trainingLoadLabel: "UNKNOWN",
      adapted: false,
      fuelingHint: "",
      session: {
        id: "s1",
        sportId: "RUNNING",
        sessionType: "tempo",
        intent: "threshold",
        title: "Tempo Intervals",
        durationMin: 45,
        plannedIntensity: "high",
        equipment: [],
        blocks: [
          { id: "b1", kind: "WARMUP", title: "Warm-up", durationMin: 10 },
          { id: "b2", kind: "MAIN", title: "Tempo", durationMin: 20 },
          { id: "b3", kind: "COOLDOWN", title: "Cool-down", durationMin: 5 }
        ],
        explanation: { what: "", why: "Improve your lactate threshold", dataUsed: [], confidence: "LOW" },
        ...partial
      }
    } as TodayTrainingResponse["today"]
  };
}

describe("nextActionFromToday", () => {
  it("returns null without a real session (no invented workout)", () => {
    expect(nextActionFromToday(null)).toBeNull();
    expect(nextActionFromToday({} as TodayTrainingResponse)).toBeNull();
  });

  it("derives title, meta and bars from the composed session", () => {
    const view = nextActionFromToday(res({}));
    expect(view?.title).toBe("Tempo Intervals");
    expect(view?.meta).toMatch(/45 min · Quality$/);
    expect(view?.insight).toBe("Improve your lactate threshold");
    expect(view?.bars).toEqual([0.5, 1, 0.25]);
  });

  it("prefers the human plan title over the composed session key", () => {
    const view = nextActionFromToday(
      res({
        title: "tempo · threshold",
        explanation: { what: "Tempo Intervals", why: "", dataUsed: [], confidence: "LOW" }
      })
    );
    expect(view?.title).toBe("Tempo Intervals");
    expect(view?.insight).toBeNull();
  });

  it("omits the chart when blocks carry no durations", () => {
    const view = nextActionFromToday(res({ blocks: [{ id: "x", kind: "MAIN", title: "Main" }] as never }));
    expect(view?.bars).toEqual([]);
  });
});

describe("nextActionFromToday localization", () => {
  it("localizes sport, intensity and the engine explanation (pt)", async () => {
    const { nextActionFromToday: build } = await import("./today-training");
    const view = build(
      {
        today: {
          session: {
            title: "x",
            sportId: "GENERAL_FITNESS",
            durationMin: 16,
            plannedIntensity: "recover",
            blocks: [],
            explanation: { why: "No reliable recovery signal. Showing a catalog session — not an adapted prescription." }
          }
        }
      } as never,
      "pt"
    );
    expect(view?.meta).toBe("Fitness geral · 16 min · Recuperar");
    expect(view?.insight).toBe(
      "Sem sinal de recuperação fiável. A mostrar uma sessão do catálogo — não é uma prescrição adaptada."
    );
  });
});
