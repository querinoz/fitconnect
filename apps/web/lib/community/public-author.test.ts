import { describe, expect, it } from "vitest";
import {
  isEmailLike,
  publicCommunityAuthorName,
  publicCommunityAvatar
} from "./public-author";

describe("public community author", () => {
  it("treats mailbox strings as emails", () => {
    expect(isEmailLike("athlete@example.com")).toBe(true);
    expect(isEmailLike("Athlete")).toBe(false);
  });

  it("never publishes an email as the author name", () => {
    expect(
      publicCommunityAuthorName({
        requestedName: "athlete@example.com",
        profileName: "coach@example.com"
      })
    ).toBe("Athlete");
    expect(
      publicCommunityAuthorName({
        requestedName: "athlete@example.com",
        demo: true
      })
    ).toBe("You");
  });

  it("keeps a non-email profile or requested name", () => {
    expect(
      publicCommunityAuthorName({
        requestedName: "athlete@example.com",
        profileName: "Alex Rivera"
      })
    ).toBe("Alex Rivera");
    expect(publicCommunityAuthorName({ requestedName: "Alex Rivera" })).toBe("Alex Rivera");
  });

  it("drops stock pravatar faces and keeps a local avatar path", () => {
    expect(publicCommunityAvatar("https://i.pravatar.cc/200?img=8")).toBe("");
    expect(publicCommunityAvatar("https://i.pravatar.cc/120?img=45")).toBe("");
    expect(publicCommunityAvatar("/a.png")).toBe("/a.png");
    expect(publicCommunityAvatar("")).toBe("");
  });
});
