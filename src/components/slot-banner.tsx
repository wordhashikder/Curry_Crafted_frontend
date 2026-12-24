"use client";

import Link from "next/link";
import { useSchedule, useSlotSanity } from "./schedule";
import { useStore } from "./store";
import { Icon, Notice, btn } from "./ui";

/**
 * Shown above the menu once a customer has chosen a delivery day and slot in the Advance Ordering planner, so the slot stays visible
 * while they pick dishes, with a way to change it or go to the basket. Renders nothing when no slot has been chosen.
 */
export function SlotBanner() {
  const [schedule] = useSchedule();
  const { hydrated, deliverySlot, fulfilment, count } = useStore();
  const [notice, clearNotice] = useSlotSanity(schedule, fulfilment !== "collection");

  if (!hydrated || fulfilment === "collection") return null;

  if (notice && !deliverySlot.slotId) {
    return (
      <Notice tone="error" title="Please choose your delivery slot again" className="mb-6">
        {notice}{" "}
        <Link href="/#plan-your-delivery" onClick={clearNotice} className="font-semibold underline underline-offset-4">
          Choose a new slot
        </Link>
      </Notice>
    );
  }
  if (!deliverySlot.slotId || !deliverySlot.label) return null;

  return (
    <div className="mb-6 flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-[var(--shadow-card)] ring-1 ring-forest/10 sm:flex-row sm:items-center sm:justify-between md:p-5" aria-live="polite">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 flex-none place-items-center rounded-tile bg-forest text-gold">
          <Icon name="calendar" className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/60">Your delivery slot</p>
          <p className="mt-0.5 font-semibold text-forest">{deliverySlot.label}</p>
          <p className="mt-0.5 text-xs text-charcoal/65">
            Add your chilled meals below.{" "}
            <Link href="/#plan-your-delivery" className="font-semibold text-forest underline underline-offset-4">
              Change day or time
            </Link>
          </p>
        </div>
      </div>
      {count > 0 && (
        <Link href="/basket" className={btn("primary", "md", "w-full flex-none sm:w-auto")}>
          View basket ({count}) <Icon name="arrow-right" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
