import { describe, expect, it } from "vitest";
import { parseFeed, reviewInitials, reviewWhen } from "./reviews";

describe("review feed", () => {
  it("stays hidden unless the backend says it is enabled", () => {
    expect(parseFeed(null).enabled).toBe(false);
    expect(parseFeed({ enabled: false, reviews: [{ rating: 5, headline: "x", reflections: "", name: "A B.", createdAt: null }] }).reviews).toEqual([]);
    expect(parseFeed({ enabled: true }).enabled).toBe(false); // no list: fail safe
  });

  it("keeps valid reviews, clamps ratings and drops malformed entries", () => {
    const feed = parseFeed({
      enabled: true,
      reviews: [
        { rating: 9, headline: "Great", reflections: "Lovely", name: "Sarah K.", createdAt: "2026-12-01T10:00:00.000Z" },
        { rating: 4 } as never,
        null as never,
      ],
      summary: { count: 1, average: 4.5 },
    });
    expect(feed.enabled).toBe(true);
    expect(feed.reviews).toHaveLength(1);
    expect(feed.reviews[0]?.rating).toBe(5);
    expect(feed.summary).toEqual({ count: 1, average: 4.5 });
  });

  it("is enabled with an empty list when nothing is approved yet", () => {
    expect(parseFeed({ enabled: true, reviews: [], summary: { count: 0, average: 0 } })).toEqual({ enabled: true, reviews: [], summary: { count: 0, average: 0 } });
  });

  it("builds initials and month labels", () => {
    expect(reviewInitials("Sarah K.")).toBe("SK");
    expect(reviewInitials("Prince")).toBe("P");
    expect(reviewInitials("")).toBe("?");
    expect(reviewWhen("2026-12-14T09:30:00.000Z")).toBe("Dec 2026");
    expect(reviewWhen(null)).toBe("");
    expect(reviewWhen("bad")).toBe("");
  });
});
