import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LanguageProvider } from "@/lib/i18n-provider";
import { useAuthStore } from "@/lib/auth-store";

const continueSignedInSession = vi.hoisted(() => vi.fn(async () => "firebase" as const));
const setDemoSessionCookie = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams("next=/feed")
}));

vi.mock("@/lib/auth/supabase-browser-auth", () => ({
  authBackend: () => "firebase",
  signInWithMagicLink: vi.fn(),
  signInWithPassword: vi.fn(),
  signUpWithPassword: vi.fn()
}));

vi.mock("@/lib/auth/continue-signed-in", () => ({
  continueSignedInSession,
  resumeFirebaseServerSession: vi.fn(async () => false),
  signedInRedirectTarget: () => "/feed"
}));

vi.mock("@/lib/auth/demo-session", () => ({
  setDemoSessionCookie,
  clearDemoSessionCookie: vi.fn(),
  isAllowedDemoSessionId: () => false
}));

vi.mock("@/components/oauth-row", () => ({
  OAuthRow: () => <div data-testid="oauth-row" />
}));

import { AuthShell } from "@/components/auth-shell";

const athlete = {
  id: "firebase-uid-1",
  username: "athlete",
  name: "Athlete",
  email: "",
  role: "athlete" as const
};

describe("already signed in button", () => {
  beforeEach(async () => {
    continueSignedInSession.mockClear();
    setDemoSessionCookie.mockClear();
    sessionStorage.clear();
    localStorage.setItem(
      "fitconnect-auth",
      JSON.stringify({ state: { user: athlete, registered: [] }, version: 0 })
    );
    await useAuthStore.persist.rehydrate();
  });

  it("continues through the Firebase session instead of a demo cookie", async () => {
    render(
      <LanguageProvider initialLang="en">
        <AuthShell
          mode="signin"
          heading="Welcome back athlete"
          subtitle="One login"
          submitLabel="Sign in"
          switchPrompt="New here?"
          switchLabel="Create one"
          switchHref="/signup"
        />
      </LanguageProvider>
    );

    const button = await screen.findByRole("button", { name: "Go to dashboard" });
    await userEvent.click(button);

    expect(setDemoSessionCookie).not.toHaveBeenCalled();
    expect(continueSignedInSession).toHaveBeenCalledWith("firebase-uid-1", "/feed");
  });
});
