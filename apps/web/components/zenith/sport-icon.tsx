"use client";

import {
  Barbell,
  Basketball,
  Bicycle,
  Boat,
  BoxingGlove,
  Golf,
  Heartbeat,
  Lightning,
  Mountains,
  PersonSimple,
  PersonSimpleBike,
  PersonSimpleHike,
  PersonSimpleRun,
  PersonSimpleSki,
  PersonSimpleSnowboard,
  PersonSimpleSwim,
  PersonSimpleTaiChi,
  PersonSimpleWalk,
  Sailboat,
  SneakerMove,
  SoccerBall,
  TennisBall,
  Timer,
  Volleyball,
  Waves,
  Wind,
  type Icon,
  type IconWeight
} from "@phosphor-icons/react";

/**
 * Phosphor pictograms for every FitConnect sport (owner decision 20). Keys cover the canonical
 * activity sports (packages/types CANONICAL_SPORTS), the sport registry and the spot sports.
 * Phosphor is MIT licensed (https://github.com/phosphor-icons/core).
 */
export const SPORT_ICONS: Record<string, Icon> = {
  RUN: PersonSimpleRun,
  RUNNING: PersonSimpleRun,
  TRAIL_RUN: SneakerMove,
  TRAIL_RUNNING: SneakerMove,
  WALK: PersonSimpleWalk,
  HIKE: PersonSimpleHike,
  HIKING: PersonSimpleHike,
  RIDE: PersonSimpleBike,
  CYCLING: PersonSimpleBike,
  INDOOR_RIDE: Bicycle,
  E_BIKE: Bicycle,
  GRAVEL: Bicycle,
  MOUNTAIN_BIKE: Bicycle,
  MOUNTAIN_BIKING: Bicycle,
  SWIM_POOL: PersonSimpleSwim,
  SWIM_OPEN: PersonSimpleSwim,
  SWIMMING: PersonSimpleSwim,
  TRIATHLON: Timer,
  STRENGTH: Barbell,
  BODYBUILDING: Barbell,
  POWERLIFTING: Barbell,
  GENERAL_FITNESS: Barbell,
  HIIT: Lightning,
  CROSSFIT: Lightning,
  HYROX: Lightning,
  YOGA: PersonSimpleTaiChi,
  PILATES: PersonSimpleTaiChi,
  MOBILITY: PersonSimpleTaiChi,
  ROW: Boat,
  ROWING: Boat,
  PADDLE: Boat,
  SAIL: Sailboat,
  SURF: Waves,
  KITESURF: Wind,
  WINDSURF: Wind,
  SKI: PersonSimpleSki,
  SKIING: PersonSimpleSki,
  SNOWBOARD: PersonSimpleSnowboard,
  CLIMBING: Mountains,
  RACQUET: TennisBall,
  TENNIS: TennisBall,
  PADEL: TennisBall,
  TEAM: SoccerBall,
  FOOTBALL: SoccerBall,
  BASKETBALL: Basketball,
  VOLLEYBALL: Volleyball,
  GOLF: Golf,
  MARTIAL_ARTS: BoxingGlove,
  BOXING: BoxingGlove,
  MMA: BoxingGlove,
  WRESTLING: BoxingGlove,
  SKATEBOARD: PersonSimple,
  OTHER: Heartbeat
};

export function sportIconFor(sport: string | null | undefined): Icon {
  if (!sport) return SPORT_ICONS.OTHER!;
  return SPORT_ICONS[sport.toUpperCase()] ?? SPORT_ICONS.OTHER!;
}

export function SportIcon({
  sport,
  size = 22,
  weight = "regular",
  className
}: {
  sport: string | null | undefined;
  size?: number;
  weight?: IconWeight;
  className?: string;
}) {
  const IconCmp = sportIconFor(sport);
  return <IconCmp size={size} weight={weight} className={className} aria-hidden />;
}
