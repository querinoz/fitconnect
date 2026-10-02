import type { LandingSceneId } from "./copy-types";

/**
 * Cinematic Sport Scene Engine — data layer (design/landing/DIRECTION.md §10).
 *
 * The landing is one continuous story: one athlete → many sports → one intelligence → one ecosystem
 * → FitConnect™. A single fixed stage sits behind every chapter; as the reader moves through the
 * product, the athlete changes sport underneath it and one telemetry line crosses the screen into
 * the next sport. This file says which sport carries which chapter, draws each sport's line, and
 * decides which (licensed) footage may load. It is data + pure functions only: the markup is
 * `components/landing/zenith/scene-stage.tsx`, the runtime is `landing-motion.ts`.
 */

/** Every sport scene the stage can show (all registered sports) plus the summit where the lines converge. */
export type JourneySceneId = LandingSceneId | "summit";

export type LandingChapterId =
  | "top"
  | "sports"
  | "how"
  | "recovery"
  | "train"
  | "map"
  | "nutrition"
  | "intelligence"
  | "ecosystem"
  | "ascend"
  | "coach"
  | "devices"
  | "world"
  | "start";

/** Index into `copy.journey.arc`: 0 one athlete · 1 many sports · 2 one intelligence · 3 one ecosystem · 4 FitConnect™. */
export type JourneyArc = 0 | 1 | 2 | 3 | 4;

export type JourneyStop = { chapter: LandingChapterId; scene: JourneySceneId; arc: JourneyArc };

/**
 * Chapter → sport, in page order. Motocross is not a registered sport, so the rugged "one
 * intelligence" leg is mountain biking (MOUNTAIN_BIKING); jiu-jitsu is MARTIAL_ARTS (combat
 * taxonomy discipline `bjj`).
 */
export const JOURNEY: JourneyStop[] = [
  { chapter: "top", scene: "run", arc: 0 },
  { chapter: "sports", scene: "run", arc: 1 },
  { chapter: "how", scene: "football", arc: 1 },
  { chapter: "recovery", scene: "swim", arc: 1 },
  { chapter: "train", scene: "tennis", arc: 1 },
  { chapter: "map", scene: "ride", arc: 1 },
  { chapter: "nutrition", scene: "lift", arc: 1 },
  { chapter: "intelligence", scene: "mtb", arc: 2 },
  { chapter: "ecosystem", scene: "mtb", arc: 3 },
  { chapter: "ascend", scene: "bjj", arc: 3 },
  { chapter: "coach", scene: "bjj", arc: 3 },
  { chapter: "devices", scene: "summit", arc: 3 },
  { chapter: "world", scene: "summit", arc: 3 },
  { chapter: "start", scene: "summit", arc: 4 }
];

export function stopFor(chapter: LandingChapterId): JourneyStop {
  const stop = JOURNEY.find((s) => s.chapter === chapter);
  if (!stop) throw new Error(`Chapter ${chapter} is not on the journey`);
  return stop;
}

/**
 * The Sport World chapter (13) is the climax: while it crosses the screen the stage runs through
 * every sport faster and faster, ending on the summit — different sports, different athletes,
 * one connected world. Registered sports only: motocross is mountain biking; surf is not in the
 * registry, so the water leg is swimming + rowing.
 */
export const WORLD_CYCLE: JourneySceneId[] = ["run", "ride", "football", "tennis", "swim", "bjj", "mtb", "lift", "court", "fight", "row", "summit"];

/** The stage layers, in the order the reader meets them (each sport once). */
export const STAGE_SCENES: JourneySceneId[] = [...JOURNEY.map((s) => s.scene), ...WORLD_CYCLE].filter((s, i, all) => all.indexOf(s) === i);

/**
 * Which scene of the World cycle is on screen at progress p ∈ [0, 1] through the chapter. The
 * steps get shorter as the cycle goes on (the sports "accelerate"), and the last quarter holds
 * the summit.
 */
export function worldCycleScene(p: number): JourneySceneId {
  const clamped = Math.min(1, Math.max(0, p));
  if (clamped >= 0.78) return "summit";
  const n = WORLD_CYCLE.length - 1; // sports before the summit
  // ease-in: early sports hold longer, later ones flash by
  const eased = (clamped / 0.78) ** 2;
  return WORLD_CYCLE[Math.min(n - 1, Math.floor(eased * n))];
}

/** The chapter where each sport first takes over — the journey index links here. */
export const SPORT_HANDOFFS: JourneyStop[] = JOURNEY.filter(
  (s, i) => i > 0 && s.scene !== "summit" && s.scene !== JOURNEY[i - 1].scene
);

/* ── The telemetry thread ───────────────────────────────────────────────────────────────────
 * One line per sport, drawn in a 1600 × 300 band. The shapes are sport signatures (stride,
 * sprints, strokes, rallies, climbs, sets, descents, rounds, the summit) — illustrations, never
 * data, and never labelled with values. Same point count for every sport so the stage can swap
 * them in place.
 */
export const THREAD_VIEWBOX = { width: 1600, height: 300 } as const;
const POINTS = 72;

const frac = (v: number) => v - Math.floor(v);
const bump = (t: number, at: number, height: number, width = 0.018) => height * Math.exp(-((t - at) ** 2) / (2 * width * width));

/** Height of each sport's line at t ∈ [0, 1], as 0 (baseline) → 1 (top of the band). */
const SIGNATURE: Record<JourneySceneId, (t: number) => number> = {
  // cadence: even foot strikes
  run: (t) => 0.26 + 0.34 * Math.abs(Math.sin(t * Math.PI * 16)) ** 1.6,
  // intermittent sprints on a jogging base
  football: (t) =>
    0.16 +
    0.04 * Math.sin(t * Math.PI * 38) +
    [
      [0.08, 0.5],
      [0.19, 0.8],
      [0.23, 0.55],
      [0.41, 0.9],
      [0.55, 0.5],
      [0.58, 0.82],
      [0.74, 0.68],
      [0.9, 0.95]
    ].reduce((sum, [at, h]) => sum + bump(t, at, h), 0),
  // stroke rhythm
  swim: (t) => 0.36 + 0.18 * Math.sin(t * Math.PI * 2 * 9) + 0.05 * Math.sin(t * Math.PI * 2 * 27),
  // rally arcs, one bounce per shot
  tennis: (t) => {
    const k = 7;
    const u = frac(t * k);
    const h = [0.9, 0.7, 1, 0.8, 0.95, 0.75, 0.85][Math.min(k - 1, Math.floor(t * k))];
    return 0.1 + 0.78 * 4 * u * (1 - u) * h;
  },
  // rolling elevation profile
  ride: (t) => 0.34 + 0.26 * Math.sin(t * Math.PI * 2 * 1.2 - 1) + 0.12 * Math.sin(t * Math.PI * 2 * 3.7) + 0.04 * Math.sin(t * Math.PI * 2 * 11),
  // three sets of five reps
  lift: (t) => {
    for (const start of [0.08, 0.39, 0.7]) {
      if (t >= start && t <= start + 0.22) return 0.14 + 0.72 * Math.abs(Math.sin((Math.PI * 5 * (t - start)) / 0.22));
    }
    return 0.14;
  },
  // rugged descent
  mtb: (t) => 0.86 - 0.62 * t + 0.1 * Math.sin(t * Math.PI * 2 * 7) + 0.07 * Math.sin(t * 123.4) * Math.sin(t * 47.1),
  // five rounds of scrambles with rest between
  bjj: (t) => (frac(t * 5) < 0.74 ? 0.54 + 0.22 * Math.sin(t * Math.PI * 2 * 44) * Math.sin(t * Math.PI * 2 * 6.5) : 0.2),
  // dribble bounces with jump peaks
  court: (t) => 0.2 + 0.14 * Math.abs(Math.sin(t * Math.PI * 30)) + bump(t, 0.3, 0.55, 0.025) + bump(t, 0.62, 0.62, 0.025) + bump(t, 0.88, 0.7, 0.025),
  // rounds of combinations, rest between
  fight: (t) => (frac(t * 4) < 0.7 ? 0.22 + 0.62 * Math.abs(Math.sin(t * Math.PI * 34)) ** 6 : 0.14),
  // strokes: fast drive, slow recovery
  row: (t) => {
    const u = frac(t * 8);
    return 0.18 + (u < 0.3 ? 0.62 * (u / 0.3) : 0.62 * (1 - (u - 0.3) / 0.7));
  },
  // everything converges on the summit
  summit: (t) => 0.08 + 0.82 * t ** 1.6 + 0.05 * Math.sin(t * Math.PI * 2 * 9) * (1 - t)
};

export function threadPath(scene: JourneySceneId): string {
  const { width, height } = THREAD_VIEWBOX;
  const top = 24;
  const bottom = height - 24;
  const fn = SIGNATURE[scene];
  let d = "";
  for (let i = 0; i <= POINTS; i++) {
    const t = i / POINTS;
    const v = Math.min(1, Math.max(0, fn(t)));
    const x = Math.round(-20 + t * (width + 40));
    const y = Math.round(bottom - v * (bottom - top));
    d += `${i === 0 ? "M" : "L"}${x} ${y}`;
  }
  return d;
}

/* ── Licensed footage ───────────────────────────────────────────────────────────────────────
 * Video is optional and licence-gated. Footage is self-hosted under /public/zenith/landing/video/
 * and only renders once its commercial licence is recorded here as cleared (HUMAN_DECISIONS H14).
 * Until then every scene uses its telemetry art — the stage, the thread and the loading plan work
 * the same either way. The art is the base layer; a licensed poster still (optional) and the clip
 * are attached only for the active and next scene, and a clip fades in once it is actually playing.
 */
export type MediaLicence = {
  status: "pending" | "cleared";
  /** Who supplied the footage (agency, photographer, in-house shoot). */
  source: string;
  /** Licence name / terms that allow commercial web use. */
  licence: string;
  /** Contract, invoice or licence id the owner can produce on request. */
  reference: string;
  /** ISO date the owner confirmed the licence. */
  clearedOn?: string;
};

/** One encoding of a clip. H.264 MP4 always; WebM (VP9/AV1) when available. No audio track. */
export type VideoRendition = { mp4: string; webm?: string; width: number; height: number };

export type SceneVideo = {
  /** Landscape, ≤ 1920 × 1080, short seamless loop. */
  desktop: VideoRendition;
  /** Dedicated portrait crop for phones (≤ 1080 × 1350 or 720 × 1280), lower bitrate. */
  mobile: VideoRendition;
  /** Stills from the same licensed clip, shown until it plays (the telemetry art sits under both). */
  poster?: { desktop: string; mobile: string };
  /** Keeps the athlete in frame for every crop, e.g. "70% 50%". */
  objectPosition?: string;
  durationSeconds: number;
  licence: MediaLicence;
};

/** H14 is open: no footage has a recorded commercial licence, so this map is intentionally empty. */
export const SCENE_VIDEOS: Partial<Record<JourneySceneId, SceneVideo>> = {};

const sameOrigin = (path: string | undefined) => !path || (path.startsWith("/") && !path.startsWith("//"));

/** A video only plays when its licence is cleared with source, terms, reference and date, and it is self-hosted. */
export function clearedVideo(video: SceneVideo | null | undefined): SceneVideo | null {
  if (!video) return null;
  const l = video.licence;
  if (l.status !== "cleared") return null;
  if (!l.source.trim() || !l.licence.trim() || !l.reference.trim() || !l.clearedOn || !/^\d{4}-\d{2}-\d{2}$/.test(l.clearedOn)) return null;
  const renditions = [video.desktop, video.mobile];
  if (renditions.some((r) => !r?.mp4 || !sameOrigin(r.mp4) || !sameOrigin(r.webm) || !(r.width > 0 && r.height > 0))) return null;
  if (video.poster && (!sameOrigin(video.poster.desktop) || !sameOrigin(video.poster.mobile))) return null;
  // background loops only: long clips are a bandwidth test, not an experience
  if (!(video.durationSeconds > 0 && video.durationSeconds <= 12)) return null;
  return video;
}

export function licenceGate(videos: Partial<Record<JourneySceneId, SceneVideo>> = SCENE_VIDEOS) {
  const cleared = STAGE_SCENES.filter((s) => clearedVideo(videos[s]) !== null);
  return { decision: "H14" as const, cleared, pending: STAGE_SCENES.filter((s) => !cleared.includes(s)) };
}

/**
 * What each stage layer's video should do when `active` is on screen. One clip plays at a time; at
 * most three hold a source — the previous one (paused, buffer kept for a quick scroll back), the
 * active one and the next one warming up (only once the reader has started scrolling, so the first
 * clip always loads alone). Everything else is detached so the browser can free it.
 */
export type VideoAction = "play" | "warm" | "hold" | "unload";

export function planVideos(
  active: number,
  count: number,
  env: { motion: boolean; saveData: boolean; visible: boolean; /** false until the reader has scrolled: the first clip loads alone */ warmNext?: boolean }
): VideoAction[] {
  const warmNext = env.warmNext ?? true;
  return Array.from({ length: count }, (_, i) => {
    if (!env.motion || env.saveData) return "unload";
    if (i === active) return env.visible ? "play" : "hold";
    if (i === active + 1) return warmNext ? "warm" : "unload";
    if (i === active - 1) return "hold";
    return "unload";
  });
}
