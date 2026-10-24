"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Flag, Heart, ImagePlus, MapPin, Navigation, Star, Video, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { dict } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n-provider";
import type { SpotSummary } from "@/lib/spots/types";
import { formatDistance } from "./map-filters";
import { spotWindowCopy } from "./spot-window-copy";

type Review = { id: string; rating: number | null; comment: string | null; createdAt: string; mine: boolean };
type Photo = { id: string; url: string; width: number; height: number; createdAt: string; mine: boolean };
type Detail = SpotSummary & {
  sports: string[];
  indoor: boolean | null;
  likeCount: number;
  spotType: string | null;
  sourceProvider: string | null;
  sourceStatus: string | null;
  difficultySystem: string | null;
  difficultyValue: string | null;
  address: string | null;
  website: string | null;
  accessStatus: string | null;
  surface: string | null;
  lastSeenAt: string | null;
  openingHours: string | null;
  description: string;
};
type Payload = {
  spot: Detail;
  community: { ratingAvg: number | null; reviewCount: number; likeCount: number; photoCount: number; liked: boolean; myReview: Review | null };
  reviews: { reviews: Review[]; nextCursor: string | null };
  photos: Photo[];
  directions: { google: string; osm: string; apple: string } | null;
  attribution: { text: string; licence: string | null; url: string | null } | null;
};
type WebcamResp = {
  status: string;
  webcams: Array<{ id: string; title: string; distanceKm: number | null; live: boolean; previewUrl: string | null; detailUrl: string; attribution: string }>;
};

const MAX_COMMENT = 280;

function Stars({ value, onPick, label }: { value: number | null; onPick?: (n: number) => void; label: string }) {
  return (
    <div className="flex items-center gap-1" role={onPick ? "radiogroup" : undefined} aria-label={label}>
      {onPick ? (
        <button
          type="button"
          role="radio"
          aria-checked={value === 0}
          aria-label="0"
          onClick={() => onPick(0)}
          className={cn("min-h-9 rounded-full px-2 text-xs", value === 0 ? "bg-eos-voltline text-eos-floor" : "text-white/50 hover:text-white")}
        >
          0
        </button>
      ) : null}
      {[1, 2, 3, 4, 5].map((n) => {
        const on = value != null && n <= Math.round(value);
        return onPick ? (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={String(n)} onClick={() => onPick(n)} className="flex size-9 items-center justify-center">
            <Star className={cn("h-5 w-5", on ? "fill-eos-voltline text-eos-voltline" : "text-white/30")} aria-hidden />
          </button>
        ) : (
          <Star key={n} className={cn("h-3.5 w-3.5", on ? "fill-eos-voltline text-eos-voltline" : "text-white/25")} aria-hidden />
        );
      })}
    </div>
  );
}

/**
 * Spot details overlay (mockup screen 12). Desktop: panel anchored to the right of the map.
 * Mobile: bottom sheet with collapsed/expanded states. Only real data is shown; missing
 * fields are omitted or say so ("Sem avaliações", "Não classificado").
 */
export function SpotFloatingWindow({
  spot,
  userPos,
  onClose
}: {
  spot: SpotSummary;
  userPos: { lat: number; lng: number } | null;
  onClose: () => void;
}) {
  const { lang } = useLanguage();
  const c = spotWindowCopy(lang);
  const sportNames = dict[lang].spotSport as Record<string, string>;
  const [data, setData] = useState<Payload | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [expanded, setExpanded] = useState(false);
  const [webcams, setWebcams] = useState<WebcamResp | null>(null);
  const [myRating, setMyRating] = useState<number | null>(null);
  const [myComment, setMyComment] = useState("");
  const [saveState, setSaveState] = useState<string | null>(null);
  const [photoState, setPhotoState] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<null | "CORRECTION" | "INCORRECT_INFO">(null);
  const [reportNote, setReportNote] = useState("");
  const [reportState, setReportState] = useState<string | null>(null);
  const [likeBusy, setLikeBusy] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const load = useCallback(
    (signal?: AbortSignal) => {
      setState("loading");
      setData(null);
      setWebcams(null);
      fetch(`/api/v1/spots/${spot.id}/community`, { credentials: "include", signal })
        .then(async (r) => {
          if (!r.ok) throw new Error(String(r.status));
          return (await r.json()) as Payload;
        })
        .then((p) => {
          setData(p);
          setMyRating(p.community.myReview?.rating ?? null);
          setMyComment(p.community.myReview?.comment ?? "");
          setState("ready");
        })
        .catch((e: unknown) => {
          if (e instanceof DOMException && e.name === "AbortError") return;
          setState("error");
        });
      fetch(`/api/v1/spots/${spot.id}/webcams`, { credentials: "include", signal })
        .then(async (r) => (r.ok ? ((await r.json()) as WebcamResp) : { status: "PROVIDER_ERROR", webcams: [] }))
        .then(setWebcams)
        .catch(() => undefined);
    },
    [spot.id]
  );

  useEffect(() => {
    const ac = new AbortController();
    setSaveState(null);
    setPhotoState(null);
    setReportOpen(null);
    setReportState(null);
    load(ac.signal);
    return () => ac.abort();
  }, [load]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const d = data?.spot;
  const community = data?.community;

  const toggleLike = async () => {
    if (!community || likeBusy) return;
    setLikeBusy(true);
    const want = !community.liked;
    try {
      const r = await fetch(`/api/v1/spots/${spot.id}/like`, { method: want ? "POST" : "DELETE", credentials: "include" });
      if (!r.ok) throw new Error(String(r.status));
      const body = (await r.json()) as { liked: boolean; likeCount: number };
      setData((prev) => (prev ? { ...prev, community: { ...prev.community, liked: body.liked, likeCount: body.likeCount } } : prev));
    } catch {
      setSaveState(c.saveFailed);
    } finally {
      setLikeBusy(false);
    }
  };

  const saveReview = async () => {
    setSaveState(c.saving);
    try {
      const r = await fetch(`/api/v1/spots/${spot.id}/review`, {
        method: "PUT",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ rating: myRating, comment: myComment.trim() || null })
      });
      const body = (await r.json()) as { error?: string; community?: Payload["community"] };
      if (!r.ok) {
        setSaveState(body.error === "demo_read_only" ? c.demoReadOnly : c.saveFailed);
        return;
      }
      setSaveState(c.saved);
      load();
    } catch {
      setSaveState(c.saveFailed);
    }
  };

  const removeReview = async () => {
    const r = await fetch(`/api/v1/spots/${spot.id}/review`, { method: "DELETE", credentials: "include" });
    if (r.ok) {
      setMyRating(null);
      setMyComment("");
      load();
    }
  };

  const loadMore = async () => {
    if (!data?.reviews.nextCursor) return;
    const r = await fetch(`/api/v1/spots/${spot.id}/reviews?cursor=${encodeURIComponent(data.reviews.nextCursor)}`, { credentials: "include" });
    if (!r.ok) return;
    const body = (await r.json()) as Payload["reviews"];
    setData((prev) => (prev ? { ...prev, reviews: { reviews: [...prev.reviews.reviews, ...body.reviews], nextCursor: body.nextCursor } } : prev));
  };

  const upload = async (file: File) => {
    setPhotoState(c.saving);
    const form = new FormData();
    form.set("file", file);
    try {
      const r = await fetch(`/api/v1/spots/${spot.id}/photos`, { method: "POST", credentials: "include", body: form });
      const body = (await r.json()) as { error?: string };
      if (!r.ok) {
        setPhotoState(body.error === "demo_read_only" ? c.demoReadOnly : c.photoErrors[body.error ?? ""] ?? c.photoErrors.default);
        return;
      }
      setPhotoState(null);
      load();
    } catch {
      setPhotoState(c.photoErrors.default);
    }
  };

  const sendReport = async () => {
    if (!reportOpen) return;
    const r = await fetch(`/api/v1/spots/${spot.id}/report`, {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reason: reportOpen, note: reportNote.trim() || null })
    });
    setReportState(r.ok ? c.reportSent : c.saveFailed);
    if (r.ok) setReportOpen(null);
  };

  const distanceM =
    userPos && d
      ? 2 * 6371000 * Math.asin(Math.sqrt(Math.sin(((d.approxLat - userPos.lat) * Math.PI) / 360) ** 2 + Math.cos((userPos.lat * Math.PI) / 180) * Math.cos((d.approxLat * Math.PI) / 180) * Math.sin(((d.approxLng - userPos.lng) * Math.PI) / 360) ** 2))
      : null;
  const ratingText = community && community.reviewCount > 0 && community.ratingAvg != null ? community.ratingAvg.toFixed(1) : null;
  const heroPhoto = data?.photos[0];
  const updated = d?.lastSeenAt ?? d?.retrievedAt ?? null;
  const updatedText = updated ? new Date(updated).toLocaleDateString(lang === "pt" ? "pt-PT" : "en-GB") : null;
  const sports = d?.sports?.length ? d.sports : [spot.sportKey];

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-label={spot.name}
      data-testid="spot-floating-window"
      data-spot-id={spot.id}
      data-state={state}
      onClick={(e) => e.stopPropagation()}
      className={cn(
        "absolute z-20 flex flex-col overflow-hidden border border-[#26384D] bg-[#0B111C] shadow-2xl",
        // mobile bottom sheet
        "inset-x-0 bottom-0 rounded-t-[20px] pb-[env(safe-area-inset-bottom)]",
        expanded ? "max-h-[88%]" : "max-h-[52%]",
        // desktop anchored panel
        "md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:max-h-none md:w-[380px] md:rounded-[20px]"
      )}
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex min-h-10 items-center gap-1 text-xs text-white/55 md:hidden"
          aria-expanded={expanded}
        >
          {expanded ? <ChevronDown className="h-4 w-4" aria-hidden /> : <ChevronUp className="h-4 w-4" aria-hidden />}
          {expanded ? c.collapse : c.expand}
        </button>
        <span className="hidden md:block" />
        <button ref={closeRef} type="button" onClick={onClose} aria-label={c.close} className="flex size-10 items-center justify-center rounded-full text-white/60 hover:bg-white/5 hover:text-white" data-testid="spot-window-close">
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
        {heroPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={heroPhoto.url} alt="" loading="lazy" className="mb-3 aspect-[16/9] w-full rounded-2xl object-cover" />
        ) : (
          <div className="mb-3 flex aspect-[16/7] w-full items-center justify-center rounded-2xl border border-[#1A293B] bg-[#090F19] text-xs text-white/35" data-testid="spot-no-photo">
            <MapPin className="mr-1.5 h-4 w-4" aria-hidden /> {c.noPhoto}
          </div>
        )}

        <h2 className="text-lg font-semibold leading-tight text-white">{spot.name}</h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {sports.map((s) => (
            <span key={s} className="rounded-full border border-[#26384D] px-2.5 py-1 text-[11px] text-white/80">
              {sportNames[s] ?? s}
            </span>
          ))}
          {d?.indoor != null ? (
            <span className="rounded-full border border-[#26384D] px-2.5 py-1 text-[11px] text-white/60">{d.indoor ? c.indoor : c.outdoor}</span>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-3 divide-x divide-[#1A293B] rounded-2xl border border-[#1A293B] py-3 text-center">
          <div className="px-2">
            <p className={cn("text-base font-bold tabular-nums", ratingText ? "text-eos-voltline" : "text-white/40")} data-testid="spot-rating">
              {ratingText ?? "—"}
            </p>
            <p className="text-[11px] text-white/45">{community && community.reviewCount > 0 ? c.reviews(community.reviewCount) : c.noRatings}</p>
          </div>
          <div className="px-2">
            <p className={cn("text-base font-bold tabular-nums", distanceM != null ? "text-eos-telemetry" : "text-white/40")}>{distanceM != null ? formatDistance(distanceM) : "—"}</p>
            <p className="text-[11px] text-white/45">{c.distance}</p>
          </div>
          <div className="px-2">
            <p className={cn("truncate text-base font-bold", d?.difficultyValue ? "text-[#FFB547]" : "text-white/40")}>{d?.difficultyValue ?? "—"}</p>
            <p className="truncate text-[11px] text-white/45">{d?.difficultyValue ? `${c.difficulty} · ${d.difficultySystem}` : c.unclassified}</p>
          </div>
        </div>

        {state === "loading" ? <p className="mt-3 text-xs text-white/45" role="status">{c.loading}</p> : null}
        {state === "error" ? (
          <div className="mt-3 flex items-center gap-3 text-xs text-white/60" role="alert">
            {c.error}
            <button type="button" className="rounded-full border border-white/15 px-3 py-1 text-white" onClick={() => load()}>
              {c.retry}
            </button>
          </div>
        ) : null}

        {d?.description ? <p className="mt-4 text-sm leading-relaxed text-white/75">{d.description}</p> : null}
        {d?.sourceStatus === "MISSING_AT_SOURCE" ? <p className="mt-3 text-xs text-[#FFB547]">{c.missingAtSource}</p> : null}

        <div className="mt-4 flex gap-2">
          {data?.directions ? (
            <a
              href={data.directions.google}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-eos-voltline text-sm font-semibold text-eos-floor"
              data-testid="spot-directions"
            >
              <Navigation className="h-4 w-4" aria-hidden /> {c.directions}
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => void toggleLike()}
            disabled={!community || likeBusy}
            aria-pressed={community?.liked ?? false}
            className={cn("flex min-h-[52px] min-w-[72px] items-center justify-center gap-1.5 rounded-full border px-4 text-sm", community?.liked ? "border-eos-voltline text-eos-voltline" : "border-[#26384D] text-white/80")}
            data-testid="spot-like"
          >
            <Heart className={cn("h-4 w-4", community?.liked && "fill-eos-voltline")} aria-hidden />
            <span className="tabular-nums" data-testid="spot-like-count">{community?.likeCount ?? 0}</span>
            <span className="sr-only">{community?.liked ? c.liked : c.like}</span>
          </button>
        </div>
        {data?.directions ? (
          <a href={data.directions.osm} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs text-white/50 underline-offset-2 hover:underline">
            {c.directionsAlt}
          </a>
        ) : null}

        {d ? (
          <dl className="mt-5 space-y-2 text-sm">
            {d.accessStatus ? (
              <div className="flex justify-between gap-4"><dt className="text-white/45">{c.access}</dt><dd className="text-right text-white/85">{c.accessValues[d.accessStatus] ?? d.accessStatus}</dd></div>
            ) : null}
            {d.surface ? <div className="flex justify-between gap-4"><dt className="text-white/45">{c.surface}</dt><dd className="text-right text-white/85">{(dict[lang].spotSurface as Record<string, string>)[d.surface] ?? d.surface}</dd></div> : null}
            {d.openingHours ? <div className="flex justify-between gap-4"><dt className="text-white/45">{c.hours}</dt><dd className="text-right text-white/85">{d.openingHours}</dd></div> : null}
            {d.address ? <div className="flex justify-between gap-4"><dt className="text-white/45">{c.address}</dt><dd className="text-right text-white/85">{d.address}</dd></div> : null}
            {d.website ? (
              <div className="flex justify-between gap-4"><dt className="text-white/45">{c.website}</dt><dd className="truncate text-right"><a className="text-eos-telemetry hover:underline" href={d.website} target="_blank" rel="noopener noreferrer nofollow">{new URL(d.website).hostname}</a></dd></div>
            ) : null}
          </dl>
        ) : null}

        <section className="mt-6" aria-label={c.webcam} data-testid="spot-webcam" data-status={webcams?.status ?? "loading"}>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-white/45"><Video className="h-3.5 w-3.5" aria-hidden />{c.webcam}</h3>
          {webcams?.status === "OK" && webcams.webcams[0] ? (
            <a href={webcams.webcams[0].detailUrl} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl border border-[#1A293B]">
              {webcams.webcams[0].previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={webcams.webcams[0].previewUrl} alt={webcams.webcams[0].title} className="aspect-video w-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
              ) : null}
              <p className="px-3 py-2 text-xs text-white/70">{webcams.webcams[0].title} · {c.webcamNear(webcams.webcams[0].distanceKm)} · {c.webcamView}</p>
              <p className="px-3 pb-2 text-[10px] text-white/40">{webcams.webcams[0].attribution}</p>
            </a>
          ) : (
            <p className="text-xs text-white/40">{c.webcamNone}</p>
          )}
        </section>

        <section className="mt-6" aria-label={c.rate}>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-[0.08em] text-white/45">{c.rate}</h3>
          <p className="mb-2 text-[11px] text-white/35">{c.rateHint}</p>
          <Stars value={myRating} onPick={setMyRating} label={c.rate} />
          <label className="mt-3 block text-xs text-white/55">
            {c.comment}
            <textarea
              value={myComment}
              maxLength={MAX_COMMENT}
              onChange={(e) => setMyComment(e.target.value.slice(0, MAX_COMMENT))}
              rows={2}
              className="mt-1 w-full rounded-xl border border-[#26384D] bg-[#070B14] px-3 py-2 text-sm text-white"
              data-testid="spot-comment"
            />
          </label>
          <div className="mt-1 flex items-center justify-between text-[11px] text-white/40">
            <span aria-live="polite">{saveState}</span>
            <span className="tabular-nums">{[...myComment].length}/{MAX_COMMENT}</span>
          </div>
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={() => void saveReview()} disabled={myRating === null && !myComment.trim()} className="min-h-11 rounded-full bg-white/10 px-5 text-sm font-semibold text-white disabled:opacity-40" data-testid="spot-review-save">
              {c.save}
            </button>
            {community?.myReview ? (
              <button type="button" onClick={() => void removeReview()} className="min-h-11 rounded-full px-4 text-sm text-white/55 hover:text-white">
                {c.remove}
              </button>
            ) : null}
          </div>
        </section>

        <section className="mt-6" aria-label={c.comments}>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-white/45">{c.comments}</h3>
          {data && data.reviews.reviews.length === 0 ? <p className="text-xs text-white/40">{c.noComments}</p> : null}
          <ul className="space-y-3" data-testid="spot-reviews">
            {data?.reviews.reviews.map((r) => (
              <li key={r.id} className="border-b border-[#1A293B] pb-3">
                <div className="flex items-center justify-between">
                  {r.rating != null ? <Stars value={r.rating} label={`${r.rating}/5`} /> : <span />}
                  <time className="text-[11px] text-white/35" dateTime={r.createdAt}>{new Date(r.createdAt).toLocaleDateString(lang === "pt" ? "pt-PT" : "en-GB")}</time>
                </div>
                {r.comment ? <p className="mt-1 whitespace-pre-wrap break-words text-sm text-white/80">{r.comment}</p> : null}
              </li>
            ))}
          </ul>
          {data?.reviews.nextCursor ? (
            <button type="button" onClick={() => void loadMore()} className="mt-2 text-xs text-eos-telemetry">{c.more}</button>
          ) : null}
        </section>

        <section className="mt-6" aria-label={c.photos}>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-white/45">{c.photos}</h3>
          {data && data.photos.length > 0 ? (
            <div className="mb-2 grid grid-cols-3 gap-2">
              {data.photos.map((p) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={p.id} src={p.url} alt="" loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
              ))}
            </div>
          ) : null}
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#26384D] px-4 text-sm text-white/80">
            <ImagePlus className="h-4 w-4" aria-hidden /> {c.addPhoto}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              data-testid="spot-photo-input"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void upload(f);
                e.target.value = "";
              }}
            />
          </label>
          <p className="mt-1 text-[11px] text-white/35">{photoState ?? c.photoHint}</p>
        </section>

        <footer className="mt-6 space-y-2 border-t border-[#1A293B] pt-3 text-[11px] text-white/40">
          {data?.attribution ? (
            <p>
              {data.attribution.text}
              {data.attribution.licence ? ` · ${data.attribution.licence}` : ""} · {c.sourceLine(updatedText)}
              {data.attribution.url ? (
                <>
                  {" · "}
                  <a href={data.attribution.url} target="_blank" rel="noopener noreferrer" className="text-white/60 underline-offset-2 hover:underline" data-testid="spot-source">
                    {c.source}
                  </a>
                </>
              ) : null}
            </p>
          ) : null}
          <div className="flex gap-4">
            <button type="button" className="hover:text-white" onClick={() => setReportOpen("CORRECTION")}>{c.suggest}</button>
            <button type="button" className="flex items-center gap-1 hover:text-white" onClick={() => setReportOpen("INCORRECT_INFO")}><Flag className="h-3 w-3" aria-hidden />{c.report}</button>
          </div>
          {reportOpen ? (
            <div className="space-y-2">
              <textarea value={reportNote} onChange={(e) => setReportNote(e.target.value.slice(0, 500))} placeholder={c.reportPlaceholder} rows={2} className="w-full rounded-xl border border-[#26384D] bg-[#070B14] px-3 py-2 text-sm text-white" />
              <div className="flex gap-2">
                <button type="button" onClick={() => void sendReport()} className="min-h-10 rounded-full bg-white/10 px-4 text-xs font-semibold text-white">{c.send}</button>
                <button type="button" onClick={() => setReportOpen(null)} className="min-h-10 px-3 text-xs">{c.cancel}</button>
              </div>
            </div>
          ) : null}
          {reportState ? <p role="status">{reportState}</p> : null}
        </footer>
      </div>
    </section>
  );
}
