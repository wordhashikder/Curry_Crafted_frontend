import { describe, expect, it } from "vitest";
import { reviewHeading, stepLabel, stepRemaining } from "./bundle-text";

describe("bundle wording", () => {
  it("drops the Pick / Choose lead-in from step titles", () => {
    expect(stepLabel("Choose Your Curries")).toBe("Curries");
    expect(stepLabel("Choose Your Curry")).toBe("Curry");
    expect(stepLabel("Pick Your Rices")).toBe("Rices");
    expect(stepLabel("Artisan Desserts")).toBe("Artisan Desserts");
  });

  it("says what is left to choose in plain words", () => {
    expect(stepRemaining(2, "Choose Your Curries")).toBe("Choose 2 more curries.");
    expect(stepRemaining(1, "Pick Your Naan")).toBe("Choose 1 more naan.");
    expect(stepRemaining(2, "Artisan Desserts")).toBe("Choose 2 more artisan desserts.");
  });

  it("does not repeat the article in the review heading", () => {
    expect(reviewHeading("The Solo Artisan Box")).toBe("Review your Solo Artisan Box");
    expect(reviewHeading("Artisan Starter Bundle")).toBe("Review your Artisan Starter Bundle");
    expect(reviewHeading("The Family Feast")).toBe("Review your Family Feast");
  });
});
