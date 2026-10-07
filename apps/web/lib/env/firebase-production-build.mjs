/**
 * Vercel Production inlines NEXT_PUBLIC_* at build time.
 * A production build with no Firebase web config ships an app that cannot log in.
 * Name the missing keys. Never echo values, and never substitute demo config.
 */

export const REQUIRED_FIREBASE_PUBLIC_KEYS = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID"
];

export function isProductionVercelBuild(env = process.env) {
  return env.VERCEL_ENV === "production";
}

function isPresentPublicValue(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.includes("PASTE_") || trimmed.includes("your-") || trimmed.includes("YOUR_")) {
    return false;
  }
  return true;
}

export function missingFirebasePublicKeys(env = process.env) {
  return REQUIRED_FIREBASE_PUBLIC_KEYS.filter((key) => !isPresentPublicValue(env[key]));
}

export function firebaseProductionBuildError(env = process.env) {
  if (!isProductionVercelBuild(env)) return null;
  const missing = missingFirebasePublicKeys(env);
  if (missing.length === 0) return null;
  return [
    "Production build refused: Firebase public web config is missing.",
    "Vercel Production inlines NEXT_PUBLIC_FIREBASE_* at build time. Without these keys, login cannot work:",
    ...missing.map((key) => `- ${key}`),
    "HUMAN_DECISION_REQUIRED: set the missing keys on the Vercel Production environment.",
    "No fallback or demo values are accepted."
  ].join("\n");
}

export function assertFirebasePublicConfigForProductionBuild(env = process.env) {
  const message = firebaseProductionBuildError(env);
  if (message) {
    throw new Error(message);
  }
}
