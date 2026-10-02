export type PostHogEvent =
  | "landing_view"
  | "demo_open"
  | "discover_view"
  | "coach_profile"
  | "book_intro"
  | "signup"
  /** Athlete-first identity: every signup is an athlete signup (no role property). */
  | "athlete_signup"
  | "coach_upgrade_started"
  | "coach_plan_viewed"
  | "coach_subscription_started"
  | "coach_activated"
  | "email_capture"
  | "session_start"
  | "readiness_view"
  | "wearable_connect"
  | "community_map_view"
  | "strava_connect"
  | "ios_page_view"
  | "ios_install_click"
  | "ios_qr_view"
  | "ios_copy_link"
  | "ios_testflight_click";

declare global {
  interface Window {
    posthog?: {
      capture: (event: string, props?: Record<string, unknown>) => void;
      identify: (id: string, props?: Record<string, unknown>) => void;
    };
  }
}

let initialized = false;

function configured(value: string | undefined): value is string {
  return Boolean(value && !value.includes("PASTE_") && !value.includes("your-"));
}

export function initPostHog() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
  if (!configured(key) || typeof window === "undefined" || initialized) return;

  void import("posthog-js").then(({ default: posthog }) => {
    posthog.init(key, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://app.posthog.com",
      capture_pageview: false,
      persistence: "localStorage"
    });
    window.posthog = posthog;
    initialized = true;
  });
}

export function trackEvent(event: PostHogEvent, properties?: Record<string, unknown>) {
  if (typeof window !== "undefined" && window.posthog) {
    window.posthog.capture(event, properties);
    return;
  }
  if (process.env.NODE_ENV === "development") {
    console.debug("[posthog]", event, properties);
  }
}

export function identifyUser(id: string, properties?: Record<string, unknown>) {
  if (typeof window !== "undefined" && window.posthog) {
    window.posthog.identify(id, properties);
  }
}
