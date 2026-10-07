import { describe, expect, it } from "vitest";
import {
  buildContentSecurityPolicy,
  firebaseAuthOrigin
} from "./content-security-policy.mjs";

function env(partial: Record<string, string | undefined>): NodeJS.ProcessEnv {
  return partial as NodeJS.ProcessEnv;
}

function directive(csp: string, name: string): string[] {
  const entry = csp
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name} `));
  return entry ? entry.split(/\s+/).slice(1) : [];
}

const LEGACY_POLICY =
  "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https: blob:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https: wss:; worker-src 'self' blob:; child-src 'self' blob:; frame-src 'self' https://www.google.com https://www.gstatic.com https://www.recaptcha.net; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";

describe("content security policy", () => {
  it("allows the Firebase auth domain in frame-src and child-src for Google popup sign-in", () => {
    const csp = buildContentSecurityPolicy(
      env({ NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "fitconnect-test.firebaseapp.com" })
    );
    expect(directive(csp, "frame-src")).toContain("https://fitconnect-test.firebaseapp.com");
    expect(directive(csp, "child-src")).toContain("https://fitconnect-test.firebaseapp.com");
  });

  it("keeps Firebase REST endpoints reachable through connect-src", () => {
    const csp = buildContentSecurityPolicy(
      env({ NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "fitconnect-test.firebaseapp.com" })
    );
    expect(directive(csp, "connect-src")).toEqual(["'self'", "https:", "wss:"]);
  });

  it("does not loosen any other directive", () => {
    const csp = buildContentSecurityPolicy(
      env({ NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "fitconnect-test.firebaseapp.com" })
    );
    expect(directive(csp, "frame-ancestors")).toEqual(["'none'"]);
    expect(directive(csp, "default-src")).toEqual(["'self'"]);
    expect(directive(csp, "base-uri")).toEqual(["'self'"]);
    expect(directive(csp, "form-action")).toEqual(["'self'"]);
    expect(directive(csp, "frame-src")).not.toContain("https:");
    expect(directive(csp, "frame-src")).not.toContain("*");
  });

  it("is unchanged from the previous policy when the auth domain is unset", () => {
    expect(buildContentSecurityPolicy(env({}))).toBe(LEGACY_POLICY);
  });

  it("normalises a scheme or trailing slash and rejects values that are not hostnames", () => {
    expect(firebaseAuthOrigin(env({ NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "https://Auth.Example.com/" }))).toBe(
      "https://auth.example.com"
    );
    expect(
      firebaseAuthOrigin(env({ NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "evil.com; script-src *" }))
    ).toBeNull();
    expect(firebaseAuthOrigin(env({ NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "http://plain.example.com" }))).toBeNull();
    expect(firebaseAuthOrigin(env({ NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "  " }))).toBeNull();
    expect(buildContentSecurityPolicy(env({ NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "evil.com; script-src *" }))).toBe(
      LEGACY_POLICY
    );
  });
});