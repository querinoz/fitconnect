import { describe, expect, it } from "vitest";
import { serializeForInlineScript } from "./inline-script-json";

describe("serializeForInlineScript", () => {
  it("neutralises </script> and HTML comment openers", () => {
    const out = serializeForInlineScript({ name: "</script><script>alert(1)</script><!--" });
    expect(out).not.toMatch(/<\/script/i);
    expect(out).not.toContain("<!--");
    expect(out).not.toContain("<");
  });

  it("stays valid JSON that round-trips", () => {
    const v = { a: "x</script>&\u2028y", n: 1, l: ["pt"] };
    expect(JSON.parse(serializeForInlineScript(v))).toEqual(v);
  });
});
