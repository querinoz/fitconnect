/**
 * Content-Security-Policy for every route (applied in next.config.mjs).
 *
 * Firebase Auth signInWithPopup loads a hidden iframe from the configured
 * auth domain (https://<NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN>/__/auth/iframe) to
 * receive the popup result. If frame-src blocks that origin, the popup
 * result never reaches the page and Firebase reports auth/popup-closed-by-user
 * ("Sign-in was cancelled."). The auth domain is derived from env only; no
 * project is hardcoded here. Firebase REST calls (identitytoolkit,
 * securetoken, the auth domain) are already covered by connect-src https:.
 */

const HOSTNAME_PATTERN = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

/**
 * Returns the https origin of the Firebase Auth domain, or null when the
 * value is unset or is not a plain hostname (never injects arbitrary text
 * into the CSP header).
 */
export function firebaseAuthOrigin(env = process.env) {
  const raw = env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  if (typeof raw !== "string") return null;
  const host = raw
    .trim()
    .toLowerCase()
    .replace(/^https:\/\//, "")
    .replace(/\/+$/, "");
  if (!HOSTNAME_PATTERN.test(host)) return null;
  return `https://${host}`;
}

export function buildContentSecurityPolicy(env = process.env) {
  const authOrigin = firebaseAuthOrigin(env);
  const authFrame = authOrigin ? [authOrigin] : [];
  const directives = [
    ["default-src", "'self'"],
    ["script-src", "'self'", "'unsafe-inline'", "'unsafe-eval'", "https:", "blob:"],
    ["style-src", "'self'", "'unsafe-inline'", "https:"],
    ["img-src", "'self'", "data:", "blob:", "https:"],
    ["font-src", "'self'", "data:", "https:"],
    ["connect-src", "'self'", "https:", "wss:"],
    ["worker-src", "'self'", "blob:"],
    ["child-src", "'self'", "blob:", ...authFrame],
    [
      "frame-src",
      "'self'",
      "https://www.google.com",
      "https://www.gstatic.com",
      "https://www.recaptcha.net",
      ...authFrame
    ],
    ["frame-ancestors", "'none'"],
    ["base-uri", "'self'"],
    ["form-action", "'self'"]
  ];
  return directives.map((parts) => parts.join(" ")).join("; ");
}