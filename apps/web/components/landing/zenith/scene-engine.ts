import { planVideos, worldCycleScene, type VideoAction } from "@/lib/landing/scene-journey";

/**
 * Cinematic Sport Scene Engine — runtime (data: lib/landing/scene-journey.ts, markup: scene-stage.tsx).
 *
 * One fixed stage sits behind the whole landing. Each chapter declares the sport that carries it
 * (`data-zl-scene`) and its phase of the story (`data-zl-arc`). When a chapter crosses the middle
 * of the viewport, the stage hands over: the previous sport's telemetry line runs off the screen
 * while the next one draws in, and the background cross-fades to the new sport.
 *
 * The Sport World chapter (`data-zl-world-cycle`) is the climax: while it crosses the screen the
 * scroll position drives the stage through every sport, faster and faster, into the summit.
 *
 * Cost model: one IntersectionObserver on a 1 %-high band at the centre of the viewport; a scroll
 * listener exists only while the World chapter is near, and reads one rectangle per frame. Classes
 * only; CSS does every transition (and none under reduced motion, where the World cycle is off).
 * Licensed footage, when there is any, follows `planVideos`: the active scene plays, the next one
 * is warmed, the previous one is paused, the rest are detached — and nothing plays during the
 * rapid World cycle.
 */
export function startSceneEngine(root: HTMLElement, opts: { motion: boolean }): () => void {
  const stage = root.querySelector<HTMLElement>("[data-zl-stage]");
  if (!stage || typeof IntersectionObserver === "undefined") return () => {};

  const front = root.querySelector<HTMLElement>("[data-zl-stage-front]");
  const layers = Array.from(stage.querySelectorAll<HTMLElement>("[data-zl-layer]"));
  const order = layers.map((l) => l.dataset.zlLayer ?? "");
  const collect = (attr: string) => Array.from(root.querySelectorAll<Element>(`[${attr}]`)).map((el) => [el.getAttribute(attr) ?? "", el] as const);
  const marked = [
    ...layers.map((l) => [l.dataset.zlLayer ?? "", l as Element] as const),
    ...collect("data-zl-thread"),
    ...collect("data-zl-hud"),
    ...collect("data-zl-word")
  ];
  const arcs = collect("data-zl-arc-label");
  const videos = layers.map((l) => l.querySelector<HTMLVideoElement>("video[data-zl-video]"));
  const images = layers.map((l) => l.querySelector<HTMLImageElement>("img[data-src]"));
  const hasVideo = videos.some(Boolean);
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const saveData = Boolean(connection?.saveData);
  const world = root.querySelector<HTMLElement>("[data-zl-world-cycle]");
  const cycling = opts.motion && world !== null;

  let current = stage.dataset.scene ?? order[0];
  let leaveTimer = 0;
  // The first clip loads alone; the next one is warmed only once the reader starts scrolling.
  let scrolled = false;
  const onFirstScroll = () => {
    scrolled = true;
    window.removeEventListener("scroll", onFirstScroll);
    applyVideos();
  };
  if (hasVideo) window.addEventListener("scroll", onFirstScroll, { passive: true });

  const attach = (index: number) => {
    const img = images[index];
    if (img?.dataset.src && !img.getAttribute("src")) img.setAttribute("src", img.dataset.src);
  };
  // Scene art files: the active sport and its neighbours are attached; nothing else is requested.
  const attachArt = () => {
    const i = order.indexOf(current);
    [i, i + 1, i - 1].forEach(attach);
  };

  const applyVideos = () => {
    if (!hasVideo) return;
    if (cycling && stage.dataset.chapter === "world") {
      for (const video of videos) if (video) applyVideo(video, "hold");
      return;
    }
    const plan = planVideos(order.indexOf(current), order.length, {
      motion: opts.motion,
      saveData,
      visible: document.visibilityState !== "hidden",
      warmNext: scrolled
    });
    plan.forEach((action, i) => {
      const video = videos[i];
      if (video) applyVideo(video, action);
    });
  };

  const setScene = (scene: string | undefined, chapter: string, arc: string | undefined) => {
    stage.dataset.chapter = chapter;
    if (front) front.dataset.chapter = chapter;
    if (arc !== undefined) for (const [name, el] of arcs) el.classList.toggle("is-active", name === arc);
    if (!scene || scene === current || !order.includes(scene)) return;
    const prev = current;
    current = scene;
    stage.dataset.scene = scene;
    stage.classList.add("is-moving");
    window.clearTimeout(leaveTimer);
    for (const [name, el] of marked) {
      el.classList.toggle("is-active", name === scene);
      el.classList.toggle("is-leaving", name === prev);
    }
    leaveTimer = window.setTimeout(() => {
      for (const [, el] of marked) el.classList.remove("is-leaving");
    }, 1700);
    attachArt();
    applyVideos();
  };

  // ── Sport World: scroll-driven cycle through every sport into the summit ──
  let worldNear = false;
  let frame = 0;
  const updateWorld = () => {
    frame = 0;
    if (!world || !worldNear) return;
    const rect = world.getBoundingClientRect();
    const vh = window.innerHeight;
    // 0 when the chapter's top reaches 60 % of the screen, 1 when its bottom reaches 40 %
    const p = (vh * 0.6 - rect.top) / Math.max(1, rect.height - vh * 0.2);
    if (p < 0 || p > 1) return;
    setScene(worldCycleScene(p), world.id, world.dataset.zlArc);
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(updateWorld);
  };
  const worldIo =
    cycling && world
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const near = entry.isIntersecting;
              if (near === worldNear) continue;
              worldNear = near;
              if (near) {
                // every sport of the cycle is a ~3 KB SVG: attach them all before the climax starts
                order.forEach((_, i) => attach(i));
                window.addEventListener("scroll", onScroll, { passive: true });
                onScroll();
              } else {
                window.removeEventListener("scroll", onScroll);
              }
            }
          },
          { rootMargin: "50% 0px 50% 0px" }
        )
      : null;
  if (worldIo && world) worldIo.observe(world);

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        if (cycling && el === world) {
          // the cycle owns the stage here: never flash the chapter's resting scene first
          setScene(undefined, el.id, el.dataset.zlArc);
          onScroll();
          continue;
        }
        setScene(el.dataset.zlScene, el.id, el.dataset.zlArc);
      }
    },
    { rootMargin: "-49% 0px -50% 0px", threshold: 0 }
  );
  root.querySelectorAll<HTMLElement>("[data-zl-scene]").forEach((section) => io.observe(section));

  const onVisibility = () => applyVideos();
  document.addEventListener("visibilitychange", onVisibility);
  stage.classList.add("is-live");
  applyVideos();
  // Warm the next sport once the page is idle (never competes with the first paint).
  const hasIdle = typeof window.requestIdleCallback === "function";
  const warmId = hasIdle ? window.requestIdleCallback(attachArt, { timeout: 4000 }) : window.setTimeout(attachArt, 2500);

  return () => {
    io.disconnect();
    worldIo?.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("scroll", onFirstScroll);
    if (frame) cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", onVisibility);
    window.clearTimeout(leaveTimer);
    if (hasIdle) window.cancelIdleCallback(warmId);
    else window.clearTimeout(warmId);
    stage.classList.remove("is-live");
    for (const video of videos) video?.pause();
  };
}

const isPhone = () => typeof window.matchMedia === "function" && window.matchMedia("(max-width: 767px)").matches;

/** The rendition for this screen: the dedicated mobile crop on phones; WebM (VP9) where supported, else H.264. */
export function pickSource(video: HTMLVideoElement): { src: string; poster?: string } {
  const set = isPhone() ? "mobile" : "desktop";
  const webm = video.getAttribute(`data-${set}-webm`);
  const mp4 = video.getAttribute(`data-${set}-mp4`) ?? "";
  const canWebm = Boolean(webm) && typeof video.canPlayType === "function" && video.canPlayType('video/webm; codecs="vp9"') !== "";
  return { src: canWebm && webm ? webm : mp4, poster: video.getAttribute(`data-poster-${set}`) ?? undefined };
}

/** Applies one planned action to a stage video. Idempotent: re-applying the same action is a no-op. */
export function applyVideo(video: HTMLVideoElement, action: VideoAction) {
  if (action === "play" || action === "warm") {
    const { src, poster } = pickSource(video);
    if (poster && video.getAttribute("poster") !== poster) {
      video.setAttribute("poster", poster);
      // show the still only once it has decoded (never a blank frame over the art)
      const still = new Image();
      still.onload = () => video.classList.add("is-posted");
      still.src = poster;
    }
    if (src && video.getAttribute("src") !== src) video.setAttribute("src", src);
    video.preload = "auto";
    if (action === "play") {
      // The art (and poster) stay underneath: the clip only fades in once frames are playing.
      if (!video.dataset.zlWatch) {
        video.dataset.zlWatch = "1";
        video.addEventListener("playing", () => video.classList.add("is-playing"));
      }
      const played = video.play?.();
      if (played && typeof played.catch === "function") played.catch(() => undefined);
    } else {
      video.pause?.();
    }
    return;
  }
  video.pause?.();
  if (action === "unload" && video.hasAttribute("src")) {
    video.classList.remove("is-playing");
    video.removeAttribute("src");
    video.preload = "none";
    video.load?.();
  }
}
