import { describe, expect, it } from "vitest";
import { safeInternalNextPath } from "@/lib/auth";
import { nextWithSearch } from "./next-path";

describe("nextWithSearch", () => {
  it("keeps the query (fc_action) and drops demo", () => {
    expect(nextWithSearch("/train", "?fc_action=start")).toBe("/train?fc_action=start");
    expect(nextWithSearch("/train", "?demo=athlete&fc_action=pause")).toBe("/train?fc_action=pause");
    expect(nextWithSearch("/feed", "")).toBe("/feed");
    expect(nextWithSearch("/feed", null)).toBe("/feed");
  });

  it("survives encode -> /signin?next= -> safeInternalNextPath", () => {
    const next = nextWithSearch("/train", "?fc_action=start&sport=martial_arts");
    const signin = new URL(`http://x/signin?next=${encodeURIComponent(next)}`);
    expect(safeInternalNextPath(signin.searchParams.get("next"))).toBe(next);
    const viaSet = new URL("http://x/signin");
    viaSet.searchParams.set("next", next);
    expect(safeInternalNextPath(viaSet.searchParams.get("next"))).toBe(next);
  });
});
