import { describe, expect, it } from "vitest";
import { visibleRange } from "./types";

describe("visibleRange", () => {
  it("shows only Chilled while the Frozen range is switched off", () => {
    expect(visibleRange("both", false)).toBe("chilled");
    expect(visibleRange("chilled", false)).toBe("chilled");
  });

  it("keeps the real range once the Frozen range is on", () => {
    expect(visibleRange("both", true)).toBe("both");
    expect(visibleRange("frozen", true)).toBe("frozen");
  });
});
