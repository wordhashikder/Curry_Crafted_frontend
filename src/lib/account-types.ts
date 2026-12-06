/* Shapes of the customer account features served by the backend (/api/account/...). */

export type PlanStatus = "active" | "paused" | "cancelled";

export type Plan = {
  id: string;
  name: string;
  image: string;
  frequencyLabel: string;
  intervalDays: number;
  meals: number;
  pricePence: number;
  status: PlanStatus;
  /** ISO date-time of the first box. */
  since: string;
  /** ISO date-time of the next box. */
  nextBox: string;
};

export type Review = { rating: number; headline: string; reflections: string; createdAt: string };

export type AccountNotification = { id: string; title: string; body: string; at: string; read: boolean };

export type GroupDish = { productId: number; variantId: string; name: string; range: "chilled" | "frozen"; qty: number; pricePence: number; available: boolean; maxPerOrder: number };
export type SavedGroup = { id: string; name: string; members: number; items: number; totalPence: number; dishes: GroupDish[] };
export type OpenGroup = { name: string; code: string; openedAt: string; members: { name: string; items: number }[] };

export type AccountFeatures = {
  plans: Plan[];
  reviews: Record<string, Review>;
  notifications: AccountNotification[];
  orderUpdates: boolean;
};

/** The active plan with the soonest next box, if any. */
export function nextActivePlan(plans: Plan[]): Plan | null {
  return plans.filter((p) => p.status === "active").sort((a, b) => a.nextBox.localeCompare(b.nextBox))[0] ?? null;
}
