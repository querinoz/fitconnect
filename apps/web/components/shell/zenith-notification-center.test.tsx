import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n-provider";
import { useShellStore } from "@/lib/shell/shell-store";
import { ZenithNotificationCenter } from "./zenith-notification-center";

describe("ZenithNotificationCenter", () => {
  beforeEach(() => {
    useShellStore.setState({ notificationsOpen: true });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ notifications: [] }), { status: 200 }))
    );
  });

  it("shows an empty list instead of invented alerts", async () => {
    render(
      <LanguageProvider initialLang="en">
        <ZenithNotificationCenter />
      </LanguageProvider>
    );
    expect(await screen.findByTestId("notification-center-empty")).toHaveTextContent(/no alerts yet/i);
  });
});
