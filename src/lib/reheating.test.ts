import { describe, expect, it } from "vitest";
import { STANDARD_REHEATING, parseReheating } from "./reheating";

const steps = [
  `Important: ${STANDARD_REHEATING.important}`,
  ...STANDARD_REHEATING.methods.map((m) => `${m.label}: ${m.text}`),
];

describe("parseReheating", () => {
  it("reads the standard steps back into the food-safety note and the microwave and pan methods", () => {
    expect(parseReheating(steps)).toEqual(STANDARD_REHEATING);
  });

  it("leaves any other kind of instructions alone", () => {
    expect(parseReheating(["Follow the heating instructions on the pack."])).toBeNull();
    expect(parseReheating(["Reheat briefly in a dry pan or in the microwave."])).toBeNull();
    expect(parseReheating(["Cook from frozen — there is no need to defrost.", "Oven: bake at 180°C fan."])).toBeNull();
    expect(parseReheating([])).toBeNull();
  });

  it("does not treat a note with no methods, or an unknown method, as the standard layout", () => {
    expect(parseReheating(["Important: Heat until hot."])).toBeNull();
    expect(parseReheating(["Important: Heat until hot.", "Grill: Place under a grill."])).toBeNull();
  });

  it("keeps the agreed wording: 75°C, stir halfway, stand, one reheat only", () => {
    expect(STANDARD_REHEATING.important).toMatch(/75°C/);
    expect(STANDARD_REHEATING.important).toMatch(/stirring halfway/);
    expect(STANDARD_REHEATING.important).toMatch(/stand/);
    expect(STANDARD_REHEATING.important).toMatch(/do not reheat more than once/);
    expect(STANDARD_REHEATING.methods.map((m) => m.label)).toEqual(["Microwave", "Pan"]);
  });
});
