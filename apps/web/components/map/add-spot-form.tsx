"use client";

import { useState, type FormEvent } from "react";
import { dict } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n-provider";
import { SPOT_SPORT_OPTIONS } from "@/lib/spots/spot-sports";
import { SPOT_VISIBILITIES, type SpotVisibility } from "@/lib/spots/create-spot";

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

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (lat == null || lng == null) {
      setStatus(t("spot", "tapMap"));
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
          approxLng: lng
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
      {status ? (
        <p className="text-xs text-eos-recovery" role="status">
          {status}
        </p>
      ) : null}
      <button type="submit" className="zenith-btn-primary min-h-11 px-4 text-sm" disabled={pending} data-testid="add-spot-submit">
        {pending ? t("spot", "saving") : t("spot", "submitForReview")}
      </button>
    </form>
  );
}
