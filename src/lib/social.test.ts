import { describe, expect, it } from "vitest";
import { visibleSocialLinks } from "./social";

describe("visibleSocialLinks", () => {
  it("shows only configured links, in a fixed order", () => {
    const links = visibleSocialLinks({ youtube: "https://www.youtube.com/@cc", facebook: "https://www.facebook.com/cc", instagram: "" });
    expect(links.map((l) => l.key)).toEqual(["facebook", "youtube"]);
    expect(links[0]).toMatchObject({ label: "Facebook", href: "https://www.facebook.com/cc" });
  });
  it("drops anything that is not a plain https address", () => {
    expect(visibleSocialLinks({ facebook: "javascript:alert(1)", instagram: "http://instagram.com/x", tiktok: "not a url", x: "https://user:pw@x.com/a" })).toEqual([]);
  });
  it("copes with missing data", () => {
    expect(visibleSocialLinks(undefined)).toEqual([]);
    expect(visibleSocialLinks(null)).toEqual([]);
    expect(visibleSocialLinks({})).toEqual([]);
  });
});
