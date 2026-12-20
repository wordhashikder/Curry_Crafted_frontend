import { describe, expect, it } from "vitest";
import { ALLERGEN_LONG, ALLERGEN_SHORT } from "./allergen-copy";

describe("allergen wording", () => {
  it("keeps the client's approved short version", () => {
    expect(ALLERGEN_SHORT).toBe("Allergens clearly listed on every dish. Please check before ordering — our kitchen handles all major allergens.");
  });

  it("keeps the client's approved long version", () => {
    expect(ALLERGEN_LONG).toBe(
      "Allergen information is listed on every pack. Our kitchen handles all major allergens, so we cannot guarantee any dish is completely free from them. If you have a food allergy or intolerance, please contact us before ordering.",
    );
  });
});
