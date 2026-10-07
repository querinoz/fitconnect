import { describe, expect, it } from "vitest";
import {
  firebaseProductionBuildError,
  missingFirebasePublicKeys
} from "./firebase-production-build.mjs";

function env(partial: Record<string, string | undefined>): NodeJS.ProcessEnv {
  return partial as NodeJS.ProcessEnv;
}

const complete = env({
  VERCEL_ENV: "production",
  NEXT_PUBLIC_FIREBASE_API_KEY: "AIzaSyTest",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "fitconnect.firebaseapp.com",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "fitconnect",
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: "fitconnect.appspot.com",
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "123",
  NEXT_PUBLIC_FIREBASE_APP_ID: "1:123:web:abc"
});

describe("firebase production build gate", () => {
  it("does not run outside a Vercel production build", () => {
    expect(firebaseProductionBuildError(env({ NODE_ENV: "production" }))).toBeNull();
    expect(firebaseProductionBuildError(env({ VERCEL_ENV: "preview" }))).toBeNull();
  });

  it("names missing public keys and does not echo values", () => {
    const secret = "super-secret-value-should-not-appear";
    const message = firebaseProductionBuildError(
      env({
        VERCEL_ENV: "production",
        NEXT_PUBLIC_FIREBASE_API_KEY: secret
      })
    );
    expect(message).toContain("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN");
    expect(message).toContain("NEXT_PUBLIC_FIREBASE_PROJECT_ID");
    expect(message).toContain("NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET");
    expect(message).toContain("NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID");
    expect(message).toContain("NEXT_PUBLIC_FIREBASE_APP_ID");
    expect(message).toContain("HUMAN_DECISION_REQUIRED");
    expect(message).not.toContain(secret);
    expect(missingFirebasePublicKeys(env({ NEXT_PUBLIC_FIREBASE_API_KEY: "your-api-key" }))).toContain(
      "NEXT_PUBLIC_FIREBASE_API_KEY"
    );
  });

  it("accepts a complete public config", () => {
    expect(firebaseProductionBuildError(complete)).toBeNull();
  });
});
