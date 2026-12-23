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

describe("groupExtraFaqs", () => {
  const f = (id: number, category: string) => ({ id, question: `Q${id}`, answer: "A", category });
  it("keeps uncategorised questions together first and gives each category its own group", async () => {
    const { groupExtraFaqs } = await import("./faqs");
    const groups = groupExtraFaqs([f(1, "Catering"), f(2, ""), f(3, "catering"), f(4, "Allergies & diet")]);
    expect(groups.map((g) => [g.id, g.title, g.faqs.map((x) => x.id)])).toEqual([
      ["more", "More questions", [2]],
      ["faq-catering", "Catering", [1, 3]],
      ["faq-allergies-diet", "Allergies & diet", [4]],
    ]);
  });
});
