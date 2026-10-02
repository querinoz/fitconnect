import type { CSSProperties } from "react";
import type { LandingZenithCopy } from "@/lib/landing/copy-types";
import { clearedVideo, SCENE_VIDEOS, STAGE_SCENES, THREAD_VIEWBOX, threadPath, type JourneySceneId } from "@/lib/landing/scene-journey";
import { sceneById } from "@/lib/landing/sport-scenes";
import { cn } from "@/lib/utils";
import { renderStatic } from "@/lib/landing/static-markup";
import { SCENE_ACCENT, SceneArt, sceneArtSrc } from "./scene-art";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The scene stage: one fixed layer behind every chapter (design/landing/DIRECTION.md §10).
 * Server-rendered and decorative (`aria-hidden`) — the journey index in chapter 02 carries the same
 * information for assistive tech. Without JavaScript it simply shows the runner and the first line.
 *
 * Footage renders only for scenes whose licence is cleared (lib/landing/scene-journey.ts, H14):
 * today that is none, so each layer is its sport's telemetry art.
 */
export function SceneStage() {
  return (
    <div className="zl-stage" data-zl-stage data-scene={STAGE_SCENES[0]} data-chapter="top" aria-hidden="true">
      {STAGE_SCENES.map((scene, n) => {
        const video = clearedVideo(SCENE_VIDEOS[scene]);
        return (
          <div key={scene} className={cn("zl-stage__layer", n === 0 && "is-active")} data-zl-layer={scene}>
            {/* The runner is inline (painted with the first frame, never an LCP image); every other sport is
                a cached SVG file the engine attaches when its chapter is next (scene-engine.ts). */}
            {n === 0 ? (
              <div className="zl-stage__art" dangerouslySetInnerHTML={{ __html: renderStatic(<SceneArt id={scene} uid={`zls-${scene}`} animated />) }} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- static SVG route; src set on demand
              <img className="zl-stage__art" alt="" decoding="async" data-src={sceneArtSrc(scene)} />
            )}
            {video?.poster && n === 0 ? (
              // The first scene's still is part of the first paint: it is the LCP image once footage exists,
              // so it is prioritised and the clip fades in over it at the same size.
              <picture>
                <source media="(max-width: 767px)" srcSet={video.poster.mobile} />
                {/* eslint-disable-next-line @next/next/no-img-element -- licensed poster still, already optimised (AVIF) */}
                <img className="zl-stage__art zl-stage__poster" src={video.poster.desktop} alt="" fetchPriority="high" decoding="async" style={video.objectPosition ? { objectPosition: video.objectPosition } : undefined} />
              </picture>
            ) : null}
            {video ? (
              <video
                className="zl-stage__video"
                data-zl-video
                data-desktop-mp4={video.desktop.mp4}
                data-desktop-webm={video.desktop.webm}
                data-mobile-mp4={video.mobile.mp4}
                data-mobile-webm={video.mobile.webm}
                data-poster-desktop={video.poster?.desktop}
                data-poster-mobile={video.poster?.mobile}
                style={video.objectPosition ? { objectPosition: video.objectPosition } : undefined}
                muted
                playsInline
                loop
                preload="none"
                tabIndex={-1}
                disablePictureInPicture
              />
            ) : null}
          </div>
        );
      })}
      <div className="zl-stage__scrim" />
      <svg className="zl-thread" viewBox={`0 0 ${THREAD_VIEWBOX.width} ${THREAD_VIEWBOX.height}`} preserveAspectRatio="xMidYMid slice" focusable="false">
        {STAGE_SCENES.map((scene, n) => (
          <path
            key={scene}
            className={cn("zl-thread__path", n === 0 && "is-active")}
            data-zl-thread={scene}
            d={threadPath(scene)}
            pathLength={1}
            style={{ ["--zl-scene-accent" as string]: SCENE_ACCENT[scene] } as CSSProperties}
          />
        ))}
      </svg>
    </div>
  );
}

/**
 * The stage's front layer: the sport HUD and the story arc, in the empty side margins of wide
 * screens. Above the chapters, below the nav, never takes pointer events. (The telemetry thread
 * itself runs behind the chapters, on the stage, so it never crosses text.)
 */
export function SceneThread({ copy }: { copy: LandingZenithCopy }) {
  const sportLabel = (scene: JourneySceneId) => (scene === "summit" ? "FitConnect™" : copy.sports.chapters[scene].sport);
  const metrics = (scene: JourneySceneId) => (scene === "summit" ? [] : sceneById(scene).telemetry);
  return (
    <div className="zl-stage-front" data-zl-stage-front data-chapter="top" aria-hidden="true">
      <div className="zl-stage__hud zl-mono">
        {STAGE_SCENES.map((scene, n) => (
          <p key={scene} className={cn("zl-stage__hud-item", n === 0 && "is-active")} data-zl-hud={scene} style={{ ["--zl-scene-accent" as string]: SCENE_ACCENT[scene] } as CSSProperties}>
            <span className="zl-stage__hud-index">{pad(n + 1)}</span>
            <span>{sportLabel(scene)}</span>
            {metrics(scene).map((m) => (
              <span key={m} className="zl-stage__hud-metric">
                {m}
              </span>
            ))}
          </p>
        ))}
      </div>
      <div className="zl-stage__arc zl-mono">
        {copy.journey.arc.map((label, n) => (
          <p key={label} className={cn(n === 0 && "is-active")} data-zl-arc-label={String(n)}>
            {label}
          </p>
        ))}
      </div>
    </div>
  );
}
