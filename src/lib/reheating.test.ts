import { describe, expect, it } from "vitest";
import { STANDARD_REHEATING, parseReheating } from "./reheating";

const steps = [
  `Important: ${STANDARD_REHEATING.important}`,
  ...STANDARD_REHEATING.methods.map((m) => `${m.label}: ${m.text}`),
];

describe("parseReheating", () => {
  it("reads the standard steps back into the note and the three methods", () => {
    expect(parseReheating(steps)).toEqual(STANDARD_REHEATING);
  });

  it("leaves any other kind of instructions alone", () => {
    expect(parseReheating(["Microwave (800W): pierce the film and heat for 2 minutes.", "Check the food is piping hot throughout before serving."])).toBeNull();
    expect(parseReheating(["Cook from frozen — there is no need to defrost.", "Oven: bake at 180°C fan."])).toBeNull();
    expect(parseReheating([])).toBeNull();
  });

  it("does not treat a note with no methods, or an unknown method, as the standard layout", () => {
    expect(parseReheating(["Important: Heat until hot."])).toBeNull();
    expect(parseReheating(["Important: Heat until hot.", "Grill: Place under a grill."])).toBeNull();
  });
});
