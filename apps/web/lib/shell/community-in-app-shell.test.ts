import { describe, expect, it } from "vitest";
import { shouldRenderCommunityInAppShell } from "./community-in-app-shell";

const user = { id: "firebase-uid-1" };

describe("community app shell", () => {
  it("wraps community only for a signed-in user", () => {
    expect(shouldRenderCommunityInAppShell("/community", user)).toBe(true);
    expect(shouldRenderCommunityInAppShell("/community/clubs", user)).toBe(true);
    expect(shouldRenderCommunityInAppShell("/community", null)).toBe(false);
    expect(shouldRenderCommunityInAppShell("/pricing", user)).toBe(false);
    expect(shouldRenderCommunityInAppShell("/discover", user)).toBe(false);
    expect(shouldRenderCommunityInAppShell("/signin", user)).toBe(false);
  });
});
