import { getJson } from "./api";
import type { AccountFeatures, AccountNotification, OpenGroup, Plan, Review, SavedGroup } from "./account-types";

/* Server-side loaders for the signed-in customer's account features (plans, reviews, notifications, group orders). */

export async function getAccountFeatures(): Promise<AccountFeatures> {
  const [plans, reviews, notifications, updates] = await Promise.all([
    getJson<{ plans: Plan[] }>("/api/account/plans"),
    getJson<{ reviews: Record<string, Review> }>("/api/account/reviews"),
    getJson<{ notifications: AccountNotification[] }>("/api/account/notifications"),
    getJson<{ orderUpdates: boolean }>("/api/account/order-updates"),
  ]);
  return { plans: plans.plans, reviews: reviews.reviews, notifications: notifications.notifications, orderUpdates: updates.orderUpdates };
}

export async function getGroupOrders(): Promise<{ open: OpenGroup | null; saved: SavedGroup[] }> {
  return getJson("/api/account/group-orders");
}
