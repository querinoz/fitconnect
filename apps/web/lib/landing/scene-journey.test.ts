import { describe, expect, it } from "vitest";
import { SPORT_REGISTRY } from "@/lib/sport-intelligence/sport-registry";
import {
  clearedVideo,
  JOURNEY,
  licenceGate,
  planVideos,
  SCENE_VIDEOS,
  SPORT_HANDOFFS,
  STAGE_SCENES,
  THREAD_VIEWBOX,
  threadPath,
  WORLD_CYCLE,
  worldCycleScene,
  type SceneVideo
} from "./scene-journey";
import { sceneById } from "./sport-scenes";

describe("scene journey — one athlete → many sports → one intelligence → one ecosystem → FitConnect™", () => {
  it("walks every chapter of the landing once, in page order, with a monotonic story arc", () => {
    expect(JOURNEY.map((s) => s.chapter)).toEqual(["top", "sports", "how", "recovery", "train", "map", "nutrition", "intelligence", "ecosystem", "ascend", "coach", "devices", "world", "start"]);
    for (let i = 1; i < JOURNEY.length; i++) expect(JOURNEY[i].arc).toBeGreaterThanOrEqual(JOURNEY[i - 1].arc);
    expect(JOURNEY[0]).toMatchObject({ chapter: "top", scene: "run", arc: 0 });
    expect(JOURNEY.at(-1)).toMatchObject({ chapter: "start", scene: "summit", arc: 4 });
  });

  it("maps each product chapter to the sport the brief asked for (motocross → mountain biking)", () => {
    const at = (chapter: string) => JOURNEY.find((s) => s.chapter === chapter)?.scene;
    expect(at("how")).toBe("football");
    expect(at("recovery")).toBe("swim");
    expect(at("train")).toBe("tennis");
    expect(at("map")).toBe("ride");
    expect(at("nutrition")).toBe("lift");
    expect(at("intelligence")).toBe("mtb");
    expect(at("ascend")).toBe("bjj");
    expect(at("coach")).toBe("bjj");
  });

  it("only uses sports the product registers", () => {
    for (const scene of STAGE_SCENES) {
      if (scene === "summit") continue;
      expect(SPORT_REGISTRY[sceneById(scene).sport], scene).toBeDefined();
    }
    expect(sceneById("mtb").sport).toBe("MOUNTAIN_BIKING");
    expect(sceneById("bjj").sport).toBe("MARTIAL_ARTS");
  });

  it("the Sport World climax runs through every registered sport, faster, into the summit", () => {
    expect(WORLD_CYCLE.at(-1)).toBe("summit");
    for (const scene of WORLD_CYCLE) if (scene !== "summit") expect(SPORT_REGISTRY[sceneById(scene).sport], scene).toBeDefined();
    expect(WORLD_CYCLE).not.toContain("surf" as never);
    for (const scene of WORLD_CYCLE) expect(STAGE_SCENES, scene).toContain(scene);
    const seen: string[] = [];
    let firstStepLength = 0;
    let lastStepLength = 0;
    let prev = worldCycleScene(0);
    let since = 0;
    for (let i = 0; i <= 1000; i++) {
      const scene = worldCycleScene(i / 1000);
      if (!seen.includes(scene)) seen.push(scene);
      if (scene !== prev) {
        if (!firstStepLength) firstStepLength = since;
        if (scene !== "summit") lastStepLength = since;
        prev = scene;
        since = 0;
      }
      since++;
    }
    expect(seen).toEqual(WORLD_CYCLE);
    expect(lastStepLength).toBeLessThan(firstStepLength);
    expect(worldCycleScene(-1)).toBe("run");
    expect(worldCycleScene(2)).toBe("summit");
  });

  it("stage layers are unique and ordered as the reader meets them; handoffs skip repeats", () => {
    expect(new Set(STAGE_SCENES).size).toBe(STAGE_SCENES.length);
    expect(STAGE_SCENES[0]).toBe("run");
    expect(STAGE_SCENES).toContain("summit");
    expect(SPORT_HANDOFFS.map((s) => s.scene)).toEqual(["football", "swim", "tennis", "ride", "lift", "mtb", "bjj"]);
  });

  it("every sport's thread has the same shape budget and stays inside the band", () => {
    const counts = STAGE_SCENES.map((scene) => {
      const d = threadPath(scene);
      const nums = d.match(/-?\d+/g)?.map(Number) ?? [];
      const ys = nums.filter((_, i) => i % 2 === 1);
      for (const y of ys) {
        expect(y, scene).toBeGreaterThanOrEqual(0);
        expect(y, scene).toBeLessThanOrEqual(THREAD_VIEWBOX.height);
      }
      expect(new Set(ys).size, `${scene} is not flat`).toBeGreaterThan(3);
      return (d.match(/[ML]/g) ?? []).length;
    });
    expect(new Set(counts).size).toBe(1);
  });
});

describe("licensed footage gate (HUMAN_DECISIONS H14)", () => {
  const video = (licence: Partial<SceneVideo["licence"]>, mp4 = "/zenith/landing/video/run-1920.mp4", extra: Partial<SceneVideo> = {}): SceneVideo => ({
    desktop: { mp4, webm: "/zenith/landing/video/run-1920.webm", width: 1920, height: 1080 },
    mobile: { mp4: "/zenith/landing/video/run-720x1280.mp4", width: 720, height: 1280 },
    poster: { desktop: "/zenith/landing/video/run-1920.avif", mobile: "/zenith/landing/video/run-720x1280.avif" },
    durationSeconds: 8,
    licence: { status: "cleared", source: "In-house shoot", licence: "Commercial web", reference: "PO-2026-0142", clearedOn: "2026-10-01", ...licence },
    ...extra
  });

  it("the gate is explicit: every scene not cleared stays on its telemetry art", () => {
    const gate = licenceGate();
    expect(gate.decision).toBe("H14");
    expect([...gate.cleared, ...gate.pending].sort()).toEqual([...STAGE_SCENES].sort());
    for (const scene of gate.pending) expect(clearedVideo(SCENE_VIDEOS[scene])).toBeNull();
  });

  it("refuses footage that is pending, undocumented, undated or hot-linked", () => {
    expect(clearedVideo(video({ status: "pending" }))).toBeNull();
    expect(clearedVideo(video({ source: " " }))).toBeNull();
    expect(clearedVideo(video({ licence: "" }))).toBeNull();
    expect(clearedVideo(video({ reference: "" }))).toBeNull();
    expect(clearedVideo(video({ clearedOn: undefined }))).toBeNull();
    expect(clearedVideo(video({ clearedOn: "soon" }))).toBeNull();
    expect(clearedVideo(video({}, "https://cdn.example.com/run.mp4"))).toBeNull();
    expect(clearedVideo(video({}, "//cdn.example.com/run.mp4"))).toBeNull();
    expect(clearedVideo(video({}, undefined, { mobile: { mp4: "", width: 720, height: 1280 } }))).toBeNull();
    expect(clearedVideo(video({}, undefined, { poster: { desktop: "https://img.example.com/p.jpg", mobile: "/p.avif" } }))).toBeNull();
    expect(clearedVideo(video({}, undefined, { durationSeconds: 45 }))).toBeNull();
    expect(clearedVideo(video({}))).not.toBeNull();
  });

  it("counts cleared scenes when footage is added", () => {
    const gate = licenceGate({ run: video({}), swim: video({ status: "pending" }) });
    expect(gate.cleared).toEqual(["run"]);
    expect(gate.pending).toContain("swim");
  });
});

describe("video loading plan", () => {
  const env = { motion: true, saveData: false, visible: true };

  it("plays the active scene, warms the next, holds the previous, detaches the rest", () => {
    expect(planVideos(3, 9, env)).toEqual(["unload", "unload", "hold", "play", "warm", "unload", "unload", "unload", "unload"]);
    expect(planVideos(0, 3, env)).toEqual(["play", "warm", "unload"]);
    expect(planVideos(2, 3, env)).toEqual(["unload", "hold", "play"]);
  });

  it("loads the first clip alone until the reader scrolls", () => {
    expect(planVideos(0, 4, { ...env, warmNext: false })).toEqual(["play", "unload", "unload", "unload"]);
    expect(planVideos(0, 4, { ...env, warmNext: true })).toEqual(["play", "warm", "unload", "unload"]);
  });

  it("never plays more than one clip, never attaches more than three sources", () => {
    for (let active = 0; active < 9; active++) {
      const plan = planVideos(active, 9, env);
      expect(plan.filter((a) => a === "play").length).toBe(1);
      expect(plan.filter((a) => a !== "unload").length).toBeLessThanOrEqual(3);
    }
  });

  it("never attaches more than two new sources at once", () => {
    for (let active = 0; active < 9; active++) {
      const attached = planVideos(active, 9, env).filter((a) => a === "play" || a === "warm");
      expect(attached.length).toBeLessThanOrEqual(2);
    }
  });

  it("loads nothing under reduced motion or Save-Data, and pauses in a hidden tab", () => {
    expect(new Set(planVideos(4, 9, { ...env, motion: false }))).toEqual(new Set(["unload"]));
    expect(new Set(planVideos(4, 9, { ...env, saveData: true }))).toEqual(new Set(["unload"]));
    expect(planVideos(1, 3, { ...env, visible: false })).toEqual(["hold", "hold", "warm"]);
  });
});
