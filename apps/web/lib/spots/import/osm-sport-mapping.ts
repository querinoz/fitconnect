/**
 * Canonical FitConnect spot sport -> OpenStreetMap tag mapping.
 *
 * Identity comes from SPOT_SPORT_OPTIONS (lib/spots/spot-sports.ts), which is built from the
 * sport registry plus canonical extras. Every option must appear here, either MAPPED to OSM
 * tags or marked NO_OSM_EQUIVALENT with a reason (community submissions only). A test enforces it.
 *
 * Tag values were checked against OSM wiki pages (Key:sport, Tag:leisure=*) and taginfo counts
 * (taginfo data until 2026-10-23). See docs/map/SPORTS_SPOT_COVERAGE.md.
 */

export type SpotTypeId =
  | "PITCH"
  | "SPORTS_CENTRE"
  | "SPORTS_HALL"
  | "FITNESS_CENTRE"
  | "OUTDOOR_GYM"
  | "TRACK"
  | "SWIMMING_POOL"
  | "BATHING_PLACE"
  | "BEACH_BREAK"
  | "CLIMBING_AREA"
  | "DOJO"
  | "GOLF_COURSE"
  | "SKATEPARK"
  | "WINTER_SPORTS_AREA"
  | "ROUTE"
  | "WATER_SPORTS_BASE"
  | "OTHER";

export type DifficultySystem =
  | "sac_scale"
  | "mtb:scale"
  | "climbing:grade:french"
  | "climbing:grade:uiaa"
  | "piste:difficulty"
  | "via_ferrata_scale";

export type SportSourceMapping = {
  status: "MAPPED" | "NO_OSM_EQUIVALENT";
  /** Values of the OSM `sport=*` key (semicolon lists are split before matching). */
  osmSport: readonly string[];
  /** Extra OSM selectors `key=value` that imply this sport without a sport tag. */
  impliedBy: readonly string[];
  spotTypes: readonly SpotTypeId[];
  difficulty: readonly DifficultySystem[];
  note: string;
};

const NONE: readonly string[] = [];

export const SPORT_SOURCE_MAPPINGS: Readonly<Record<string, SportSourceMapping>> = {
  STRENGTH: { status: "MAPPED", osmSport: ["weightlifting", "calisthenics"], impliedBy: ["leisure=fitness_station"], spotTypes: ["FITNESS_CENTRE", "OUTDOOR_GYM"], difficulty: [], note: "Outdoor gyms (leisure=fitness_station) and weightlifting/calisthenics facilities." },
  BODYBUILDING: { status: "MAPPED", osmSport: ["bodybuilding"], impliedBy: NONE, spotTypes: ["FITNESS_CENTRE"], difficulty: [], note: "Rare tag; generic gyms are mapped to GENERAL_FITNESS, not guessed as bodybuilding." },
  POWERLIFTING: { status: "MAPPED", osmSport: ["powerlifting", "weightlifting"], impliedBy: NONE, spotTypes: ["FITNESS_CENTRE"], difficulty: [], note: "powerlifting is rare in OSM; weightlifting is the closest documented value." },
  RUNNING: { status: "MAPPED", osmSport: ["running", "athletics"], impliedBy: ["leisure=track", "route=running"], spotTypes: ["TRACK", "SPORTS_CENTRE"], difficulty: [], note: "Athletics tracks, running facilities and named route=running relations." },
  TRAIL_RUNNING: { status: "MAPPED", osmSport: ["trail_running"], impliedBy: NONE, spotTypes: ["ROUTE"], difficulty: ["sac_scale"], note: "No widely used OSM tag; coverage is a known gap (hiking routes are not relabelled as trail running)." },
  CYCLING: { status: "MAPPED", osmSport: ["cycling", "bmx"], impliedBy: NONE, spotTypes: ["TRACK", "SPORTS_CENTRE"], difficulty: [], note: "Velodromes, BMX tracks and cycling facilities." },
  MOUNTAIN_BIKING: { status: "MAPPED", osmSport: ["mtb"], impliedBy: ["route=mtb"], spotTypes: ["ROUTE", "OTHER"], difficulty: ["mtb:scale"], note: "sport=mtb areas and named route=mtb relations; mtb:scale kept when tagged." },
  SWIMMING: { status: "MAPPED", osmSport: ["swimming"], impliedBy: NONE, spotTypes: ["SWIMMING_POOL", "SPORTS_CENTRE"], difficulty: [], note: "Facilities tagged sport=swimming. Pools without a sport tag go to SWIM_POOL." },
  TRIATHLON: { status: "MAPPED", osmSport: ["triathlon"], impliedBy: NONE, spotTypes: ["SPORTS_CENTRE"], difficulty: [], note: "Very rare tag; known coverage gap." },
  FOOTBALL: { status: "MAPPED", osmSport: ["soccer", "futsal", "five-a-side"], impliedBy: NONE, spotTypes: ["PITCH", "SPORTS_CENTRE"], difficulty: [], note: "sport=football is ambiguous across countries and is not mapped." },
  BASKETBALL: { status: "MAPPED", osmSport: ["basketball", "streetball"], impliedBy: NONE, spotTypes: ["PITCH", "SPORTS_HALL"], difficulty: [], note: "" },
  TENNIS: { status: "MAPPED", osmSport: ["tennis", "mini_tennis"], impliedBy: NONE, spotTypes: ["PITCH", "SPORTS_CENTRE"], difficulty: [], note: "" },
  PADEL: { status: "MAPPED", osmSport: ["padel"], impliedBy: NONE, spotTypes: ["PITCH", "SPORTS_CENTRE"], difficulty: [], note: "paddle_tennis (platform tennis) is a different sport and is not mapped." },
  VOLLEYBALL: { status: "MAPPED", osmSport: ["volleyball", "beachvolleyball"], impliedBy: NONE, spotTypes: ["PITCH", "SPORTS_HALL"], difficulty: [], note: "" },
  ROWING: { status: "MAPPED", osmSport: ["rowing"], impliedBy: NONE, spotTypes: ["WATER_SPORTS_BASE"], difficulty: [], note: "" },
  HYROX: { status: "NO_OSM_EQUIVALENT", osmSport: NONE, impliedBy: NONE, spotTypes: ["FITNESS_CENTRE"], difficulty: [], note: "HYROX is a branded race format; no OSM tag. Community submissions only." },
  CROSSFIT: { status: "MAPPED", osmSport: ["crossfit"], impliedBy: NONE, spotTypes: ["FITNESS_CENTRE"], difficulty: [], note: "" },
  HIIT: { status: "NO_OSM_EQUIVALENT", osmSport: NONE, impliedBy: NONE, spotTypes: ["FITNESS_CENTRE"], difficulty: [], note: "Training method, not a place type. Community submissions only." },
  MARTIAL_ARTS: { status: "MAPPED", osmSport: ["martial_arts", "karate", "judo", "taekwondo", "jiu-jitsu", "aikido"], impliedBy: ["amenity=dojo"], spotTypes: ["DOJO", "SPORTS_CENTRE"], difficulty: [], note: "" },
  BOXING: { status: "MAPPED", osmSport: ["boxing", "kickboxing"], impliedBy: NONE, spotTypes: ["SPORTS_CENTRE", "FITNESS_CENTRE"], difficulty: [], note: "" },
  MMA: { status: "MAPPED", osmSport: ["mma", "mixed_martial_arts"], impliedBy: NONE, spotTypes: ["SPORTS_CENTRE"], difficulty: [], note: "Rare tag; known gap." },
  WRESTLING: { status: "MAPPED", osmSport: ["wrestling"], impliedBy: NONE, spotTypes: ["SPORTS_CENTRE"], difficulty: [], note: "" },
  CLIMBING: { status: "MAPPED", osmSport: ["climbing", "via_ferrata", "bouldering"], impliedBy: NONE, spotTypes: ["CLIMBING_AREA", "SPORTS_CENTRE"], difficulty: ["climbing:grade:french", "climbing:grade:uiaa", "via_ferrata_scale"], note: "climbing_adventure (rope parks) is not climbing and is excluded." },
  HIKING: { status: "MAPPED", osmSport: ["hiking"], impliedBy: ["route=hiking"], spotTypes: ["ROUTE"], difficulty: ["sac_scale"], note: "Named route=hiking relations; position is the relation centre from Overpass `out center`." },
  SKIING: { status: "MAPPED", osmSport: ["skiing", "ski", "cross_country_skiing", "ski_jumping", "biathlon"], impliedBy: ["landuse=winter_sports"], spotTypes: ["WINTER_SPORTS_AREA"], difficulty: ["piste:difficulty"], note: "" },
  GENERAL_FITNESS: { status: "MAPPED", osmSport: ["fitness", "exercise", "obstacle_course"], impliedBy: ["leisure=fitness_centre"], spotTypes: ["FITNESS_CENTRE", "OUTDOOR_GYM"], difficulty: [], note: "Gyms (leisure=fitness_centre)." },
  SURF: { status: "MAPPED", osmSport: ["surfing"], impliedBy: NONE, spotTypes: ["BEACH_BREAK"], difficulty: [], note: "Break type, swell and wind are not in OSM and stay empty." },
  SWIM_OPEN: { status: "MAPPED", osmSport: NONE, impliedBy: ["leisure=bathing_place"], spotTypes: ["BATHING_PLACE"], difficulty: [], note: "Designated bathing places. Beaches without bathing tags are not assumed swimmable." },
  SWIM_POOL: { status: "MAPPED", osmSport: NONE, impliedBy: ["leisure=swimming_pool"], spotTypes: ["SWIMMING_POOL"], difficulty: [], note: "Only named pools that are not access=private (private garden pools are excluded for privacy)." },
  YOGA: { status: "MAPPED", osmSport: ["yoga"], impliedBy: NONE, spotTypes: ["FITNESS_CENTRE", "SPORTS_CENTRE"], difficulty: [], note: "" },
  PILATES: { status: "MAPPED", osmSport: ["pilates"], impliedBy: NONE, spotTypes: ["FITNESS_CENTRE"], difficulty: [], note: "" },
  GOLF: { status: "MAPPED", osmSport: ["golf"], impliedBy: ["leisure=golf_course"], spotTypes: ["GOLF_COURSE"], difficulty: [], note: "miniature_golf and disc_golf are different sports and are excluded." },
  SAIL: { status: "MAPPED", osmSport: ["sailing"], impliedBy: NONE, spotTypes: ["WATER_SPORTS_BASE"], difficulty: [], note: "" },
  PADDLE: { status: "MAPPED", osmSport: ["canoe", "kayak", "stand_up_paddleboarding"], impliedBy: NONE, spotTypes: ["WATER_SPORTS_BASE"], difficulty: [], note: "" },
  WALK: { status: "NO_OSM_EQUIVALENT", osmSport: NONE, impliedBy: NONE, spotTypes: ["ROUTE"], difficulty: [], note: "Walking happens on any path; parks and footways are not imported as walking spots to avoid inflating counts." },
  MOBILITY: { status: "NO_OSM_EQUIVALENT", osmSport: NONE, impliedBy: NONE, spotTypes: ["OTHER"], difficulty: [], note: "Training category, not a place type. Community submissions only." },
  SNOWBOARD: { status: "MAPPED", osmSport: ["snowboard"], impliedBy: NONE, spotTypes: ["WINTER_SPORTS_AREA"], difficulty: ["piste:difficulty"], note: "Rare tag; ski areas are not assumed to be snowboard parks." },
  RACQUET: { status: "MAPPED", osmSport: ["racquet", "squash", "badminton", "table_tennis", "pickleball"], impliedBy: NONE, spotTypes: ["PITCH", "SPORTS_HALL"], difficulty: [], note: "Racquet sports other than tennis and padel." },
  TEAM: { status: "MAPPED", osmSport: ["handball", "team_handball", "rugby", "rugby_union", "rugby_league", "field_hockey", "hockey", "baseball", "softball", "cricket", "american_football", "korfball", "netball"], impliedBy: NONE, spotTypes: ["PITCH", "SPORTS_HALL"], difficulty: [], note: "Team sports without their own FitConnect id." },
  GRAVEL: { status: "NO_OSM_EQUIVALENT", osmSport: NONE, impliedBy: NONE, spotTypes: ["ROUTE"], difficulty: [], note: "Gravel riding uses ordinary tracks; no OSM place tag. Community submissions only." },
  KITESURF: { status: "MAPPED", osmSport: ["kitesurfing"], impliedBy: NONE, spotTypes: ["BEACH_BREAK", "WATER_SPORTS_BASE"], difficulty: [], note: "" },
  WINDSURF: { status: "MAPPED", osmSport: ["windsurfing"], impliedBy: NONE, spotTypes: ["BEACH_BREAK", "WATER_SPORTS_BASE"], difficulty: [], note: "" },
  SKATEBOARD: { status: "MAPPED", osmSport: ["skateboard"], impliedBy: NONE, spotTypes: ["SKATEPARK"], difficulty: [], note: "" }
};

/** sport token -> FitConnect sport ids (a token may serve more than one id, e.g. weightlifting). */
const TOKEN_INDEX: ReadonlyMap<string, readonly string[]> = (() => {
  const m = new Map<string, string[]>();
  for (const [id, map] of Object.entries(SPORT_SOURCE_MAPPINGS)) {
    for (const tok of map.osmSport) m.set(tok, [...(m.get(tok) ?? []), id]);
  }
  return m;
})();

const IMPLIED_INDEX: ReadonlyMap<string, readonly string[]> = (() => {
  const m = new Map<string, string[]>();
  for (const [id, map] of Object.entries(SPORT_SOURCE_MAPPINGS)) {
    for (const sel of map.impliedBy) m.set(sel, [...(m.get(sel) ?? []), id]);
  }
  return m;
})();

export function splitSportTag(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(";")
    .map((v) => v.trim().toLowerCase())
    .filter((v) => v.length > 0);
}

/**
 * Resolve FitConnect sports from OSM tags. Order follows the sport tag order, then implied
 * selectors. Unknown tokens are returned separately for coverage reporting.
 */
export function resolveSportsFromTags(tags: Record<string, string>): { sports: string[]; unmapped: string[] } {
  const sports: string[] = [];
  const unmapped: string[] = [];
  const add = (id: string) => {
    if (!sports.includes(id)) sports.push(id);
  };
  for (const tok of splitSportTag(tags.sport)) {
    const ids = TOKEN_INDEX.get(tok);
    if (ids) ids.forEach(add);
    else if (tok !== "multi" && tok !== "yes") unmapped.push(tok);
  }
  for (const [sel, ids] of IMPLIED_INDEX) {
    const [k, v] = sel.split("=");
    if (tags[k] === v) ids.forEach(add);
  }
  return { sports, unmapped };
}

export function difficultyFromTags(
  sports: readonly string[],
  tags: Record<string, string>
): { system: DifficultySystem; value: string } | null {
  for (const id of sports) {
    for (const sys of SPORT_SOURCE_MAPPINGS[id]?.difficulty ?? []) {
      const v = tags[sys];
      if (v && v.length <= 32) return { system: sys, value: v };
    }
  }
  return null;
}

export function spotTypeFromTags(tags: Record<string, string>): SpotTypeId {
  const leisure = tags.leisure;
  if (leisure === "pitch") return "PITCH";
  if (leisure === "sports_centre") return "SPORTS_CENTRE";
  if (leisure === "sports_hall") return "SPORTS_HALL";
  if (leisure === "fitness_centre") return "FITNESS_CENTRE";
  if (leisure === "fitness_station") return "OUTDOOR_GYM";
  if (leisure === "track") return "TRACK";
  if (leisure === "swimming_pool") return "SWIMMING_POOL";
  if (leisure === "bathing_place") return "BATHING_PLACE";
  if (leisure === "golf_course") return "GOLF_COURSE";
  if (tags.amenity === "dojo") return "DOJO";
  if (tags.landuse === "winter_sports") return "WINTER_SPORTS_AREA";
  if (tags.type === "route" || tags.route) return "ROUTE";
  const sport = splitSportTag(tags.sport);
  if (sport.includes("skateboard")) return "SKATEPARK";
  if (sport.includes("climbing")) return "CLIMBING_AREA";
  if (sport.includes("surfing")) return "BEACH_BREAK";
  return "OTHER";
}

/** Overpass selectors derived from the mapping (no hand-written second list). */
export function overpassSelectors(): string[] {
  const out = new Set<string>(['nwr["sport"]']);
  for (const map of Object.values(SPORT_SOURCE_MAPPINGS)) {
    for (const sel of map.impliedBy) {
      const [k, v] = sel.split("=");
      if (k === "route") out.add(`relation["type"="route"]["route"="${v}"]["name"]`);
      else out.add(`nwr["${k}"="${v}"]`);
    }
  }
  return [...out];
}
