import type { ScheduleDTO, SlotChoice } from "./types";

/** Why a remembered day or slot can no longer be used (cut-off passed, fully booked, no longer offered), or null when it is still bookable. */
export function slotProblem(data: ScheduleDTO, choice: SlotChoice, purpose: "delivery" | "collection" = "delivery"): string | null {
  if (!choice.date) return null;
  const days = purpose === "collection" ? data.collection : data.chilled;
  const day = days.find((d) => d.date === choice.date);
  if (!day) return "The day you chose earlier is no longer offered. Please choose another day.";
  if (!day.open) return `Ordering for ${day.longLabel} has closed. Please choose another day.`;
  if (choice.slotId) {
    const slot = day.slots.find((s) => s.id === choice.slotId);
    if (!slot) return `The time slot you chose earlier is no longer offered on ${day.longLabel}. Please choose another.`;
    if (!slot.available) return `The ${slot.label} slot on ${day.longLabel} is now fully booked. Please choose another slot.`;
  } else if (day.slots.every((s) => !s.available)) return `${day.longLabel} is now fully booked. Please choose another day.`;
  return null;
}

