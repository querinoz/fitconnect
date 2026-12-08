import type { Dict } from "../types";
import { enSpot, enSpotSport, enSpotSurface } from "./spot";

export const en: Dict = {
  nav: {
    findCoach: "Find a coach",
    programs: "Programs",
    community: "Community",
    methodology: "Methodology",
    pricing: "Pricing",
    more: "More",
    dashboard: "Athlete dashboard",
    coachDashboard: "Coach dashboard",
    forCoaches: "For coaches",
    signIn: "Sign in",
    openApp: "Open app",
    matchMe: "Match me in 60s",
    menu: "Menu",
    homeAria: "FitConnect — home"
  },
  demo: {
    label: "Demo mode",
    body: "Seeded data, no real bookings · sign in / sign up are placeholders.",
    cta: "Product overview"
  },
  hero: {
    livePill: "Live · verified specialists across 10 sports",
    tagline: "Systems · shipped · verified specialists",
    title1: "The world's best",
    titleAccent: "specialists",
    title2: "Verified. Vetted. Yours.",
    subtitle:
      "Vinyasa, BJJ, climbing, surf — every sport, by the people who live it. With science-grade tools usually reserved for D1 athletes.",
    primary: "Find my specialist",
    secondary: "How we vet coaches",
    signupCta: "Start free",
    coachCta: "Become a coach",
    reviewsLine: "NOT_VERIFIED verified reviews",
    rejectedTitle: "NOT_VERIFIED rejected",
    rejectedBody: "Only the top specialists make it on",
    reassurance:
      "Intro call · NOT_VERIFIED · €12/mo platform when you're ready",
    demoCta: "See live demo",
    fullScreenDemo: "Full-screen demo",
    avatarAthleteAlt: "Verified athlete",
    avatarCoachAlt: "Verified coach",
    deviceMock: {
      readinessLabel: "Readiness",
      metricsLine: "SAMPLE · HRV NOT_CONNECTED · sleep NOT_CONNECTED · not a live measurement",
      athleteName: "Inês Silva",
      activityName: "Morning Run",
      coachName: "Tomás Reyes"
    },
    immersive: {
      statusLabel: "SYS.STATUS:",
      statusValue: "ONLINE",
      headlineLine1: "THE ULTIMATE",
      headlineAccent: "ELITE OS",
      headlineLine2: "FOR HUMAN",
      headlineLine3: "PERFORMANCE.",
      subtitle:
        "Unleash your genetic potential with high-end telemetry, predictive AI, and real-time biological feedback engineered for professional athletes.",
      connect: "connect.",
      train: "train.",
      perform: "perform.",
      scrollHint: "scroll to explore",
      tagline: "elevate every session",
      badge: "built for athletes worldwide",
      headline: "recovery science meets",
      immersiveAccent: "human performance",
      exploreMenu: "explore fitconnect",
      menuLabel: "menu",
      menuAthletes: "athlete os",
      menuCoaches: "coach os",
      menuCommunity: "community map",
      menuPricing: "pricing",
      menuMethodology: "methodology",
      statAthletes: "NOT_VERIFIED athletes",
      statCoaches: "NOT_VERIFIED coaches",
      statActivities: "NOT_VERIFIED activities",
      ctaPrimary: "INITIALIZE SESSION",
      ctaSecondary: "EXPLORE TELEMETRY"
    }
  },
  heroExtras: {
    metricsReadiness: "Readiness",
    metricsReadinessDelta: "not a live measurement",
    metricsCoachFit: "Coach fit",
    metricsCoachFitDelta: "verified",
    metricsLoad: "Load",
    metricsLoadDelta: "not a live measurement",
    cardTitle: "FitConnect becomes your training operating system.",
    cardBody: "Coach marketplace, wearable intelligence and live feedback in one flow.",
    liveDemo: "Live demo",
    sportStrength: "Strength",
    sportYoga: "Yoga",
    sportRunning: "Running"
  },
  landingV2: {
    scrollStory: {
      eyebrow: "how it works",
      title: "one platform.",
      titleAccent: "three stories.",
      subtitle: "scroll through athlete, coach and live session flows — cinematic, not slideshow.",
      chapter: "chapter",
      athletesTitle: "for athletes.",
      athletesBody: "track every move. understand your body. push your limits.",
      athletesCta: "open athlete os",
      coachesTitle: "for coaches.",
      coachesBody: "build rosters. design programs. watch athletes grow.",
      coachesCta: "open coach os",
      togetherTitle: "together.",
      togetherBody: "real-time sessions. live feedback. the gap closed.",
      togetherCta: "explore community",
      footerHint: "ready when you are",
      footerCta: "start for free"
    },
    map: {
      eyebrow: "Live map",
      title: "Your world.",
      titleAccent: "In motion.",
      body: "OpenFreeMap tiles load live. Traces and the moving athlete are LOCAL_DEMO — not hardware GPS until you connect Strava.",
      locate: "Locate me",
      you: "You"
    },
    sportsHub: {
      eyebrow: "Sports hub",
      title: "Every sport.",
      titleAccent: "One platform.",
      body: "{count}+ Strava activity types — filter stats, coaches and routes by what you actually train.",
      logged: "activities logged",
      today: "today",
      demo: "LOCAL_DEMO",
      types: "types",
      families: "families",
      live: "demo signal",
      all: "All",
      cycling: "Cycling",
      running: "Running",
      swimming: "Swimming",
      winter: "Winter",
      water: "Water",
      strength: "Strength",
      mind: "Mind",
      racket: "Racket",
      other: "Other"
    }
  },
  landingEditorial: {
    gate: {
      initializing: "INITIALIZING PERFORMANCE SYSTEM",
      brand: "FITCONNECT",
      osLabel: "ELITE OS",
      systemReady: "SYSTEM READY"
    },
    problem: {
      eyebrow: "SYS.NOISE",
      title: "Fragmented fitness is not an operating system.",
      body: "HRV in one app. Routes in another. Coach notes in a chat. Readiness guessed. FitConnect collapses athlete, coach, and telemetry into one Elite OS.",
      resolve: "One system. One signal."
    },
    ecosystem: {
      eyebrow: "DEVICE MATRIX",
      title: "One OS across surfaces.",
      subtitle: "Claims match what this repository actually ships. Nothing here is a fake pairing.",
      android: "Android",
      androidStatus: "READY · LOCAL_DEMO",
      web: "Web app",
      webStatus: "READY",
      wear: "Wear OS",
      wearStatus: "PREVIEW · LOCAL_DEMO",
      watchos: "watchOS",
      watchosStatus: "COMING SOON",
      xiaomi: "Xiaomi HyperOS",
      xiaomiStatus: "UNSUPPORTED"
    },
    productStage: {
      titleLine1: "Same OS.",
      titleLine2: "Real preview.",
      subtitle:
        "Athlete tabs match Android: Home, Discover, Activity, Community, Profile. Telemetry is LOCAL_DEMO, not live GPS.",
      athlete: "Athlete OS",
      coach: "Coach OS",
      roster: "Squad readiness · LOCAL_DEMO"
    },
    hero: {
      badge: "€12/MO PLATFORM",
      scroll: "↓ SCROLL",
      statAthletes: "NOT_VERIFIED",
      statAthletesLabel: "ATHLETES",
      statCoaches: "NOT_VERIFIED",
      statCoachesLabel: "COACHES",
      statRating: "NOT_VERIFIED",
      statRatingLabel: "RATING"
    },
    heroElite: {
      navOverview: "OS OVERVIEW",
      navTelemetry: "TELEMETRY",
      navManifesto: "MANIFESTO",
      navInitialize: "ENTER ELITE OS",
      navEcosystem: "ECOSYSTEM",
      navMenu: "Menu",
      navClose: "Close",
      osLabel: "ELITE OS",
      demoBadge: "LOCAL DEMO",
      headlineLine1: "Elite human",
      headlineLine2: "performance OS.",
      subtitle:
        "FitConnect is the operating system for athletes and coaches: readiness, training load, booking, and session intelligence on one Elite Surface.",
      ctaPrimary: "Enter Elite OS",
      ctaSecondary: "Explore system",
      statCoaches: "NOT_VERIFIED",
      statCoachesLabel: "verified coaches · LOCAL DEMO",
      statRating: "NOT_VERIFIED",
      statRatingLabel: "athlete rating",
      statRejected: "NOT_VERIFIED",
      statRejectedLabel: "coach applicants rejected",
      liveSession: "Session preview",
      liveSessionTitle: "Threshold recalibration",
      liveBadge: "LOCAL DEMO",
      telemetryHrv: "HRV",
      telemetryLoad: "Load",
      telemetrySleep: "Sleep",
      coachAction: "Coach action",
      coachActionBody: "Diego cut the final interval after HR drift crossed baseline.",
      readinessIndex: "READINESS_INDEX",
      coachSignal: "COACH_SIGNAL",
      coachSignalBadge: "ADJUSTED",
      coachSignalValue: "4.2",
      coachSignalUnit: "% load drop"
    },
    sectionBreak: {
      connect: "CONNECT",
      perform: "PERFORM",
      train: "TRAIN",
      smarter: "SMARTER",
      track: "TRACK",
      everyMove: "EVERY MOVE",
      book: "BOOK",
      yourCoach: "YOUR COACH"
    },
    quotes: {
      athlete: {
        text: "I had access to data once reserved for Olympic athletes. My coach saw my HRV in real time and adjusted the session minute by minute.",
        attribution: "Inês C. · FitConnect Athlete"
      },
      coach: {
        text: "Revenue growth · NOT_VERIFIED. The platform handles payments — I handle athletes.",
        attribution: "Tomás M. · Verified Coach"
      }
    },
    manifesto: {
      block1: {
        label: "PREDICTIVE BIOMETRICS",
        title: "Your body speaks. We translate.",
        body: "HRV, sleep, stress and training load analysis to calculate your daily Readiness Score. AI recommends intensity, timing and ideal session type.",
        metric: "NOT_VERIFIED",
        metricLabel: "Average score of our top athletes"
      },
      block2: {
        label: "SCIENTIFIC CURATION",
        title: "NOT_VERIFIED of applicants are rejected.",
        body: "Every coach passes credential verification, technical assessment and a trial period. Only the best reach the platform.",
        metric: "NOT_VERIFIED",
        metricLabel: "Active verified coaches"
      },
      block3: {
        label: "FULL INTEGRATION",
        title: "Your history is already here.",
        body: "Strava connect is implemented. Garmin, Apple Health, and Whoop remain PREVIEW until those providers are configured — not claimed as live here."
      }
    },
    trust: {
      rating: "NOT_VERIFIED",
      ratingLabel: "RATING",
      reviews: "NOT_VERIFIED",
      reviewsLabel: "REVIEWS",
      rejected: "NOT_VERIFIED",
      rejectedLabel: "REJECTED",
      retention: "18 mo",
      retentionLabel: "AVG RETENTION",
      verified: "FitConnect Verified"
    },
    coachReel: {
      verified: "VERIFIED",
      sessions: "sessions",
      dragHint: "Drag to explore coaches"
    },
    finalCta: {
      eyebrow: "ELITE OS",
      headline: "Start your performance system.",
      subheadline: "Athlete and coach on one surface. Demo data until you configure production.",
      primary: "Enter Elite OS",
      secondary: "Open athlete demo",
      footer: "Android · Web · Wear OS preview · watchOS coming soon"
    },
    navPill: {
      demo: "Demo",
      start: "Get started →",
      discover: "Discover",
      coaches: "Coaches",
      pricing: "Pricing"
    }
  },
  downloadSection: {
    eyebrow: "Mobile-first",
    title: "Train from your pocket",
    subtitle:
      "Install FitConnect as a PWA for offline-ready dashboards, push alerts, and live coach sync.",
    installApp: "Install app",
    openLiveDemo: "Open live demo",
    tryMobileDemo: "Try mobile demo"
  },
  commandPalette: {
    placeholder: "Search commands…",
    noResults: "No matches",
    navigation: "Navigation",
    actions: "Actions",
    openDemo: "Open demo panel",
    goDashboard: "Go to dashboard",
    goSessions: "Go to sessions",
    goDiscover: "Discover coaches",
    goSettings: "Appearance settings",
    goRoster: "Coach roster",
    goInsights: "Load dashboards",
    hint: "⌘K to open",
    helpTitle: "Keyboard",
    helpBody: "g then h Home · g then a Insights · / search · ? this help · Esc close"
  },
  mobileApp: {
    launcher: {
      badge: "Mobile app demo",
      titleDesktop: "Preview the app before you sign in.",
      subtitleDesktop:
        "Swipe between athlete and coach views, then launch the live demo with one tap.",
      titleMobile: "Choose the app view to open.",
      subtitleMobile:
        "These buttons sign into the demo accounts and open the real mobile dashboard routes with the bottom dock layout.",
      athleteTitle: "Athlete dashboard",
      athleteSubtitle: "Readiness, today plan, live session and coach updates.",
      coachTitle: "Coach dashboard",
      coachSubtitle: "Roster readiness, AI alerts and athlete follow-up flow.",
      openAthlete: "Open athlete app",
      openCoach: "Open coach app",
      useAnotherAccount: "Use another account",
      backHomeAria: "Back to FitConnect",
      metaTitle: "Mobile app demo — FitConnect",
      metaDescription: "FitConnect app preview on iPhone with athlete and coach dashboards."
    },
    nav: {
      today: "Today",
      sessions: "Sessions",
      analysis: "Analysis",
      achievements: "Achievements",
      feed: "Feed",
      ascend: "Ascend",
      dashboard: "Dashboard",
      train: "Train",
      map: "Map",
      coach: "Coach",
      roster: "Roster",
      inbox: "Inbox",
      profile: "Profile",
      ariaLabel: "Preview app navigation"
    },
    header: {
      athleteEyebrow: "Athlete OS",
      coachEyebrow: "Coach OS",
      athleteGreeting: "Good morning, Inês",
      coachGreeting: "Good afternoon, Diego",
      syncBadge: "Whoop synced",
      syncAgo: "12s ago"
    },
    today: {
      readiness: "AI Readiness",
      rosterGreen: "Roster green",
      trainHard: "Train hard",
      startSession: "Start session",
      returnToLive: "Return to live",
      hrv: "HRV",
      amberAlerts: "amber alerts",
      msDelta: "+4 ms",
      streak: "Streak",
      personalBest: "personal best",
      sleep: "Sleep",
      sleepQuality: "89% quality",
      load: "Load",
      sevenDay: "7-day",
      weeklyLoad: "Weekly load",
      onTarget: "On target",
      coachAiFlag: "AI flagged 3 athletes for lighter Thursday.",
      athleteAiSuggest: "AI suggests moving threshold to Thursday.",
      planApproved: "Plan update approved",
      basedOnSignals: "Based on HRV, sleep and last session load.",
      approveUpdate: "Approve update"
    },
    sessions: {
      title: "Sessions",
      liveNow: "Live now",
      nextUp: "Next up",
      workoutTitle: "Lower body strength",
      workoutMeta: "45 min · coach Diego · RPE target 7",
      hr: "HR",
      pace: "Pace",
      load: "Load",
      chartTitle: "Live strain curve",
      chartSubtitle: "HR, pace and load",
      endSession: "End session",
      startLive: "Start live session",
      emptyTitle: "No workout queued",
      emptyBody:
        "No coach session is queued. Open TRAIN for guided work, connect a device, or book a coach — live heart rate is never invented.",
      startTrain: "Open TRAIN",
      connectDevice: "Connect a device",
      findCoach: "Find a coach",
      waitingTelemetry: "Waiting for device"
    },
    coach: {
      rosterTitle: "Roster",
      coachTitle: "Coach Diego",
      activeAthletes: "41 active athletes",
      onlineNow: "Online now",
      greenReadiness: "Green readiness",
      amberReadiness: "Amber readiness",
      sendCheckIn: "Send check-in",
      messageSent: "Message sent",
      emptyRoster: "No athletes on your roster yet.",
      emptyCoach: "No coach is linked to this account.",
      findCoach: "Find a coach",
      unavailableHrv: "HRV unavailable"
    },
    inbox: {
      title: "Inbox",
      kicker: "Realtime updates",
      planApprovedTitle: "Plan update approved",
      planApprovedBody: "Thursday threshold moved. Coach has the update.",
      planPendingBody: "AI recommends a lighter Thursday based on recovery.",
      approve: "Approve",
      checkInTitle: "Coach check-in",
      checkInSentBody: "Your note is now visible in the app preview.",
      checkInPrompt: "How did the last set feel?",
      emptyTitle: "Inbox is quiet",
      emptyBody: "Plans and check-ins from your coach appear here."
    },
    profile: {
      title: "Profile",
      athleteKicker: "Athlete profile",
      coachKicker: "Coach profile",
      athleteName: "Inês Martins",
      coachName: "Diego Alvarez",
      identityEmpty: "Sport and city not set yet",
      fallbackName: "You",
      athleteRole: "Hybrid athlete · Lisbon",
      coachRole: "Strength coach · Madrid",
      streak: "Streak",
      score: "Score",
      scoreUnavailable: "—"
    },
    appearance: {
      title: "Appearance",
      dark: "Dark",
      light: "Light"
    },
    accessibility: {
      title: "Accessibility",
      reduceMotion: "Reduce motion",
      reduceMotionDesc: "Calmer transitions across the app",
      highContrast: "High contrast",
      highContrastDesc: "Stronger text and card edges"
    },
    security: {
      title: "Security & privacy",
      wearables: "Manage connected wearables",
      dataExport: "Data export & privacy controls",
      demoNote: "Demo-only controls — wire to real account settings in production."
    },
    cockpit: {
      demo: "LOCAL_DEMO",
      home: "Home",
      discover: "Discover",
      activity: "Activity",
      community: "Community",
      profile: "Profile",
      prime: "Prime Recovery",
      means: "What it means",
      meansBody: "Nervous system is primed. Keep intensity, protect sleep.",
      todo: "What to do",
      todoBody: "Execute today's threshold block. Start monitoring when you step out.",
      start: "Start monitoring",
      pause: "Pause",
      resume: "Resume",
      end: "End",
      gps: "GPS: simulated path (not hardware)",
      frameAria: "FitConnect mobile cockpit preview",
      androidFrame: "Android 412",
      iphoneFrame: "iPhone 390",
      coachName: "Coach Ana · Lisbon",
      book: "Book intro",
      emptyFeed: "No posts in cache. Pull to refresh when online.",
      role: "Athlete",
      sport: "Run · Trail"
    },
    voltline: "Voltline"
  },
  trustStrip: {
    reviews: "NOT_VERIFIED · NOT_VERIFIED verified reviews",
    rejected: "NOT_VERIFIED of applicants rejected",
    coaches: "Verified coaches in the live marketplace"
  },
  featuredCoaches: {
    eyebrow: "Featured coaches",
    title: "Train with",
    titleAccent: "elite specialists",
    subtitle: "Verified credentials, real reviews, intro call · NOT_VERIFIED.",
    bookIntro: "Book free intro",
    perHour: "/hour",
    sessions: "sessions",
    verified: "Verified",
    seeAll: "See all coaches"
  },
  scienceAndTech: {
    eyebrow: "Science & technology",
    title: "Laboratory-grade tools for",
    titleAccent: "every athlete",
    subtitle:
      "Readiness AI, HRV, Strava webhooks and live sessions — not a directory with a chat box.",
    cta: "Read the methodology",
    tiles: [
      {
        title: "AI Readiness Score",
        body: "HRV, sleep, strain and load fused into one dial your coach trusts."
      },
      {
        title: "Strava webhooks",
        body: "Activities sync in seconds — no polling, no stale dashboards."
      },
      {
        title: "Live sessions",
        body: "HD video room with HR overlay and coach nudges in real time."
      },
      {
        title: "Load management",
        body: "Automatic plan diffs when recovery drops — coach approves in one tap."
      }
    ]
  },
  integrationsStrip: {
    eyebrow: "Connected data",
    title: "Connect · Track · Evolve",
    subtitle: "Strava, Garmin, Apple Health, Whoop and Oura feed your Readiness Score.",
    step1: "Connect wearables",
    step2: "Auto-sync activities",
    step3: "Coach sees the full picture",
    syncLabel: "Synced with Strava",
    syncDemo: "2 min ago"
  },
  methodologyPreview: {
    eyebrow: "The Specialist Standard™",
    title1: "We didn't build a marketplace. We built a",
    titleAccent: "verification system",
    title2: "that happens to be one.",
    body: "Six principles separate a real specialist from someone with a homepage. We hold our coaches to all of them.",
    cta: "Read the full methodology"
  },
  pressStrip: {
    label: "Coaches and athletes featured in"
  },
  emailCapture: {
    placeholder: "your@email.com",
    button: "Get early access",
    success: "You're on the list — check your inbox."
  },
  sports: {
    eyebrow: "10 sports. 0 generalists.",
    title: "A specialist for every discipline",
    note: "Counts · NOT_VERIFIED"
  },
  features: {
    eyebrow: "The complete stack",
    title1: "Not a directory.",
    titleAccent: "An entire training stack",
    titleAfter: ".",
    subtitle:
      "We rebuilt the personal-training experience around what athletes and coaches actually need to get results. Twelve modules — and we're still shipping.",
    items: [
      {
        title: "Verified specialists",
        body: "Every trainer is interviewed and certifications are validated against the issuing body. Acceptance rate · NOT_VERIFIED."
      },
      {
        title: "Built-in HD video room",
        body: "Run remote sessions in the app, with screen share, drawing tools and auto-recordings for review."
      },
      {
        title: "Smart scheduling",
        body: "Two-way calendar sync. Auto-rebooking. Time-zone aware. Coaches see availability in one tap."
      },
      {
        title: "Stripe Connect payouts",
        body: "Coaches keep 85%. Packs, subscriptions, refunds handled for you."
      },
      {
        title: "Recovery-aware coaching",
        body: "HRV + sleep from Apple Watch / Garmin / Whoop flow straight to your coach's plan."
      },
      {
        title: "AI plan adjustments",
        body: "Bad sleep last night? Your interval session quietly becomes a Z2 ride. Your coach approves."
      },
      {
        title: "Real-time chat",
        body: "Voice notes, attachments, form-check uploads — stay private between you and your coach."
      },
      {
        title: "Multi-sport athlete",
        body: "Yoga Monday, BJJ Wednesday, run Saturday — one identity, one unified recovery score."
      },
      {
        title: "Programs library",
        body: "Branded programs by signature coaches. Completion counts stay unpublished until production data is live."
      },
      {
        title: "Intro call · NOT_VERIFIED",
        body: "Try every coach risk-free. Switch any time. Your athlete profile travels with you."
      },
      {
        title: "Athlete community",
        body: "Check-ins, PRs, before/afters. Train solo with the energy of a clubhouse."
      },
      {
        title: "Continuous evolution",
        body: "Ship every two weeks. The product you sign up for in March looks better in May."
      }
    ]
  },
  pricing: {
    eyebrow: "Pricing",
    title1: "Honest, low-floor pricing.",
    titleAccent: "No surprise fees",
    subtitle:
      "€12/mo is the platform fee in billing code. Competitor price ratios are NOT_VERIFIED. You pay your coach when you book a session.",
    perMonth: "/month",
    mostPopular: "Most popular",
    start: "Start",
    compareAll: "Compare every feature, fee and FAQ →",
    freeName: "Free",
    freeDesc: "Discover trainers, read reviews, save favourites — forever free.",
    athleteName: "Athlete",
    athleteDesc: "Everything you need for serious, measurable progress.",
    coachName: "Coach",
    coachDesc:
      "Run your coaching business from a single app — keep 85% of every booking.",
    compareNote:
      "vs Trainerize (~€50/mo) and TrueCoach (~€35/mo) — you only pay your coach when you book.",
    features: {
      free: [
        "Unlimited browsing",
        "Save favourites",
        "Read NOT_VERIFIED reviews",
        "Coach finder quiz"
      ],
      athlete: [
        "Unlimited bookings",
        "Intro call · NOT_VERIFIED",
        "Strava auto-sync + Readiness AI",
        "Full athlete dashboard (HRV, sleep, load)",
        "Coach chat + programs library",
        "Priority support · response NOT_VERIFIED"
      ],
      coach: [
        "Active clients · cap NOT_VERIFIED",
        "Plan builder + exercise library",
        "Stripe Connect payouts",
        "Marketing tools + featured listings",
        "Trainer dashboard + analytics"
      ]
    }
  },
  faqs: {
    eyebrow: "Questions, answered",
    title1: "We're happy to be",
    titleAccent: "specific",
    subtitle: "Everything we'd want to know if we were signing up tonight.",
    items: [
      {
        q: "How are trainers verified?",
        a: "Every trainer uploads certifications which we validate against the issuing body. We also require government ID, a 30-minute interview with a senior coach on the FitConnect team, and a background check before activation. Applicant pass rate · NOT_VERIFIED."
      },
      {
        q: "Can I take sessions remotely?",
        a: "Yes — our integrated HD video room is included for free with every booking. Trainers can mark themselves as online, in-person or hybrid. The video room records by default so you can review form later."
      },
      {
        q: "How do payments work?",
        a: "All bookings are processed through Stripe Connect. Payout timing is NOT_VERIFIED, with full refund rules if you cancel within the policy. Coaches keep 85% of every booking."
      },
      {
        q: "What if I'm not happy with my trainer?",
        a: "A free intro with every coach is NOT_VERIFIED. You can switch trainers at any time. Subscriptions can be paused — no questions asked — and our Coach Match team will help re-pair you · re-pair time NOT_VERIFIED."
      },
      {
        q: "Do you support multi-sport athletes?",
        a: "Yes — your dashboard treats you as one athlete across many disciplines. Train Vinyasa on Monday, Brazilian jiu-jitsu on Wednesday, intervals on Saturday and watch one unified recovery score guide your week."
      },
      {
        q: "How is FitConnect different from Future or Caliber?",
        a: "Future and Caliber pair you with one in-house generalist coach. FitConnect is a marketplace of verified specialists across 10 sports — yoga, surf, BJJ, climbing — that platforms like Future simply do not coach. You get the human accountability they offer, plus genuine sport-specific expertise."
      },
      {
        q: "Can my coach see my Apple Watch / Garmin / Whoop data?",
        a: "Yes, with your explicit permission. We pull HRV, sleep, training load and a recovery score that lights up green / amber / red, and your coach can use it to suggest session intensity — or recommend a rest day."
      },
      {
        q: "Is there a free option?",
        a: "Yes — the free plan lets you browse, save favourites, and read reviews. Review totals are NOT_VERIFIED. You only pay when you book a session or join a program."
      }
    ]
  },
  cta: {
    pill: "Cohort size · NOT_VERIFIED",
    title1: "Your",
    titleAccent: "strongest year",
    title2: "starts at 8am tomorrow.",
    subtitle:
      "Free to start. Free to try every coach. €12/mo when you're ready.",
    primary: "Match me in 60 seconds",
    secondary: "List your coaching services",
    reassurance:
      "No credit card · Intro call · NOT_VERIFIED · Cancel any time"
  },
  footer: {
    tagline:
      "The marketplace of verified sport specialists with the science-grade tools usually reserved for D1 athletes.",
    productHeading: "Product",
    companyHeading: "Company",
    legalHeading: "Legal",
    buildHeading: "Build with us",
    buildBody:
      "FitConnect is part of the Querinoz suite. See our public roadmap and product overview.",
    seeRoadmap: "Public roadmap",
    copyright: "Built in Lisbon with discipline, not hype",
    statusOk: "All systems normal",
    about: "About",
    careers: "Careers",
    press: "Press",
    partnerships: "Partnerships",
    privacy: "Privacy",
    terms: "Terms",
    trustSafety: "Trust & Safety",
    contact: "Contact",
    stravaAttribution: "Strava activity data shown with permission. Powered by Strava."
  },
  dashboard: {
    eyebrow: "Your athlete OS",
    welcome: "Welcome back, Inês.",
    streak: "You're on a 5-week PR streak — green light to push today.",
    schedule: "Schedule",
    startSession: "Start today's session",
    aiSuggestion: "AI workout suggestion",
    approvedBy: "Approved by Tomás",
    applyPlan: "Apply to plan",
    hrvLabel: "HRV (7-day avg)",
    readinessTitle: "Readiness",
    readinessGreen: "Green · train hard",
    upcoming: "Upcoming sessions",
    habits: "Daily habits",
    messages: "Coach messages",
    weeklyVolume: "Weekly training load",
    monthlyTrend: "Monthly trend",
    sleepRecovery: "Sleep & recovery",
    viewAll: "View all",
    online: "Online",
    inPerson: "In-person",
    tomorrow: "Tomorrow",
    coachPlanTitle: "Coach plan for you",
    coachPlanSubtitle:
      "Prescribed by your specialist — updates sync to your coach in real time.",
    wearableSyncHint:
      "Sync your wearable to unlock AI adjustments from your coach.",
    noAthleteProfile:
      "No athlete profile is linked to this account yet. Finish onboarding or connect a wearable to load your OS.",
    os: {
      greetingMorning: "Good morning 👋",
      greetingAfternoon: "Good afternoon 👋",
      greetingEvening: "Good evening 👋",
      greetingLateNight: "Late night 👋",
      titleSuffix: "{name}'s Athlete OS",
      hrvTrendUp: "HRV is up {delta}ms vs baseline.",
      hrvTrendDown: "HRV is down {delta}ms vs baseline.",
      trainHard: "Train hard today.",
      trainSmart: "Train smart today.",
      wearables: "Wearables",
      findCoach: "Find a coach",
      athleteRole: "Athlete · {tier}",
      upgradeTitle: "Upgrade to Athlete",
      upgradeBody: "HRV tracking, AI insights, full dashboard.",
      upgradeCta: "Upgrade — €12/mo",
      quickActions: "Quick actions",
      findSpecialist: "Find a specialist",
      browsePrograms: "Browse programs",
      profile: "Profile",
      edit: "Edit",
      sports: "Sports",
      goal90: "90-day goal",
      wearable: "Wearable",
      plan: "Plan",
      navOverview: "Overview",
      navMyCoach: "My Coach",
      navPrograms: "Programs",
      navCommunity: "Community",
      navSettings: "Settings"
    },
    todayPlan: {
      title: "Today's plan",
      startSession: "Start today's session",
      noPlan: "No plan assigned yet.",
      approvedBy: "Approved by {coach}"
    },
    readiness_ring: {
      title: "Readiness",
      subtitle: "HRV · sleep · load",
      viewDetails: "View breakdown",
      howItWorks: "How it works"
    },
    map: {
      title: "Activity map",
      subtitle: "Routes, coaches & training spots near you",
      viewFull: "Open full map",
      noToken: "OpenFreeMap · OpenStreetMap"
    },
    activity_feed: {
      title: "Activity feed",
      live: "Live",
      empty: "No recent activities.",
      justNow: "Just now",
      hoursAgo: "{hours}h ago",
      daysAgo: "{days}d ago"
    },
    strava_sync: {
      title: "Strava sync",
      synced: "Synced",
      lastSync: "Last sync {time}",
      connect: "Connect Strava"
    },
    pr_tracker: {
      title: "PR tracker",
      streak: "{weeks}-week PR streak",
      recent: "Recent PR",
      weeks: "weeks"
    }
  },
  hub: {
    mobileNav: "Dashboard navigation",
    yourCoach: "Your coach",
    wearableSync: "Apple · Garmin · Whoop",
    sessionsMonth: "Sessions this month",
    hoursTrained: "Hours trained",
    prStreak: "PR streak",
    personalBest: "Personal best",
    goalCompletion: "Goal progress",
    roster: "Athlete roster",
    monitor: "Monitor",
    backToRoster: "Back to roster",
    monitorAthlete: "Athlete monitor",
    readiness: "Readiness",
    recoveryNotes: "Recovery & plan notes",
    noPlanYet: "No plan assigned yet.",
    sendRecoveryNudge: "Send recovery nudge",
    athleteNotFound: "Athlete not found in your roster.",
    map: {
      title: "Activity map",
      nearby: "Nearby training"
    },
    activity_feed: {
      title: "Live feed",
      live: "Live"
    },
    strava_sync: {
      label: "Strava"
    },
    pr_tracker: {
      label: "PRs"
    },
    readiness_ring: {
      label: "Readiness"
    }
  },
  coachDashboard: {
    eyebrow: "Coach OS",
    welcome: "Welcome back, Tomás.",
    streak: "Roster, revenue, and retention · NOT_VERIFIED.",
    schedule: "Calendar",
    viewRoster: "View roster",
    aiAlert: "Roster readiness alert",
    aiAlertBody:
      "3 athletes are amber on HRV. Suggest lighter Thursday intervals — plans are pre-drafted for one-tap send.",
    reviewPlans: "Review nudges",
    activeAthletes: "Active athletes",
    revenueMtd: "Revenue MTD",
    sessionsWeek: "Sessions this week",
    retention: "90-day retention",
    rebookRate: "Rebook rate",
    weeklyRevenue: "Weekly revenue",
    athleteRoster: "Athlete HRV roster",
    upcomingSessions: "Upcoming sessions",
    clientMessages: "Athlete messages",
    retentionInsights: "Retention insights",
    navOverview: "Overview",
    navAthletes: "Athletes",
    navSessions: "Sessions",
    navEarnings: "Earnings",
    navSettings: "Settings",
    defaultCoachTitle: "Cycling specialist",
    thisMonth: "This month",
    takeHome: "take-home",
    welcomeBack: "Welcome back 👋",
    commandCenterTitle: "Coach Command Center",
    attentionToday: "{count} athlete needs your attention today.",
    live: "Live",
    notifications: "Notifications",
    mrr: "MRR",
    sessionsThisMonth: "Sessions this month",
    retentionRate: "Retention rate",
    earningsStripeConnect: "Earnings & Stripe Connect",
    rosterMapTitle: "Roster map",
    rosterMapSubtitle: "{count} athletes across your coaching zones",
    programBuilderTitle: "Program builder",
    programBuilderSubtitle: "Drag blocks to reorder today's session template",
    saveDraft: "Save draft",
    saved: "Saved",
    publishProgram: "Publish",
    addBlock: "Add block",
    dragBlock: "Drag to reorder",
    minutesShort: " min",
    athletePlanLabel: "{name}'s athlete"
  },
  dashboardPreview: {
    eyebrow: "Product preview",
    title: "One platform.",
    titleAccent: "Two dashboards.",
    subtitle:
      "Athletes get science-grade readiness. Coaches get revenue, roster HRV, and one-tap plan nudges — same design system, same polish.",
    athleteTab: "Athlete dashboard",
    coachTab: "Coach dashboard",
    tabsAria: "Switch dashboard preview",
    athleteCta: "Open athlete demo",
    coachCta: "Open coach demo",
    floatingTitle: "Same ecosystem",
    floatingBody: "Data flows athlete → coach in real time",
    features: [
      {
        title: "Daily Readiness",
        body: "HRV, sleep, soreness, training load — one score, green/amber/red."
      },
      {
        title: "AI workout suggestions",
        body: "Your coach's plan, auto-adjusted to last night's data."
      },
      {
        title: "Sleep correlation",
        body: "We pull from Apple Watch, Garmin or Whoop. No double-logging."
      },
      {
        title: "Coach business OS",
        body: "Revenue, retention, roster HRV, and Stripe payouts in one view."
      }
    ]
  },
  auth: {
    signInHeading: "Welcome back, athlete.",
    fullNameLabel: "Full name",
    magicLinkSwitch: "Send magic link instead",
    passwordSwitch: "Use password instead",
    magicLinkSend: "Send magic link",
    magicLinkSending: "Sending link…",
    signUpHeading: "Start training with a real specialist.",
    signInSubtitle:
      "Sign in to pick up your plan, message your coach, and check today's readiness.",
    signUpSubtitle:
      "60 seconds to a real coach. Free to browse, intro call · NOT_VERIFIED.",
    continueWith: "Continue with",
    or: "or use email",
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "At least 8 characters",
    submitSignIn: "Sign in",
    submitSignUp: "Create account",
    noAccount: "New to FitConnect?",
    haveAccount: "Already have an account?",
    createAccount: "Create one",
    signInLink: "Sign in",
    legalNote:
      "By continuing you agree to our Terms and acknowledge our Privacy Policy. We never post on your behalf.",
    usernameLabel: "Username or email",
    usernamePlaceholder: "you@example.com",
    signInPasswordPlaceholder: "Your password",
    termsAgreement: "I agree to the Terms of Service and Privacy Policy.",
    invalidCredentials: "Invalid email or password.",
    alreadySignedIn: "You already have an active session.",
    signedInAs: "Signed in as {name}",
    continueToDashboard: "Go to dashboard",
    signOut: "Sign out",
    bullets: [
      "One account — everyone starts as an Athlete; Coach is an optional upgrade from Profile",
      "Feed, Ascend, TRAIN, Dashboard, Profile — one operating system",
      "Recovery advice only from your data. We never invent HRV or sleep"
    ],
    demoBullets: [
      "Demo logins (LOCAL_DEMO): Athlete / Athlete · Coach / Coach (an athlete with a demo Coach plan) · Marina / Marina (multi-sport)",
      "Emails: ines@fitconnect.local · tomas@fitconnect.local · marina@fitconnect.local · admin@fitconnect.local",
      "HRV + sleep readiness — same data both sides see"
    ]
  },
  fitme: {
    cta: "Fit.Me",
    modalTitle: "Send a Fit.Me intro",
    modalSubtitle:
      "One tap. We'll send a 3-line intro that mentions your sport, level and goal. They reply, you reply, you train.",
    previewLabel: "Message preview · auto-generated",
    sendingLabel: "Sending intro…",
    sentTitle: "Intro sent.",
    sentBody:
      "We'll notify you the moment they reply. Most specialists answer within 90 minutes.",
    sendButton: "Send Fit.Me",
    closeButton: "Done",
    poweredBy: "Fit.Me is FitConnect's one-tap intro action.",
    introLines: [
      "Hi {name}, I'm Inês — intermediate {sport} athlete based in Lisbon.",
      "I'm looking for a sustainable 8–12 week block toward one clear goal this quarter and your approach fits.",
      "Intro timing is NOT_VERIFIED. Let me know what works."
    ]
  },
  ai: {
    bubbleLabel: "Open the FitConnect assistant",
    panelTitle: "Ask FitConnect",
    panelSubtitle: "Your day, your readiness, your next session.",
    demoTag: "Demo mode · canned answers",
    placeholder: "Ask anything about your training…",
    suggestionsHeading: "Try one of these",
    sendLabel: "Send",
    closeLabel: "Close assistant",
    typingLabel: "FitConnect is thinking…",
    canned: [
      {
        prompt: "Suggest tomorrow's workout",
        answer:
          "Readiness is NOT_CONNECTED, so this is sample plan copy and not a live measurement. A planned session can still be 5×5 back squat, then 3 sets of single-leg RDLs, 12 reps each side. Keep RPE ≤ 8 and stop the squats if bar speed drops more than 15%."
      },
      {
        prompt: "Explain my readiness score",
        answer:
          "Readiness, HRV, and sleep are NOT_CONNECTED until a wearable source returns them. This reply is sample copy and is not a live measurement."
      },
      {
        prompt: "Find me a coach for surfing in Ericeira",
        answer:
          "Coach matches for surfing in Ericeira are UNAVAILABLE. A live coach directory is NOT_CONNECTED, so this reply has no coach name, rating, or price."
      },
      {
        prompt: "Why did Wednesday feel so heavy?",
        answer:
          "HRV and sleep for that day are NOT_CONNECTED, so this assistant will not invent a drop or a score. This reply is sample copy and is not a live measurement."
      }
    ]
  },
  community: {
    celebrationsHeading: "Today's celebrations",
    celebrationsSub:
      "PRs, first sessions and streaks from across the FitConnect community.",
    chip: {
      pr: "Personal record",
      hire: "New coach",
      streak: "Streak",
      booking: "First session"
    }
  },
  common: {
    skipToContent: "Skip to main content",
    languageMenu: "Change language",
    selectLanguage: "Select language",
    yes: "Yes",
    no: "No",
    removeFilter: "Remove filter"
  },
  stats: {
    athletes: "Active athletes",
    specialists: "Verified specialists",
    sessions: "Sessions completed",
    countries: "Countries · 6 continents",
    rating: "Average coach rating",
    rebook: "Athletes rebook within 30 days"
  },
  discover: {
    search: "Search",
    searchPlaceholder: "Name, city, keyword…",
    sport: "Sport",
    allSports: "All sports",
    modality: "Modality",
    anyModality: "Any",
    maxPrice: "Max price",
    minExperience: "Min experience",
    resetFilters: "Reset filters",
    filtersInstant: "Filters apply instantly",
    filters: "Filters",
    titleAll: "Find your specialist",
    titleSport: "{sport} specialists",
    loading: "Loading editorial specialist previews…",
    matchCount: "{count} specialists in this editorial preview match your filters",
    sortBest: "Best match",
    sortRating: "Highest rated",
    sortPriceAsc: "Price · low to high",
    sortPriceDesc: "Price · high to low",
    emptyTitle: "No specialists match those filters",
    emptyDesc:
      "Try a higher price ceiling, a different sport, or remove the modality constraint.",
    handPairTitle: "Looking for someone specific?",
    handPairBody:
      "Our Coach Match team will hand-pair you with up to three specialists · timing NOT_VERIFIED. Free, no obligation.",
    handPairCta: "Request a hand-pair",
    upToPrice: "Up to €{price}/h",
    yearsPlus: "{years}+ years"
  },
  trainers: {
    eyebrow: "Featured specialists",
    title: "Real specialists.",
    titleAccent: "Real results.",
    subtitle:
      "Editorial coach previews. Roster totals, experience, and retention are NOT_VERIFIED.",
    seeAll: "See all coaches"
  },
  testimonials: {
    eyebrow: "Athlete stories",
    title: "Real coaches. Real measurable",
    titleAccent: "progress",
    subtitle:
      "Result metrics on these cards are NOT_VERIFIED."
  },
  how: {
    eyebrow: "How it works",
    title: "From sign-up to your first PR",
    titleAccent: "in less than a week",
    subtitle: "Three steps. Zero friction. No credit card to talk to a real coach.",
    steps: [
      {
        title: "Tell us about your goals",
        body: "60-second profile. Sport, level, schedule, preferred modality. We surface your top 3 matches from coaches who are actually listed.",
        detail: "Match time · NOT_VERIFIED"
      },
      {
        title: "Book a intro call · NOT_VERIFIED",
        body: "Meet your top coach on a live call before paying a cent. Switch any time — your athlete profile travels with you. No re-onboarding ever.",
        detail: "Repeat booking rate · NOT_VERIFIED"
      },
      {
        title: "Train, track, evolve",
        body: "Weekly plans. Live video sessions. Workout logs. HRV-aware recovery. Watch your dashboard light up with PRs — and your coach adjust in real time.",
        detail: "Goal completion · NOT_VERIFIED"
      }
    ]
  },
  why: {
    eyebrow: "Why FitConnect",
    title: "Six things every athlete asks",
    titleAccent: "before the first session",
    subtitle:
      "Marketplace metrics below are NOT_VERIFIED until there is a measured source.",
    points: [
      {
        title: "Verified specialists, not generalists",
        body: "Every coach is interviewed; every certificate is checked against the issuing body.",
        metric: "NOT_VERIFIED",
        metricLabel: "of applicants rejected"
      },
      {
        title: "Coach reply time",
        body: "Median reply time · NOT_VERIFIED.",
        metric: "NOT_VERIFIED",
        metricLabel: "reply time · NOT_VERIFIED"
      },
      {
        title: "Built around four real specialties",
        body: "Strength, mobility, endurance, recovery — every coach is vetted in at least one.",
        metric: "4",
        metricLabel: "specialty tracks"
      },
      {
        title: "Your data, your dashboard",
        body: "HRV, sleep, training load — you own them. Coaches see only what you grant.",
        metric: "100%",
        metricLabel: "athlete-controlled scopes"
      },
      {
        title: "Intro call",
        body: "A timed free intro before payment is NOT_VERIFIED.",
        metric: "NOT_VERIFIED",
        metricLabel: "athletes book the same coach again"
      },
      {
        title: "85% take-home for coaches",
        body: "Marketplace payout ranking · NOT_VERIFIED. Stripe Connect direct deposits.",
        metric: "85%",
        metricLabel: "coach take-home rate"
      }
    ]
  },
  demos: {
    eyebrow: "See it in action",
    title: "Three loops that show what training with",
    titleAccent: "a real specialist",
    titleSuffix: "looks like.",
    subtitle:
      "No videos, no marketing fluff — these are the actual interactions you'll have on day one.",
    tiles: [
      {
        label: "Daily readiness",
        body: "HRV + sleep land in your dashboard before sunrise. Today says: train hard."
      },
      {
        label: "Real specialists, not generalists",
        body: "Tap a coach card. See the certs we validated and the program they signed."
      },
      {
        label: "Match in 60 seconds",
        body: "Three questions. We hand-pair you with the right specialist for your sport."
      }
    ],
    ctaTitle: "Ready for the real thing?",
    ctaBody: "Verified specialists in the marketplace. Intro call · NOT_VERIFIED.",
    ctaButton: "Find your specialist"
  },
  comparison: {
    eyebrow: "Compare platforms",
    title: "Why athletes switch to",
    titleAccent: "FitConnect",
    subtitle:
      "Future and Caliber are excellent — for general fitness. FitConnect is built for athletes who have a real sport.",
    feature: "Feature"
  },
  quiz: {
    eyebrow: "Coach finder",
    title: "Find your specialist in",
    titleAccent: "60 seconds",
    subtitle: "Answer five quick questions. We'll surface your best matches instantly.",
    back: "Back",
    next: "Next",
    seeMatch: "See my match",
    matchTitle: "Your top match",
    matchSubtitle: "Based on sport, goals and schedule — book a free intro to confirm the fit.",
    bookIntro: "Book free intro",
    browseAll: "Browse all coaches",
    steps: [
      "What's your sport?",
      "What's the goal?",
      "Where are you right now?",
      "How often can you train?",
      "Where do you want to train?"
    ]
  },
  communityFeed: {
    eyebrow: "Community",
    title: "The clubhouse, online.",
    subtitle:
      "Athletes celebrating PRs, asking real questions, posting before/afters. Specialist coaches drop in. No likes-economy nonsense.",
    shareCta: "Share a check-in",
    searchPlaceholder: "Search the feed…",
    activityType: "Activity type",
    sport: "Sport",
    allSports: "All sports",
    liveActivity: "Live activity",
    trendingClubs: "Trending clubs",
    upcomingMeetups: "Upcoming meet-ups",
    join: "Join",
    members: "members",
    going: "going",
    emptyTitle: "No posts here yet",
    emptyDesc:
      "Try widening your filters, or be the first one to post under this combination.",
    kinds: {
      all: "All",
      pr: "PR",
      checkin: "Check-in",
      beforeAfter: "Before/After",
      race: "Race",
      question: "Question"
    },
    stats: {
      postsToday: "Posts today",
      prsWeek: "PRs logged this week",
      activeClubs: "Active clubs"
    },
    status: {
      unavailable: "Unavailable",
      notConnected: "Not connected",
      clubsMissing: "No club source is connected yet.",
      meetupsMissing: "No meet-up source is connected yet.",
      celebrationsMissing: "No live celebration source yet.",
      mapLiveMissing: "OpenFreeMap · live positions not connected"
    }
  },
  programsPage: {
    eyebrow: "Programs library",
    titleLine1: "Signature programs.",
    titleAccent: "Written by the coaches who run them.",
    subtitle:
      "Battle-tested, evidence-based, RPE-autoregulated. Every program ships with weekly check-ins from the coach and lifetime access to updates.",
    featuredBadge: "Featured",
    weeks: "weeks",
    athletesJoined: "athletes joined",
    joinProgram: "Join the program",
    seeSampleWeek: "See sample week",
    searchPlaceholder: "Search programs…",
    allSports: "All sports",
    emptyTitle: "No programs match those filters",
    emptyDesc: "Try a different sport or remove the level constraint.",
    browseAll: "Browse all programs",
    levels: {
      all: "All",
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced"
    }
  },
  pricingPage: {
    eyebrow: "Pricing",
    title: "Honest pricing for",
    titleAccent: "honest training",
    subtitle:
      "{price} for the platform. Your coach's rate is whatever they set. No hidden session fees. No 12-month contracts. Pause whenever your life needs it.",
    platformPriceMonthly: "€{amount}/mo",
    platformPriceAnnual: "€{equivalent}/mo, billed annually (€{amount}/year)",
    monthly: "Monthly",
    annual: "Annual",
    saveBadge: "Annual",
    perMonth: "/mo",
    billedAnnually: "billed annually",
    sessionRatesTitle: "Typical session rates by sport",
    sessionRatesSubtitle:
      "Coaches set their own rates. These are marketplace medians — your specialist may charge more or less.",
    sport: "Sport",
    from: "From",
    typical: "Typical",
    premium: "Premium",
    faqTitle: "Pricing questions",
    faqSubtitle: "Straight answers. No sales scripts.",
    plans: {
      free: {
        name: "Free",
        desc: "Discover trainers, read NOT_VERIFIED reviews, save favourites.",
        cta: "Start free",
        features: [
          "Unlimited browsing",
          "Save favourites",
          "Coach finder quiz",
          "Read every review on the platform",
          "Email support"
        ]
      },
      athlete: {
        name: "Athlete",
        desc: "Everything you need for serious progress. Pay per session on top.",
        cta: "Start Athlete",
        features: [
          "Unlimited bookings",
          "Intro call · NOT_VERIFIED",
          "Full athlete dashboard (HRV, sleep, AI workout)",
          "Programs library + lifetime updates",
          "Priority support · NOT_VERIFIED response",
          "Recovery-aware booking",
          "Community & clubs access"
        ]
      },
      team: {
        name: "Team",
        desc: "Built for households, run clubs, training partners.",
        cta: "Start Team",
        features: [
          "Athlete profiles · cap NOT_VERIFIED",
          "Shared training calendar",
          "Group session discount · NOT_VERIFIED",
          "Family-friendly billing",
          "Everything in Athlete"
        ]
      },
      coach: {
        name: "Coach",
        desc: "Run your coaching business from one app. Keep 85%.",
        cta: "Apply as coach",
        features: [
          "Active clients · cap NOT_VERIFIED",
          "Plan builder + exercise library",
          "Stripe Connect payouts",
          "Marketing tools + featured listings",
          "Trainer analytics + retention dashboard",
          "Group sessions & cohort coaching",
          "Custom branded coach page"
        ]
      }
    },
    reassurance: [
      {
        title: "Intro call · NOT_VERIFIED",
        body: "Whether every coach offers an intro is NOT_VERIFIED. Switching coaches keeps your athlete profile."
      },
      {
        title: "No 12-month contracts",
        body: "Pause any time, no questions asked. We don't think anyone should pay for a service they're not using."
      },
      {
        title: "Honest take-home",
        body: "Coaches keep 85% of every booking. A published P&L is NOT_VERIFIED."
      }
    ],
    faqs: [
      {
        q: "Why is the platform fee so low compared to Future or Caliber?",
        a: "Future and Caliber bundle a coach into their flat monthly price (NOT_VERIFIED). FitConnect charges a small platform fee (€12/mo) and lets you choose any coach at their hourly rate. You only pay for the sessions you actually book — A savings percentage versus other products is NOT_VERIFIED."
      },
      {
        q: "Do you take a cut from coaches?",
        a: "Yes — a 15% platform fee. Coaches keep 85% of every booking. A published P&L is NOT_VERIFIED."
      },
      {
        q: "What happens if my coach cancels?",
        a: "Cancellation credit and re-pair time are NOT_VERIFIED. Repeat offenders are removed from the platform."
      },
      {
        q: "Can I cancel any time?",
        a: "Yes. Your subscription pauses immediately and you keep access until the end of the current billing cycle. No retention emails, no friction."
      }
    ]
  },
  coachLanding: {
    eyebrow: "For specialist coaches",
    title: "Coach your sport.",
    titleAccent: "Keep 85% of it.",
    subtitle:
      "FitConnect is the marketplace built around the athletes you'd actually want — verified, committed, recovery-aware. Median coach earnings · NOT_VERIFIED.",
    applyCta: "Apply now",
    seeEarnings: "See coach earnings",
    perks: [
      {
        title: "Keep 85% of every booking",
        body: "Platform fee is 15%. Coaches keep 85% of paid bookings. A published P&L is NOT_VERIFIED."
      },
      {
        title: "Free HD video & scheduling",
        body: "Built-in studio room, no Zoom links, auto-recording."
      },
      {
        title: "Stripe Connect payouts",
        body: "Payout timing · NOT_VERIFIED."
      },
      {
        title: "Featured placement · audience NOT_VERIFIED",
        body: "Marketing built in. Featured slots earned, not bought."
      },
      {
        title: "Plan builder & exercise library",
        body: "exercises, custom blocks, drag-and-drop."
      },
      {
        title: "Verified-coach badge",
        body: "Cleared the Specialist Standard™. Athletes notice."
      }
    ],
    earningsTitle: "What you can",
    earningsTitleAccent: "actually earn",
    earningsSubtitle:
      "We don't cherry-pick. These are median and top-decile gross monthly earnings from our active coach cohort by months on the platform.",
    cohortMonths: "Month {range}",
    median: "median",
    top10: "top-10%",
    voicesTitle: "Coach stories",
    voicesSubtitle: "From specialists on the platform today.",
    stats: {
      activeCoaches: "Active coaches",
      avgTakeHome: "Avg. take-home",
      coachNps: "Coach NPS"
    },
    earningsBullets: [
      "No platform fees on free intro calls",
      "Commission rebate · NOT_VERIFIED",
      "Featured slots earned on retention metrics, not paid"
    ],
    earningsSource:
      "DATA REQUIRED",
    floatingMedian: "NOT_VERIFIED",
    floatingMedianSub: "Median coach by month 4",
    floatingAthletes: "NOT_VERIFIED",
    floatingAthletesSub: "This week · auto-matched",
    voices: [
      {
        name: "Marina Costa",
        role: "Yoga · Lisbon",
        quote:
          "I went from teaching 6 athletes to 41 in five months. The clients are people who actually train, not flakes."
      },
      {
        name: "Tomás Reyes",
        role: "Powerlifting · Madrid",
        quote:
          "FitConnect is the first platform that pays me what I earn. I keep €52 of every €60 — not €30."
      },
      {
        name: "Diego Almeida",
        role: "Marathon · Porto",
        quote:
          "The dashboard does the heavy lifting. I read HRV trends instead of asking 'how was your week?'."
      }
    ],
    onboardingEyebrow: "Onboarding",
    onboardingTitle: "Three steps. Fourteen days.",
    onboardingTitleAccent: "Live.",
    onboardingSteps: [
      {
        title: "Apply in 12 minutes",
        body: "Quick application form — sport, certifications, video clip, scheduling.",
        detail: "01"
      },
      {
        title: "30-min interview",
        body: "Senior FitConnect coach interviews you on technique, programming philosophy and ethics.",
        detail: "02"
      },
      {
        title: "Profile activation",
        body: "Credentials cross-checked. Profile goes live. Featured slot for your first 90 days.",
        detail: "03"
      }
    ]
  },
  methodologyPage: {
    eyebrow: "The Specialist Standard™",
    title: "The methodology behind every",
    titleAccent: "FitConnect coach.",
    subtitle:
      "We didn't build a directory and add a logo. We built six principles that any coach has to clear before athletes ever see their profile — and the evidence behind each one.",
    pillarsTitle: "Read the six pillars",
    pillarOf: "Pillar {n} of {total}",
    sourceLabel: "Source:",
    evidenceEyebrow: "The evidence",
    evidenceTitle: "The science we lean on",
    evidenceSubtitle:
      "We're a marketplace, not a lab. So we're honest about whose work FitConnect stands on. The principles below shape every coach interview and every program approval.",
    evidence: [
      {
        title: "Polarised intensity distribution",
        citation: "Seiler & Tønnessen, 2009",
        body: "80% easy / 20% hard is the dominant pattern among elite endurance athletes. We default every endurance plan to this distribution unless your coach overrides it."
      },
      {
        title: "Daily HRV-guided training",
        citation: "Vesterinen et al., 2016",
        body: "Training adjusted by HRV produces equal or greater VO₂max gains than fixed plans, with fewer overtraining episodes. We surface readiness; your coach adjusts the plan."
      },
      {
        title: "Specificity of skill",
        citation: "Schmidt & Lee, 2019",
        body: "Skill transfer between sports is small. Generalist coaches can't substitute for someone who lives the discipline. Our marketplace is built on this fact."
      },
      {
        title: "Autoregulation via RPE",
        citation: "Helms et al., 2016",
        body: "RPE-based load selection produces equal hypertrophy to percentage-based work with better adherence and lower injury rate. Every program has an RPE check-in."
      }
    ],
    quote:
      "A generic coach will get you fit. A specialist will get you where you actually want to go.",
    quoteAuthor: "Diego Almeida, sub-2:25 marathoner & FitConnect coach",
    stats: {
      interviewed: "Coaches interviewed in 2026",
      accepted: "Coaches accepted",
      acceptanceRate: "Acceptance rate"
    },
    auditNote: "Audit of these figures · DATA REQUIRED"
  },
  methodologyPillars: [
    {
      title: "Specialist, not generalist",
      subtitle: "Coaches that live and breathe one sport",
      body: "Generic plans plateau at week eight. Our coaches each commit to one or two disciplines, which means programming that knows the difference between a Vinyasa flow and a Bikram class, an Olympic squat and a powerlifting squat, an outdoor lead and a sport project.",
      metricLabel: "Avg coach experience",
      metricValue: "NOT_VERIFIED",
      citation: "FitConnect coach marketplace. Roster totals stay unpublished until production data is live."
    },
    {
      title: "Recovery-aware programming",
      subtitle: "HRV + sleep guide every session",
      body: "Your dashboard reads heart-rate variability, resting heart rate and sleep stages from Apple Watch, Garmin or Whoop. A green / amber / red Readiness signal travels straight to your coach, so a hard day on a low-HRV morning becomes a recovery day on yours.",
      metricLabel: "Injury rate vs. control",
      metricValue: "NOT_VERIFIED",
      citation: "DATA REQUIRED"
    },
    {
      title: "Real verification, not vibes",
      subtitle: "Certifications validated, not self-reported",
      body: "Every certificate is checked against the issuing body. Every coach interviews with a senior FitConnect coach for 30 minutes. A government ID is on file. Applicant rejection rate · NOT_VERIFIED. The badge means something.",
      metricLabel: "Application rejection rate",
      metricValue: "NOT_VERIFIED",
      citation: "DATA REQUIRED"
    },
    {
      title: "Progression you can see",
      subtitle: "The athlete dashboard tells the truth",
      body: "Pace, power, HRV, RPE, sleep, body composition, mood — one place. Charts auto-redraw when a coach updates your plan, so you can see whether the plan is producing the result it promised.",
      metricLabel: "Goals hit on time",
      metricValue: "NOT_VERIFIED",
      citation: "DATA REQUIRED"
    },
    {
      title: "Free intro, always",
      subtitle: "Never pay before you've talked to a human",
      body: "A free intro on every profile is NOT_VERIFIED. You meet the human you'd be working with, walk through your goals, and feel the chemistry — before a single euro changes hands.",
      metricLabel: "Athletes who switch in 30 days",
      metricValue: "NOT_VERIFIED",
      citation: "DATA REQUIRED"
    },
    {
      title: "Multi-sport, one identity",
      subtitle: "Train Vinyasa Monday, BJJ Wednesday, intervals Saturday",
      body: "Most platforms force athletes into one box. FitConnect models you as one athlete training many disciplines. The recovery score takes everything into account — including the rest day you don't take.",
      metricLabel: "Multi-sport users",
      metricValue: "NOT_VERIFIED",
      citation: "DATA REQUIRED"
    }
  ],
  meta: {
    title: "FitConnect — Elite OS",
    description:
      "Elite human performance operating system for athletes and coaches. Readiness, training load, booking, and session intelligence. Android and web. LOCAL_DEMO until production credentials are configured.",
    ogTitle: "FitConnect — Elite OS",
    ogDescription:
      "One operating system for athletes and coaches: readiness, telemetry preview, and coaching on Elite Surface.",
    twitterDescription:
      "Elite OS for athletes and coaches. Readiness, training load, and coaching on one surface. LOCAL_DEMO until production is configured."
  },
  demoWidgets: {
    readiness: {
      label: "Readiness",
      sleep: "Sleep",
      hrv: "HRV",
      verdict: "Verdict",
      sleepBase: "NOT_CONNECTED",
      sleepTarget: "NOT_CONNECTED",
      hrvBase: "NOT_CONNECTED",
      hrvTarget: "NOT_CONNECTED",
      verdictBase: "SAMPLE",
      verdictTarget: "not a live measurement",
      syncLine: "SAMPLE · not a live measurement · no wearable is connected"
    },
    match: {
      header: "Coach finder · 60 seconds",
      subheader: "3 questions · result",
      stepOf: "Step {n} of 3",
      picked: "Picked",
      foundMatch: "We found your match",
      coachName: "Tomás Aguiar",
      coachMeta: "S&C · Lisbon · €55 / h",
      coachBio:
        "Programs around your readiness. Intro call availability is NOT_VERIFIED.",
      tagStrength: "Strength match",
      tagAm: "AM availability",
      moreMatches: "Plus 2 more matches in your inbox.",
      q1: "What's your sport?",
      q2: "What's the goal?",
      q3: "When can you train?",
      optYoga: "Yoga",
      optStrength: "Strength",
      optSurf: "Surf",
      optBuildStrength: "Build strength",
      optLoseWeight: "Lose weight",
      optTrainEvent: "Train for an event",
      optWeekdayAm: "Weekday mornings",
      optWeekdayPm: "Weekday evenings",
      optWeekends: "Weekends only"
    },
    coachFlip: {
      header: "Coach card",
      flipHint: "Flip every 3.6s",
      coachName: "Tomás Aguiar",
      coachMeta: "Strength & conditioning · Lisbon",
      reviews: "· reviews NOT_VERIFIED",
      quote:
        "I program around your readiness. If your sleep is broken, I'll change the session before 7am.",
      chipAthletes: "athletes NOT_VERIFIED",
      chipYears: "11 years",
      chipRate: "€55 / h",
      backTitle: "Certifications & programs",
      cert1Title: "NSCA · CSCS",
      cert1Body: "Issued 2017 · validated · in good standing",
      cert2Title: "FMS Level 2",
      cert2Body: "Movement screen · 2021",
      programTitle: "Signature program",
      programBody: "Strong by Spring · 12 weeks · joined NOT_VERIFIED",
      sessionTitle: "Sample session",
      sessionBody: "42-min lower body block · screen share + cues"
    }
  },
  insights: {
    kicker: "WEB APP · LOCAL_DEMO · IndexedDB not present · production ≠ these charts",
    openCta: "Load dashboards",
    panelLoad: "Load",
    panelProgression: "Progression",
    panelSleep: "Sleep",
    panelHistory: "History",
    panelCompare: "Compare",
    panelNotes: "Notes",
    titleLoad: "LOAD AND RECOVERY · 12 WEEKS",
    titleProgression: "PROGRESSION AND DISTRIBUTION",
    titleSleep: "SLEEP AND HRV · 90 DAYS",
    titleHistory: "FULL HISTORY",
    titleCompare: "PERIOD COMPARE",
    titleNotes: "SETTINGS · WEB",
    loadHeading: "Acute vs chronic",
    loadSummary:
      "In the 12-week LOCAL_DEMO series, chronic load rises from 42 to 56. Acute oscillates 38–61. Week 10 is the acute peak (61) with recovery 54: high ACWR, not a PR to celebrate.",
    ctlLegend: "CTL chronic",
    atlLegend: "ATL acute",
    recoveryHeading: "Recovery · sleep",
    recoveryScore: "64",
    recoveryHint: "SCORE · PHONE HRV UNREAD",
    recoveryBody: "Overlap: nights < 6.2h coincide with ATL > 55 in weeks 4, 7 and 10.",
    progHeading: "Estimated 1RM · Back squat",
    exerciseLabel: "EXERCISE",
    squat: "Back squat",
    bench: "Bench press",
    deadlift: "Deadlift",
    squatSummary:
      "Back squat LOCAL_DEMO: estimated 1RM 112 → 124 kg in 16 weeks. Weekly volume 8.4 t at peak. Frequency 2.1 sessions/week.",
    benchSummary:
      "Bench press LOCAL_DEMO: estimated 1RM 78 → 86 kg in 16 weeks. Weekly volume 4.1 t at peak. Frequency 1.8 sessions/week.",
    deadliftSummary:
      "Deadlift LOCAL_DEMO: estimated 1RM 140 → 152 kg in 16 weeks. Weekly volume 9.6 t at peak. Frequency 1.4 sessions/week.",
    oneRmLegend: "Estimated 1RM",
    distHeading: "Distribution (4 weeks)",
    distSummary: "Strength 46%, cardio NOT_VERIFIED, mobility 16%. Push vs pull 1.4:1 (imbalance flagged).",
    strength: "Strength",
    cardio: "Cardio",
    mobility: "Mobility",
    sleepHeading: "Trend",
    sleepSummary:
      "Morning HRV LOCAL_DEMO: median 48 ms. Sleep blocks < 6h on days 12–14 precede two RPE 8 sessions. Illustrative correlation, not a published p-value.",
    hrvLegend: "HRV ms",
    historyCaption: "LOCAL_DEMO sessions. Keyboard: tab through rows. CSV writes a real file in this browser.",
    sportFilter: "SPORT",
    allSports: "All",
    sortDate: "Sort by date",
    exportCsv: "Export CSV",
    colDate: "Date",
    colSport: "Sport",
    colDuration: "Duration",
    colOrigin: "Origin",
    colTss: "TSS",
    compareA: "A · 14 Jul – 10 Aug",
    compareB: "B · 11 Aug – 7 Sep",
    sessionsLabel: "SESSIONS",
    compareABody: "Volume 4.2 h · mean TSS 61 · sleep 6.8 h",
    compareBBody: "Volume 5.1 h · mean TSS 54 · sleep 7.1 h (easier, more frequent)",
    compareNote: "Side by side for the large screen. The phone does not have this view.",
    notesBody1:
      "Appearance: dark by default. Respects prefers-color-scheme and prefers-reduced-motion.",
    notesBody2: "Honeycomb: static at 3% on brand surfaces. Off under reduced-motion.",
    notesBody3: "Source of truth: IndexedDB (ADR-002 target). Today: none. Do not use localStorage as SoT.",
    notesBody4: "Logout on this surface does not end the training session on the phone.",
    bannerWatch: "Session running on the watch",
    bannerWeb: "You own this session in this browser",
    bannerMeta: "Easy run · 00:18:42 · owner SM-R860",
    transfer: "Transfer to this browser",
    ownerNote: "Does not start a second session (ADR-002).",
    ownerNoteDone: "Watch becomes spectator after ACK. No second session.",
    loading: "Loading cache…",
    emptyLoad: "Not enough history for CTL/ATL. You need 42 days of sessions with TSS. Nothing is shown as zero.",
    emptyProgression: "No sets for this exercise. Add a strength session on the phone.",
    emptySleep: "Sleep wearable not linked. Health Connect does not read history in this build.",
    emptyHistory: "Zero sessions. CSV exports the header only.",
    emptyCompare: "Pick two ranges with at least one session each.",
    errorLoad: "Failed to read the series (5xx).",
    errorProgression: "Could not compute 1RM (fewer than 3 valid sessions).",
    errorHistory: "List unavailable (timeout). Retry without duplicating the active session.",
    errorCompare: "Could not cross the intervals.",
    retry: "Try again",
    offlineLoad: "Offline. Last cache: timestamp unknown (no IndexedDB). UI does not wait for the network.",
    offlineProgression: "Offline. Progression uses the last cached series when IndexedDB exists.",
    offlineSleep: "Offline. 90-day series unavailable without local cache.",
    offlineHistory: "Showing cache. Timestamp: unknown.",
    offlineCompare: "Compare needs local cache (pending).",
    qaLabel: "QA STATES",
    qaDefault: "Default",
    qaLoading: "Loading",
    qaEmpty: "Empty",
    qaError: "Error",
    qaOffline: "Offline",
    localDemo: "LOCAL_DEMO"
  },
  zenith: {
    viewAll: "View all",
    edit: "Edit",
    manage: "Manage",
    newBadge: "New",
    feedTitle: "Feed",
    stories: "Stories",
    addStory: "Add story",
    you: "You",
    community: "Community",
    notifications: "Notifications",
    composerCta: "Share a PR, check-in or race report…",
    nextAction: "Your next action",
    nextActionEmpty: "No session queued — open TRAIN to plan today.",
    startWorkout: "Start workout",
    openTrain: "Open TRAIN",
    mapSearch: "Search spots, cities, routes",
    filters: "Filters",
    allSports: "All sports",
    all: "All",
    nearMe: "Near me",
    mapView: "Map",
    listView: "List",
    spotKind: "Spot type",
    skillLevel: "Skill level",
    discipline: "Discipline",
    closeFilters: "Done",
    trainTitle: "Train",
    selectedSport: "Selected sport",
    changeSport: "Change sport",
    todaysWorkout: "Today's workout",
    readiness: "Readiness",
    recovery: "Recovery",
    progress: "Progress",
    thisWeek: "This week",
    workouts: "workouts",
    bestSpotToday: "Best spot today",
    sessionOptions: "Session options",
    exploreMap: "Explore the map",
    connectSource: "Connect a source",
    ascendTitle: "Ascend",
    ascendSubtitle: "Intelligence",
    atAGlance: "At a glance",
    sleep: "Sleep",
    load: "Load",
    aiInsight: "AI insight",
    viewRecommendation: "View recommendation",
    nutrition: "Nutrition",
    viewNutrition: "View nutrition",
    protein: "Protein",
    carbs: "Carbs",
    fat: "Fat",
    achievements: "Achievements",
    connectedDevices: "Connected devices",
    noDevices: "No wearable connected yet.",
    hrv: "HRV",
    restingHr: "Resting HR",
    spo2: "SpO₂",
    skinTemp: "Skin temp",
    achievementsEmpty: "Complete a session in TRAIN to earn your first badge.",
    insightEmpty: "No insight yet — it appears once TRAIN has a session and a data source.",
    logged: "logged",
    estimateTarget: "estimated target",
    todayOverline: "Today",
    todayContext: "How you are · what to do · what changed",
    discoverMenu: "Discover",
    openDiscovery: "Open discovery menu",
    closeDiscovery: "Close menu",
    profileIdentity: "Profile / identity",
    discoverSection: "Discover",
    socialSection: "Social",
    performanceSection: "Performance",
    otherSection: "Other",
    profileHint: "Identity and connections",
    findSpecialist: "Find a specialist",
    findSpecialistHint: "Physio, nutrition, performance",
    findCoachHint: "Search coaches by sport and focus",
    sportsCatalog: "Sports",
    sportsCatalogHint: "Sport catalog",
    programsHint: "Enrollment and plans",
    nearby: "Nearby",
    nearbyHint: "Map and local specialists",
    communityHint: "People and posts around you",
    following: "Following",
    followingHint: "Athletes and coaches you follow",
    saved: "Saved",
    savedHint: "Saved posts and programs",
    notificationsHint: "Alerts and mentions",
    trainingHistory: "Training history",
    trainingHistoryHint: "Past sessions and load",
    records: "Records",
    recordsHint: "Personal bests",
    goals: "Goals",
    goalsHint: "Active objectives",
    achievementsHint: "Unlocked milestones",
    help: "Help",
    helpHint: "Support and guides",
    activityCenter: "Activity center",
    alerts: "Alerts",
    coachMessages: "Coach messages",
    noAlerts: "No alerts yet. Push delivery needs production credentials when available.",
    noCoachMessages: "No coach messages. Messages appear when your coach sends inbox items.",
    notificationsSubtitle: "Push · coach messages · deep links",
    nutritionSnapshotNote: "Diary lives under Nutrition, not this hub.",
    programsAction: "Programs"
  },
  coachUpgrade: {
    becomeCoach: "Become a Coach",
    coachNotActive: "Coach not activated",
    coachPitch: "Want to coach others? Coach is a premium capability on this same account — no second login.",
    youAreAthlete: "You are an Athlete by default. Your Athlete experience never changes.",
    whyCoachTitle: "Why Coach?",
    whyCoachBody: "Guide the athletes who invite you, see only the data they consent to share, and run sessions, programs and payments in one place.",
    featureStudents: "Students & invitations",
    featureMonitoring: "Consent-based monitoring",
    featureTraining: "Training management",
    featureStats: "Statistics on real data only",
    featurePayments: "Payments & payouts",
    planTitle: "Coach plan",
    billingNotConfigured: "Coach billing is not configured in this environment. Nothing can be charged and Coach cannot be activated here.",
    continueToCheckout: "Continue to checkout",
    checkoutPending: "Payment received — Coach activates as soon as the payment provider confirms it.",
    coachActive: "Coach is active",
    openCoachDashboard: "Open Coach dashboard",
    coachEnded: "Your Coach plan has ended. Athlete features are unaffected.",
    coachPaymentPending: "Your Coach payment is pending. Update your payment method to keep Coach active.",
    priceAtCheckout: "Price shown at checkout",
    backToProfile: "Back to profile"
  },
  spot: enSpot,
  spotSport: enSpotSport,
  spotSurface: enSpotSurface
};
