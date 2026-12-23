import { describe, expect, it } from "vitest";
import { slotProblem } from "./slots";
import type { ScheduleDTO } from "./types";

const slot = (id: string, label: string, available = true) => ({ id, label, remaining: available ? 5 : 0, available });
const day = (date: string, open: boolean, slots = [slot("am", "10am - 1pm"), slot("pm", "1pm - 4pm")]) => ({
  date,
  weekday: "Fri",
  dayLabel: "26 Dec",
  longLabel: "Friday 26 December",
  cutoffLabel: "",
  open,
  slots,
});
const data = (chilled: ReturnType<typeof day>[]): ScheduleDTO => ({ chilled, collection: [], frozen: {} as ScheduleDTO["frozen"] });

describe("slotProblem", () => {
  it("accepts nothing chosen, and a bookable day or slot", () => {
    const d = data([day("2026-12-26", true)]);
    expect(slotProblem(d, { date: null, slotId: null })).toBeNull();
    expect(slotProblem(d, { date: "2026-12-26", slotId: null })).toBeNull();
    expect(slotProblem(d, { date: "2026-12-26", slotId: "am" })).toBeNull();
  });
  it("rejects a day that is no longer offered or has passed its cut-off", () => {
    expect(slotProblem(data([day("2026-12-27", true)]), { date: "2026-12-26", slotId: "am" })).toMatch(/no longer offered/);
    expect(slotProblem(data([day("2026-12-26", false)]), { date: "2026-12-26", slotId: "am" })).toMatch(/has closed/);
  });
  it("rejects a slot that filled up or disappeared", () => {
    const full = data([day("2026-12-26", true, [slot("am", "10am - 1pm", false), slot("pm", "1pm - 4pm")])]);
    expect(slotProblem(full, { date: "2026-12-26", slotId: "am" })).toMatch(/fully booked/);
    expect(slotProblem(full, { date: "2026-12-26", slotId: "pm" })).toBeNull();
    expect(slotProblem(full, { date: "2026-12-26", slotId: "eve" })).toMatch(/no longer offered/);
  });
  it("rejects a day whose slots are all full", () => {
    const d = data([day("2026-12-26", true, [slot("am", "10am - 1pm", false)])]);
    expect(slotProblem(d, { date: "2026-12-26", slotId: null })).toMatch(/fully booked/);
  });
});
