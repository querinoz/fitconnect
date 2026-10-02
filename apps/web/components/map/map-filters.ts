import type { SkillLevel, SpotKind } from "@/lib/spots/types";

export type KindFilter = SpotKind | "ALL";
export type SkillFilter = SkillLevel | "ALL";

export type QuickChipId = "ALL" | "MASTER" | "SECRET" | "BEGINNER" | "AMATEUR" | "PROFESSIONAL";

/** Canva second row: All · Master · Secret · Beginner · Amateur · Pro (one row, two dimensions). */
export const QUICK_CHIPS: ReadonlyArray<{ id: QuickChipId; dimension: "all" | "kind" | "skill" }> = [
  { id: "ALL", dimension: "all" },
  { id: "MASTER", dimension: "kind" },
  { id: "SECRET", dimension: "kind" },
  { id: "BEGINNER", dimension: "skill" },
  { id: "AMATEUR", dimension: "skill" },
  { id: "PROFESSIONAL", dimension: "skill" }
];

export type SpotFilterState = { kind: KindFilter; skill: SkillFilter };

export function isQuickChipActive(id: QuickChipId, state: SpotFilterState): boolean {
  if (id === "ALL") return state.kind === "ALL" && state.skill === "ALL";
  if (id === "MASTER" || id === "SECRET") return state.kind === id;
  return state.skill === id;
}

/** Toggle semantics: tapping an active chip clears its dimension; "All" clears both. */
export function applyQuickChip(id: QuickChipId, state: SpotFilterState): SpotFilterState {
  if (id === "ALL") return { kind: "ALL", skill: "ALL" };
  if (id === "MASTER" || id === "SECRET") {
    return { ...state, kind: state.kind === id ? "ALL" : id };
  }
  return { ...state, skill: state.skill === id ? "ALL" : id };
}

export function formatDistance(distanceM: number | null): string | null {
  if (distanceM == null || !Number.isFinite(distanceM) || distanceM < 0) return null;
  if (distanceM < 1000) return `${Math.round(distanceM)} m`;
  return `${(Math.round(distanceM / 100) / 10).toFixed(1)} km`;
}

export function skillLabel(skill: SkillLevel | null): string | null {
  if (!skill) return null;
  if (skill === "PROFESSIONAL") return "Pro";
  return skill.charAt(0) + skill.slice(1).toLowerCase();
}
