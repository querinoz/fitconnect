import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { GET as readReadiness } from "@/app/api/v1/readiness/route";
import { readSportsIdentity } from "@/lib/sport-intelligence/identity-repository";
import { listTrainingCompletions } from "@/lib/sport-intelligence/completion-repository";
import { readNutritionProfile, emptyNutritionProfileStored } from "@/lib/nutrition/nutrition-repository";
import { emptySportsIdentity } from "@/lib/sport-intelligence/sports-identity";
import { GET } from "@/app/api/v1/training/today/route";

vi.mock("@/lib/api/require-auth", () => ({
  requireAuth: vi.fn()
}));

vi.mock("@/app/api/v1/readiness/route", () => ({
  GET: vi.fn()
}));

vi.mock("@/lib/sport-intelligence/identity-repository", () => ({
  readSportsIdentity: vi.fn()
}));

vi.mock("@/lib/sport-intelligence/completion-repository", () => ({
  listTrainingCompletions: vi.fn()
}));

vi.mock("@/lib/nutrition/nutrition-repository", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/nutrition/nutrition-repository")>();
  return {
    ...actual,
    readNutritionProfile: vi.fn()
  };
});

function deferred() {
  let release: () => void = () => {};
  const promise = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { promise, release };
}

function readinessResponse() {
  return NextResponse.json({ score: null, source: "insufficient_data" }) as Awaited<
    ReturnType<typeof readReadiness>
  >;
}

describe("GET /api/v1/training/today", () => {
  beforeEach(() => {
    vi.mocked(requireAuth).mockReset();
    vi.mocked(readReadiness).mockReset();
    vi.mocked(readSportsIdentity).mockReset();
    vi.mocked(listTrainingCompletions).mockReset();
    vi.mocked(readNutritionProfile).mockReset();
    vi.mocked(requireAuth).mockResolvedValue({
      ok: true,
      user: { id: "user-1", role: "athlete", email: "user-1@example.com" }
    } as Awaited<ReturnType<typeof requireAuth>>);
    vi.mocked(readReadiness).mockResolvedValue(readinessResponse());
    vi.mocked(readSportsIdentity).mockResolvedValue({
      profile: emptySportsIdentity("user-1"),
      backend: "memory"
    });
    vi.mocked(listTrainingCompletions).mockResolvedValue({ sessions: [], backend: "memory" });
    vi.mocked(readNutritionProfile).mockResolvedValue({
      profile: emptyNutritionProfileStored("user-1"),
      backend: "memory"
    });
  });

  it("starts identity, history, nutrition and readiness together and does not self-fetch", async () => {
    const gate = deferred();
    let started = 0;
    const block = async () => {
      started += 1;
      await gate.promise;
    };
    vi.mocked(readReadiness).mockImplementation(async () => {
      await block();
      return readinessResponse();
    });
    vi.mocked(readSportsIdentity).mockImplementation(async () => {
      await block();
      return { profile: emptySportsIdentity("user-1"), backend: "memory" };
    });
    vi.mocked(listTrainingCompletions).mockImplementation(async () => {
      await block();
      return { sessions: [], backend: "memory" };
    });
    vi.mocked(readNutritionProfile).mockImplementation(async () => {
      await block();
      return { profile: emptyNutritionProfileStored("user-1"), backend: "memory" };
    });

    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const pending = GET(new Request("http://localhost/api/v1/training/today"));
    await vi.waitFor(() => expect(started).toBe(4));
    gate.release();
    const response = await pending;
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      today: { readinessState: string; readinessScore: number | null };
      honesty: { readiness: string };
    };
    expect(body.today.readinessScore).toBeNull();
    expect(body.today.readinessState).toBe("MISSING");
    expect(body.honesty.readiness).toBe("MISSING");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(readReadiness).toHaveBeenCalledTimes(1);
    const readinessRequest = vi.mocked(readReadiness).mock.calls[0]?.[0];
    expect(readinessRequest).toBeInstanceOf(Request);
    expect(new URL(readinessRequest.url).pathname).toBe("/api/v1/readiness");
    vi.unstubAllGlobals();
  });

  it("does not call the reads for the sports catalog", async () => {
    const response = await GET(new Request("http://localhost/api/v1/training/today?view=sports"));
    expect(response.status).toBe(200);
    const body = (await response.json()) as { sports: unknown[] };
    expect(body.sports.length).toBeGreaterThan(0);
    expect(readSportsIdentity).not.toHaveBeenCalled();
    expect(readReadiness).not.toHaveBeenCalled();
  });

  it("returns the auth failure without reading training data", async () => {
    vi.mocked(requireAuth).mockResolvedValue({
      ok: false,
      response: NextResponse.json({ error: "unauthorized" }, { status: 401 })
    });
    const response = await GET(new Request("http://localhost/api/v1/training/today"));
    expect(response.status).toBe(401);
    expect(readSportsIdentity).not.toHaveBeenCalled();
    expect(readReadiness).not.toHaveBeenCalled();
  });
});
