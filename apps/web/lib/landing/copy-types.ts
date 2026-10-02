/**
 * Copy contract for the Zenith cinematic landing (`/`).
 * Spec: design/landing/DIRECTION.md. Resolved on the server (`lib/landing/copy.ts`), never shipped
 * in the client i18n bundle. Every locale carries the complete English shape (enforced by tests).
 *
 * Every claim here must be backed by the product-truth ledger in DIRECTION.md §7.
 */

export type LandingSceneId =
  | "run"
  | "ride"
  | "football"
  | "court"
  | "tennis"
  | "swim"
  | "row"
  | "fight"
  | "lift"
  | "mtb"
  | "bjj";

export type LandingScreenId = "feed" | "map" | "train" | "ascend" | "nutrition";

export type LandingIntegrationStatus = "live" | "android" | "development" | "planned";

export type LandingZenithCopy = {
  meta: {
    /** Label on every device mockup. */
    preview: string;
    /** Label on example data inside a mockup. */
    example: string;
    /** Label on illustrative (non-product) visuals, e.g. the map. */
    concept: string;
    skipToContent: string;
    languageMenu: string;
    selectLanguage: string;
  };
  nav: {
    label: string;
    home: string;
    product: string;
    sports: string;
    intelligence: string;
    ecosystem: string;
    signIn: string;
    getStarted: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    eyebrow: string;
    tagline: string;
    line1: string;
    line2: string;
    sub: string;
    ctaPrimary: string;
    ctaSecondary: string;
    chips: [string, string, string];
    scroll: string;
  };
  sports: {
    eyebrow: string;
    title: [string, string, string];
    body: string;
    /** `{count}` is replaced with the registry size. */
    registry: string;
    chapterLabel: string;
    chapters: Record<LandingSceneId, { word: string; sport: string; line: string }>;
  };
  /** The continuous sport journey: one athlete → many sports → one intelligence → one ecosystem → FitConnect™. */
  journey: {
    /** The five phases of the story, in order. */
    arc: [string, string, string, string, string];
    /** Accessible name of the chapter index (sport → product chapter). */
    index: string;
  };
  feed: {
    eyebrow: string;
    title: string;
    body: string;
    points: [string, string, string];
    screen: {
      title: string;
      stories: string;
      addStory: string;
      you: string;
      nextAction: string;
      workout: string;
      workoutMeta: string;
      start: string;
      postTitle: string;
      postMeta: string;
      postBody: string;
    };
  };
  recovery: {
    eyebrow: string;
    title: string;
    body: string;
    steps: [
      { label: string; text: string },
      { label: string; text: string },
      { label: string; text: string }
    ];
    ringLabel: string;
    connected: string;
    notConnected: string;
    notConnectedBody: string;
    footnote: string;
  };
  train: {
    eyebrow: string;
    title: string;
    body: string;
    points: [string, string, string];
    blocks: [{ label: string; meta: string }, { label: string; meta: string }, { label: string; meta: string }];
    screen: {
      title: string;
      selectedSport: string;
      sport: string;
      changeSport: string;
      today: string;
      workout: string;
      workoutMeta: string;
      block: string;
      start: string;
      readiness: string;
      recovery: string;
      notConnected: string;
      connectSource: string;
      week: string;
      weekMeta: string;
    };
  };
  map: {
    eyebrow: string;
    title: string;
    body: string;
    search: string;
    filters: [string, string, string, string];
    kinds: {
      standard: { name: string; text: string };
      master: { name: string; text: string };
      secret: { name: string; text: string };
    };
    sheet: { title: string; meta: string; route: string; distance: string };
    nearMe: string;
  };
  nutrition: {
    eyebrow: string;
    title: string;
    body: string;
    goals: [
      { label: string; text: string },
      { label: string; text: string },
      { label: string; text: string },
      { label: string; text: string }
    ];
    sources: string;
    screen: {
      title: string;
      goal: string;
      kcal: string;
      protein: string;
      carbs: string;
      fat: string;
      meals: [string, string, string];
      hydration: string;
    };
  };
  intelligence: {
    eyebrow: string;
    title: string;
    body: string;
    inputs: [string, string, string, string, string, string];
    outputLabel: string;
    outputTitle: string;
    outputBody: string;
    confidence: string;
    footnote: string;
  };
  ecosystem: {
    eyebrow: string;
    title: string;
    body: string;
    status: Record<LandingIntegrationStatus, string>;
    coreLabel: string;
  };
  ascend: {
    eyebrow: string;
    title: string;
    body: string;
    milestones: [
      { title: string; meta: string },
      { title: string; meta: string },
      { title: string; meta: string },
      { title: string; meta: string }
    ];
    next: string;
    achievements: string;
  };
  coach: {
    eyebrow: string;
    title: string;
    body: string;
    points: [string, string, string];
    badge: string;
    athlete: string;
    coach: string;
    scopes: { training: string; recovery: string; performance: string; nutrition: string; notes: string };
    shared: string;
    private: string;
  };
  devices: {
    eyebrow: string;
    title: string;
    body: string;
    tablist: string;
    tabs: Record<LandingScreenId, string>;
    platforms: string;
  };
  world: {
    eyebrow: string;
    title: string;
    body: string;
    pause: string;
    play: string;
  };
  final: {
    line1: string;
    line2: string;
    sub: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  footer: {
    tagline: string;
    product: string;
    sports: string;
    company: string;
    legal: string;
    links: {
      feed: string;
      train: string;
      map: string;
      nutrition: string;
      pricing: string;
      programs: string;
      coaches: string;
      methodology: string;
      investors: string;
      privacy: string;
      terms: string;
      signIn: string;
    };
    rights: string;
  };
};
