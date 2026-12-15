import { describe, expect, it } from "vitest";
import { parseFaqs } from "./faqs";

describe("parseFaqs", () => {
  it("keeps well-formed items in order", () => {
    const out = parseFaqs({ faqs: [{ id: 2, question: "A?", answer: "Yes", category: "Food" }, { id: 1, question: "B?", answer: "No", category: "" }] });
    expect(out.map((f) => f.id)).toEqual([2, 1]);
  });
  it("drops malformed or empty items and tolerates junk", () => {
    expect(parseFaqs({ faqs: [{ id: "x", question: "A?", answer: "Yes" }, { id: 3, question: " ", answer: "Yes" }, null, { id: 4, question: "Q", answer: "A" }] }).map((f) => f.id)).toEqual([4]);
    expect(parseFaqs(null)).toEqual([]);
    expect(parseFaqs({ faqs: "nope" })).toEqual([]);
  });
});
