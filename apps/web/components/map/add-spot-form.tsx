"use client";

import { useState, type FormEvent } from "react";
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
  const [sportKey, setSportKey] = useState(SPOT_SPORT_OPTIONS[0]?.id ?? "SURF");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<SpotVisibility>("public");
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (lat == null || lng == null) {
      setStatus("Tap the map to choose a location.");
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
        setStatus(body.error === "master_requires_verification" ? "That spot needs review before it can be verified." : "Could not save this spot.");
        return;
      }
      onCreated(
        visibility === "public"
          ? "Saved. It stays off the public map until moderation."
          : "Saved. Only you can see this spot."
      );
    } catch {
      setStatus("Could not save this spot.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="space-y-3" data-testid="add-spot-form" onSubmit={(event) => void submit(event)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Add a spot</h2>
        <button type="button" className="text-xs text-white/60" onClick={onCancel}>
          Close
        </button>
      </div>
      <p className="text-xs text-white/55">Tap the map to place the pin. Public spots are reviewed before anyone else can see them.</p>
      <label className="block space-y-1 text-xs text-white/70">
        Sport
        <select
          value={sportKey}
          onChange={(event) => setSportKey(event.target.value)}
          className="mt-1 w-full rounded-xl border border-white/10 bg-eos-floor px-3 py-2 text-sm text-white"
          data-testid="add-spot-sport"
        >
          {SPOT_SPORT_OPTIONS.map((sport) => (
            <option key={sport.id} value={sport.id}>
              {sport.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block space-y-1 text-xs text-white/70">
        Name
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
        Description
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={2}
          className="mt-1 w-full rounded-xl border border-white/10 bg-eos-floor px-3 py-2 text-sm text-white"
          data-testid="add-spot-description"
        />
      </label>
      <fieldset className="space-y-1">
        <legend className="text-xs text-white/70">Visibility</legend>
        <div className="flex flex-wrap gap-2">
          {SPOT_VISIBILITIES.map((value) => (
            <label key={value} className="zenith-chip capitalize">
              <input
                type="radio"
                name="visibility"
                value={value}
                checked={visibility === value}
                onChange={() => setVisibility(value)}
                className="mr-1.5"
              />
              {value}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs text-white/55" data-testid="add-spot-location">
        {lat == null || lng == null ? "Location: tap the map" : `Location: ${lat.toFixed(5)}, ${lng.toFixed(5)}`}
      </p>
      {status ? (
        <p className="text-xs text-eos-recovery" role="status">
          {status}
        </p>
      ) : null}
      <button type="submit" className="zenith-btn-primary min-h-11 px-4 text-sm" disabled={pending} data-testid="add-spot-submit">
        {pending ? "Saving…" : "Submit for review"}
      </button>
    </form>
  );
}
