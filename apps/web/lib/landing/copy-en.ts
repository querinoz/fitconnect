import type { LandingZenithCopy } from "./copy-types";

/** English landing copy — the source every other locale overlays. */
export const landingZenithEn: LandingZenithCopy = {
  meta: {
    preview: "Product preview",
    example: "Example data",
    concept: "Conceptual visualization",
    skipToContent: "Skip to content",
    languageMenu: "Change language",
    selectLanguage: "Select language"
  },
  nav: {
    label: "Main",
    home: "FitConnect home",
    product: "Product",
    sports: "Sports",
    intelligence: "Intelligence",
    ecosystem: "Ecosystem",
    signIn: "Sign in",
    getStarted: "Get started",
    openMenu: "Open menu",
    closeMenu: "Close menu"
  },
  hero: {
    eyebrow: "FitConnect™ Zenith",
    tagline: "One app for the whole athlete",
    line1: "Every signal.",
    line2: "One next move.",
    sub: "Training, recovery, nutrition and the places you train — connected in one app that tells you what to do next.",
    ctaPrimary: "Get started",
    ctaSecondary: "See how it works",
    chips: ["Sport profile", "Today's session", "Recovery source"],
    scroll: "Scroll"
  },
  sports: {
    eyebrow: "One app. Every sport.",
    title: ["One platform.", "Every sport.", "Your progression."],
    body: "Each sport has its own session types, metrics, progression strategy and nutrition profile — so strength days and long runs are never treated the same.",
    registry: "{count} sport profiles",
    chapterLabel: "Chapter",
    chapters: {
      run: { word: "Run", sport: "Running", line: "Easy, tempo, intervals, long runs — paced by the plan." },
      ride: { word: "Ride", sport: "Cycling", line: "Climbs, rides and routes, read as training." },
      football: { word: "Strike", sport: "Football", line: "Match load and training days in one week." },
      court: { word: "Rise", sport: "Basketball", line: "Power, conditioning and recovery between games." },
      tennis: { word: "Serve", sport: "Tennis", line: "Court sessions balanced with strength." },
      swim: { word: "Swim", sport: "Swimming", line: "Sets, distance and rhythm in the water." },
      row: { word: "Row", sport: "Rowing", line: "Steady state, pieces and the erg." },
      fight: { word: "Fight", sport: "Boxing", line: "Rounds, technique and fight-camp phases." },
      lift: { word: "Lift", sport: "Strength", line: "Blocks, progressions and deloads." },
      mtb: { word: "Descend", sport: "Mountain biking", line: "Trails, skills and descents, logged as training." },
      bjj: { word: "Roll", sport: "Brazilian Jiu-Jitsu", line: "Rounds, positions and technique, one camp at a time." }
    }
  },
  journey: {
    arc: ["One athlete", "Many sports", "One intelligence", "One ecosystem", "FitConnect™"],
    index: "One athlete, chapter by chapter"
  },
  feed: {
    eyebrow: "Feed",
    title: "See what matters next.",
    body: "Your feed opens with one clear next action from today's plan — then the people and sessions you follow.",
    points: [
      "Your next action comes straight from today's plan.",
      "Stories and posts from the athletes you follow.",
      "When something isn't available yet, it says so."
    ],
    screen: {
      title: "Feed",
      stories: "Stories",
      addStory: "Add story",
      you: "You",
      nextAction: "Your next action",
      workout: "Tempo run",
      workoutMeta: "Running · 42 min · Build",
      start: "Start workout",
      postTitle: "You",
      postMeta: "Morning session",
      postBody: "Tempo run done. Negative split on the last block."
    }
  },
  recovery: {
    eyebrow: "Readiness & recovery",
    title: "Your data becomes a decision.",
    body: "FitConnect turns the signals you connect into one readiness read — and changes today's plan when it should.",
    steps: [
      { label: "Data", text: "Sleep, heart rate and training load from the sources you connect." },
      { label: "Interpretation", text: "Readiness is calculated only when there is a real signal." },
      { label: "Action", text: "Today's session adapts — or tells you plainly why it didn't." }
    ],
    ringLabel: "Readiness",
    connected: "Source connected",
    notConnected: "Not connected",
    notConnectedBody: "No source, no score. FitConnect never guesses your recovery.",
    footnote: "FitConnect supports training decisions. It is not a medical device and does not diagnose."
  },
  train: {
    eyebrow: "Train",
    title: "Your command center.",
    body: "Pick your sport, open today's session and start. Readiness, recovery and your week are one glance away.",
    points: [
      "Guided sessions built from your sport's own blocks.",
      "Readiness and recovery beside the start button.",
      "Your week, completed session by session."
    ],
    blocks: [{ label: "Warm-up", meta: "8 min" }, { label: "Main", meta: "26 min" }, { label: "Cool-down", meta: "8 min" }],
    screen: {
      title: "Train",
      selectedSport: "Selected sport",
      sport: "Running",
      changeSport: "Change sport",
      today: "Today's workout",
      workout: "Tempo intervals",
      workoutMeta: "42 min · 3 blocks",
      block: "Main · 26 min",
      start: "Start workout",
      readiness: "Readiness",
      recovery: "Recovery",
      notConnected: "Not connected",
      connectSource: "Connect a source",
      week: "This week",
      weekMeta: "3 of 5 sessions"
    }
  },
  map: {
    eyebrow: "Sports Intelligence Map",
    title: "Where you train matters.",
    body: "Find tracks, courts, pools and routes near you, filtered by sport and level.",
    search: "Search spots, cities, routes",
    filters: ["All sports", "Master", "Secret", "Beginner"],
    kinds: {
      standard: { name: "Standard spot", text: "Places listed by the community, open to everyone." },
      master: { name: "Master spot", text: "Certified through verification — it can't be self-declared." },
      secret: { name: "Secret spot", text: "Shared privately. The exact location stays protected." }
    },
    sheet: { title: "Riverside track", meta: "Running · Standard · Beginner", route: "Route", distance: "1.2 km away" },
    nearMe: "Near me"
  },
  nutrition: {
    eyebrow: "Nutrition",
    title: "Fuel is training too.",
    body: "Choose a goal and nutrition follows your sport, your profile and your day — built from real food data.",
    goals: [
      { label: "Gain", text: "Build mass with enough protein and energy." },
      { label: "Lose", text: "Lose weight while keeping performance." },
      { label: "Endurance", text: "Fuel long sessions and recovery." },
      { label: "Energy", text: "Steady energy for training and the day." }
    ],
    sources: "Food data from USDA, Open Food Facts and PortFIR.",
    screen: {
      title: "Nutrition",
      goal: "Goal · Endurance",
      kcal: "kcal target",
      protein: "Protein",
      carbs: "Carbs",
      fat: "Fat",
      meals: ["Breakfast · oats, yogurt, berries", "Lunch · rice, chicken, greens", "Post-session · recovery shake"],
      hydration: "Hydration"
    }
  },
  intelligence: {
    eyebrow: "Intelligence",
    title: "Six signals. One answer.",
    body: "The intelligence layer reads what you've connected, shows its reasoning and suggests one action — with an honest confidence level.",
    inputs: ["Sport", "Training", "Recovery", "Nutrition", "Place", "Context"],
    outputLabel: "Your next move",
    outputTitle: "Keep the tempo, cut one interval.",
    outputBody: "Load is up this week and there's no recovery signal, so the plan trims volume instead of guessing.",
    confidence: "Confidence · Medium",
    footnote: "Recommendations only use the data you choose to share. No diagnosis, ever."
  },
  ecosystem: {
    eyebrow: "Ecosystem",
    title: "Connect what you already use.",
    body: "Your watch, your phone and your training apps feed one picture. Each connection shows exactly where it stands.",
    status: {
      live: "Live",
      android: "Android app",
      development: "In development",
      planned: "Planned"
    },
    coreLabel: "FitConnect intelligence"
  },
  ascend: {
    eyebrow: "Ascend",
    title: "Progress you can see.",
    body: "Every completed session moves you up. Ascend turns your history into milestones and your next objective.",
    milestones: [
      { title: "First session", meta: "Your baseline" },
      { title: "Week complete", meta: "Consistency" },
      { title: "Personal record", meta: "Progression" },
      { title: "Next objective", meta: "Set from your plan" }
    ],
    next: "Next objective",
    achievements: "Achievements"
  },
  coach: {
    eyebrow: "Coach",
    title: "Expertise, connected.",
    body: "Technology doesn't replace a coach — it gives them context. Coach is an optional premium upgrade, and you decide what a coach can see.",
    points: [
      "Every coach connection needs your approval.",
      "Share by scope: training, recovery, performance, nutrition, notes.",
      "Coach access ends when the coach's plan ends."
    ],
    badge: "Premium upgrade",
    athlete: "Athlete",
    coach: "Coach",
    scopes: {
      training: "Training",
      recovery: "Recovery",
      performance: "Performance",
      nutrition: "Nutrition",
      notes: "Notes"
    },
    shared: "Shared",
    private: "Private"
  },
  devices: {
    eyebrow: "Everywhere you train",
    title: "One experience. Every screen.",
    body: "Switch screens and see how the pieces fit together.",
    tablist: "Choose a screen",
    tabs: { feed: "Feed", map: "Map", train: "Train", ascend: "Ascend", nutrition: "Nutrition" },
    platforms: "Web and Android today · Wear OS and iOS in development"
  },
  world: {
    eyebrow: "Your world of sport",
    title: "Many sports. One connected world.",
    body: "Runners and fighters, lifters and swimmers — one system that adapts to the sport you actually do.",
    pause: "Pause motion",
    play: "Play motion"
  },
  final: {
    line1: "Your training,",
    line2: "finally connected.",
    sub: "Start with your sport. Everything else connects from there.",
    ctaPrimary: "Start your journey",
    ctaSecondary: "Explore FitConnect"
  },
  footer: {
    tagline: "Connect. Train. Perform.",
    product: "Product",
    sports: "Sports",
    company: "Company",
    legal: "Legal",
    links: {
      feed: "Feed",
      train: "Train",
      map: "Map",
      nutrition: "Nutrition",
      pricing: "Pricing",
      programs: "Programs",
      coaches: "Find a coach",
      methodology: "Methodology",
      investors: "Investors",
      privacy: "Privacy",
      terms: "Terms",
      signIn: "Sign in"
    },
    rights: "All rights reserved."
  }
};
