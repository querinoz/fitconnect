"use client";

import { useEffect, useState, type FormEvent } from "react";
import { dict } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n-provider";
import { SPOT_SPORT_OPTIONS } from "@/lib/spots/spot-sports";
import {
  SPOT_ACCESS_STATUSES,
  SPOT_VISIBILITIES,
  USER_SPOT_TYPES,
  type SpotAccessStatus,
  type SpotVisibility
} from "@/lib/spots/create-spot";

const EXTRA_COPY = {
  pt: {
    moreSports: "Outras modalidades (até 5)", indoor: "Interior ou exterior", unknown: "Não sei",
    indoorYes: "Interior", indoorNo: "Exterior", access: "Acesso", type: "Tipo de local",
    difficulty: "Dificuldade (opcional, na escala da modalidade)", difficultyHint: "Ex.: 6a (escalada), T2 (caminhada). Fica marcada como informação da comunidade.",
    address: "Morada aproximada", preview: "Pré-visualizar", back: "Editar", privacy: "Não publiques dados pessoais nem instruções perigosas.",
    accessValues: { PUBLIC: "Público", PRIVATE: "Privado", PERMISSION_REQUIRED: "Requer autorização", RESTRICTED: "Restrito", UNKNOWN: "Desconhecido" } as Record<string, string>,
    types: { PITCH: "Campo", SPORTS_CENTRE: "Centro desportivo", SPORTS_HALL: "Pavilhão", FITNESS_CENTRE: "Ginásio", OUTDOOR_GYM: "Ginásio ao ar livre", TRACK: "Pista", SWIMMING_POOL: "Piscina", BATHING_PLACE: "Zona balnear", BEACH_BREAK: "Praia / onda", CLIMBING_AREA: "Zona de escalada", DOJO: "Dojo", GOLF_COURSE: "Campo de golfe", SKATEPARK: "Skatepark", WINTER_SPORTS_AREA: "Estância de neve", ROUTE: "Percurso", WATER_SPORTS_BASE: "Base náutica", OTHER: "Outro" } as Record<string, string>
  },
  en: {
    moreSports: "Other sports (up to 5)", indoor: "Indoor or outdoor", unknown: "Not sure",
    indoorYes: "Indoor", indoorNo: "Outdoor", access: "Access", type: "Place type",
    difficulty: "Difficulty (optional, in the sport's own scale)", difficultyHint: "E.g. 6a (climbing), T2 (hiking). Marked as community information.",
    address: "Approximate address", preview: "Preview", back: "Edit", privacy: "Do not publish personal data or dangerous instructions.",
    accessValues: { PUBLIC: "Public", PRIVATE: "Private", PERMISSION_REQUIRED: "Permission required", RESTRICTED: "Restricted", UNKNOWN: "Unknown" } as Record<string, string>,
    types: { PITCH: "Pitch", SPORTS_CENTRE: "Sports centre", SPORTS_HALL: "Sports hall", FITNESS_CENTRE: "Gym", OUTDOOR_GYM: "Outdoor gym", TRACK: "Track", SWIMMING_POOL: "Pool", BATHING_PLACE: "Bathing place", BEACH_BREAK: "Beach / break", CLIMBING_AREA: "Climbing area", DOJO: "Dojo", GOLF_COURSE: "Golf course", SKATEPARK: "Skatepark", WINTER_SPORTS_AREA: "Winter sports area", ROUTE: "Route", WATER_SPORTS_BASE: "Water sports base", OTHER: "Other" } as Record<string, string>
  }
};

export function AddSpotForm({
  lat,
  lng,
  onCancel,
  onCreated
}: {
  lat: number | null;
  lng: number | null;
  onCancel: () => void;
  onCreated: (message: string) => void;
}) {
  const { lang, t } = useLanguage();
  const [sportKey, setSportKey] = useState(SPOT_SPORT_OPTIONS[0]?.id ?? "SURF");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<SpotVisibility>("public");
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const x = lang === "pt" ? EXTRA_COPY.pt : EXTRA_COPY.en;
  const [extraSports, setExtraSports] = useState<string[]>([]);
  const [indoor, setIndoor] = useState<boolean | null>(null);
  const [accessStatus, setAccessStatus] = useState<SpotAccessStatus>("UNKNOWN");
  const [spotType, setSpotType] = useState<string>("");
  const [difficultyValue, setDifficultyValue] = useState("");
  const [address, setAddress] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);

  // Address preview for the chosen pin (server-side Geoapify; absent key => no preview).
  useEffect(() => {
    setAddress(null);
    if (lat == null || lng == null) return;
    const ac = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/v1/geo?action=reverse&lat=${lat}&lng=${lng}`, { credentials: "include", signal: ac.signal })
        .then(async (r) => (r.ok ? ((await r.json()) as { result?: { label: string } | null }) : null))
        .then((b) => setAddress(b?.result?.label ?? null))
        .catch(() => undefined);
    }, 400);
    return () => {
      clearTimeout(timer);
      ac.abort();
    };
  }, [lat, lng]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (lat == null || lng == null) {
      setStatus(t("spot", "tapMap"));
      return;
    }
    if (!previewing) {
      setPreviewing(true);
      return;
    }
    setPending(true);
    setStatus(null);
    try {
      const response = await fetch("/api/v1/spots", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          confirm: true,
          name,
          sportKey,
          description,
          visibility,
          approxLat: lat,
          approxLng: lng,
          extraSports,
          indoor,
          accessStatus,
          spotType: spotType || undefined,
          difficultyValue: difficultyValue.trim() || undefined
        })
      });
      const body = (await response.json()) as { error?: string; spot?: { moderationState?: string | null } };
      if (!response.ok) {
        setStatus(body.error === "master_requires_verification" ? t("spot", "masterNeedsReview") : t("spot", "saveFailed"));
        return;
      }
      onCreated(visibility === "public" ? t("spot", "savedPublic") : t("spot", "savedPrivate"));
    } catch {
      setStatus(t("spot", "saveFailed"));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="space-y-3" data-testid="add-spot-form" onSubmit={(event) => void submit(event)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-white">{t("spot", "addSpotTitle")}</h2>
        <button type="button" className="text-xs text-white/60" onClick={onCancel}>
          {t("spot", "close")}
        </button>
      </div>
      <p className="text-xs text-white/55">{t("spot", "addHint")}</p>
      <label className="block space-y-1 text-xs text-white/70">
        {t("spot", "sport")}
        <select
          value={sportKey}
          onChange={(event) => setSportKey(event.target.value)}
          className="mt-1 w-full rounded-xl border border-white/10 bg-eos-floor px-3 py-2 text-sm text-white"
          data-testid="add-spot-sport"
        >
          {SPOT_SPORT_OPTIONS.map((sport) => (
            <option key={sport.id} value={sport.id}>
              {(dict[lang].spotSport as Record<string, string>)[sport.id] ?? sport.id}
            </option>
          ))}
        </select>
      </label>
      <label className="block space-y-1 text-xs text-white/70">
        {t("spot", "name")}
        <input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={120}
          className="mt-1 w-full rounded-xl border border-white/10 bg-eos-floor px-3 py-2 text-sm text-white"
          data-testid="add-spot-name"
        />
      </label>
      <label className="block space-y-1 text-xs text-white/70">
        {t("spot", "description")}
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={2}
          className="mt-1 w-full rounded-xl border border-white/10 bg-eos-floor px-3 py-2 text-sm text-white"
          data-testid="add-spot-description"
        />
      </label>
      <fieldset className="space-y-1" data-testid="add-spot-extra-sports">
        <legend className="text-xs text-white/70">{x.moreSports}</legend>
        <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
          {SPOT_SPORT_OPTIONS.filter((sp) => sp.id !== sportKey).map((sp) => {
            const on = extraSports.includes(sp.id);
            return (
              <button
                key={sp.id}
                type="button"
                className="zenith-chip"
                aria-pressed={on}
                disabled={!on && extraSports.length >= 5}
                onClick={() => setExtraSports((cur) => (on ? cur.filter((v) => v !== sp.id) : [...cur, sp.id]))}
              >
                {(dict[lang].spotSport as Record<string, string>)[sp.id] ?? sp.id}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-2">
        <label className="block text-xs text-white/70">
          {x.type}
          <select value={spotType} onChange={(e) => setSpotType(e.target.value)} className="mt-1 w-full rounded-xl border border-white/10 bg-eos-floor px-3 py-2 text-sm text-white" data-testid="add-spot-type">
            <option value="">{x.unknown}</option>
            {USER_SPOT_TYPES.map((v) => (
              <option key={v} value={v}>{x.types[v] ?? v}</option>
            ))}
          </select>
        </label>
        <label className="block text-xs text-white/70">
          {x.access}
          <select value={accessStatus} onChange={(e) => setAccessStatus(e.target.value as SpotAccessStatus)} className="mt-1 w-full rounded-xl border border-white/10 bg-eos-floor px-3 py-2 text-sm text-white" data-testid="add-spot-access">
            {SPOT_ACCESS_STATUSES.map((v) => (
              <option key={v} value={v}>{x.accessValues[v]}</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="space-y-1">
        <legend className="text-xs text-white/70">{x.indoor}</legend>
        <div className="flex gap-2">
          {([null, true, false] as const).map((v) => (
            <button key={String(v)} type="button" className="zenith-chip" aria-pressed={indoor === v} onClick={() => setIndoor(v)}>
              {v === null ? x.unknown : v ? x.indoorYes : x.indoorNo}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="block space-y-1 text-xs text-white/70">
        {x.difficulty}
        <input value={difficultyValue} onChange={(e) => setDifficultyValue(e.target.value.slice(0, 32))} maxLength={32} className="mt-1 w-full rounded-xl border border-white/10 bg-eos-floor px-3 py-2 text-sm text-white" data-testid="add-spot-difficulty" />
        <span className="text-[11px] text-white/40">{x.difficultyHint}</span>
      </label>
      <fieldset className="space-y-1">
        <legend className="text-xs text-white/70">{t("spot", "visibility")}</legend>
        <div className="flex flex-wrap gap-2">
          {SPOT_VISIBILITIES.map((value) => (
            <label key={value} className="zenith-chip">
              <input
                type="radio"
                name="visibility"
                value={value}
                checked={visibility === value}
                onChange={() => setVisibility(value)}
                className="mr-1.5"
              />
              {t("spot", value)}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs text-white/55" data-testid="add-spot-location">
        {lat == null || lng == null
          ? t("spot", "locationTap")
          : `${t("spot", "location")}: ${lat.toFixed(5)}, ${lng.toFixed(5)}`}
      </p>
      {address ? (
        <p className="text-xs text-white/55" data-testid="add-spot-address">
          {x.address}: {address}
        </p>
      ) : null}
      <p className="text-[11px] text-white/40">{x.privacy}</p>
      {previewing ? (
        <div className="rounded-2xl border border-[#26384D] p-3 text-xs text-white/75" data-testid="add-spot-preview">
          <p className="text-sm font-semibold text-white">{name || "—"}</p>
          <p className="mt-1">
            {[sportKey, ...extraSports].map((id) => (dict[lang].spotSport as Record<string, string>)[id] ?? id).join(" · ")}
            {spotType ? ` · ${x.types[spotType]}` : ""}
            {indoor != null ? ` · ${indoor ? x.indoorYes : x.indoorNo}` : ""}
          </p>
          {description ? <p className="mt-1 text-white/60">{description}</p> : null}
          <p className="mt-1 text-white/50">{x.access}: {x.accessValues[accessStatus]}{difficultyValue ? ` · ${difficultyValue}` : ""}</p>
          <button type="button" className="mt-2 text-eos-telemetry" onClick={() => setPreviewing(false)}>{x.back}</button>
        </div>
      ) : null}
      {status ? (
        <p className="text-xs text-eos-recovery" role="status">
          {status}
        </p>
      ) : null}
      <button type="submit" className="zenith-btn-primary min-h-11 px-4 text-sm" disabled={pending} data-testid="add-spot-submit">
        {pending ? t("spot", "saving") : previewing ? t("spot", "submitForReview") : x.preview}
      </button>
    </form>
  );
}
