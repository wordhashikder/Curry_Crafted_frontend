import { describe, expect, it } from "vitest";
import { parseInline, parseRichText, richTextToPlain, safeHref } from "./rich-text";

describe("safeHref", () => {
  it("allows https, mailto, tel and same-site paths only", () => {
    expect(safeHref("https://example.com/a")).toBe("https://example.com/a");
    expect(safeHref("mailto:hello@example.com")).toBe("mailto:hello@example.com");
    expect(safeHref("/allergens")).toBe("/allergens");
    for (const bad of ["javascript:alert(1)", "data:text/html,x", "http://insecure.test", "//evil.test", "JaVaScRiPt:1", ""]) expect(safeHref(bad)).toBeNull();
  });
});

describe("parseInline", () => {
  it("reads bold, italic and links, and leaves stray asterisks alone", () => {
    expect(parseInline("a **wheat** b")).toEqual([{ type: "text", text: "a " }, { type: "strong", children: [{ type: "text", text: "wheat" }] }, { type: "text", text: " b" }]);
    expect(parseInline("*soft*")).toEqual([{ type: "em", children: [{ type: "text", text: "soft" }] }]);
    expect(parseInline("5 * 2 * 3")).toEqual([{ type: "text", text: "5 * 2 * 3" }]);
    expect(parseInline("[us](/contact)")).toEqual([{ type: "link", href: "/contact", children: [{ type: "text", text: "us" }] }]);
  });
  it("keeps the words of an unsafe link but drops its address", () => {
    expect(parseInline("[click](javascript:alert(1))")).not.toContainEqual(expect.objectContaining({ type: "link" }));
    expect(richTextToPlain("[click](javascript:alert(1))")).toContain("click");
  });
  it("never turns markup into HTML: angle brackets stay text", () => {
    expect(parseInline("<script>alert(1)</script>")).toEqual([{ type: "text", text: "<script>alert(1)</script>" }]);
  });
});

describe("parseRichText", () => {
  it("reads headings, lists and paragraphs", () => {
    const blocks = parseRichText("## Heading\n\nFirst line\nsecond line\n\n- one\n- two\n\n1. a\n2. b\n\n### Small");
    expect(blocks.map((b) => b.type)).toEqual(["h2", "p", "ul", "ol", "h3"]);
    expect(blocks[1]).toEqual({ type: "p", children: [{ type: "text", text: "First line" }, { type: "br" }, { type: "text", text: "second line" }] });
    expect(blocks[2]).toMatchObject({ items: [[{ text: "one" }], [{ text: "two" }]] });
  });
  it("reads old plain-text answers exactly as before", () => {
    expect(richTextToPlain("Order by 2pm.\nWe deliver Tuesday to Saturday.")).toBe("Order by 2pm. We deliver Tuesday to Saturday.");
    expect(parseRichText("")).toEqual([]);
    expect(parseRichText(null)).toEqual([]);
  });
});
