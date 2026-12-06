"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useStore } from "@/components/store";
import type { AccountFeatures, AccountNotification, Plan, Review } from "./account-types";

/*
 * Meal plans, reviews, notifications and the "Order updates" switch for the signed-in customer.
 * The data comes from the backend (loaded on the server by the account layout) and every change is saved
 * through the backend API. Changes show straight away and are undone, with a message, if the save fails.
 */

type Ctx = AccountFeatures & {
  pause: (id: string) => void;
  skip: (id: string) => void;
  resume: (id: string) => void;
  cancel: (id: string) => void;
  addReview: (reference: string, review: Omit<Review, "createdAt">) => Promise<boolean>;
  markNotificationsRead: (ids?: string[]) => void;
  setOrderUpdates: (on: boolean) => void;
  unread: number;
};

const AccountFeaturesContext = createContext<Ctx | null>(null);

async function post<T>(url: string, body: unknown): Promise<{ ok: boolean; data: T & { error?: string } }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    return { ok: res.ok, data: await res.json().catch(() => ({})) };
  } catch {
    return { ok: false, data: { error: "We couldn't reach our servers. Please check your connection and try again." } as T & { error?: string } };
  }
}

const SAVE_FAILED = "Sorry, that change couldn't be saved. Please try again.";

export function AccountFeaturesProvider({ initial, children }: { initial: AccountFeatures; children: ReactNode }) {
  const { toast } = useStore();
  const [plans, setPlans] = useState<Plan[]>(initial.plans);
  const [reviews, setReviews] = useState<Record<string, Review>>(initial.reviews);
  const [notifications, setNotifications] = useState<AccountNotification[]>(initial.notifications);
  const [orderUpdates, setOrderUpdatesState] = useState(initial.orderUpdates);

  const planAction = useCallback(
    (id: string, action: "pause" | "skip" | "resume" | "cancel") => {
      const before = plans;
      // Show the change immediately; the saved plan from the backend replaces it.
      setPlans((list) =>
        list.map((p) => {
          if (p.id !== id) return p;
          if (action === "pause") return { ...p, status: "paused" };
          if (action === "cancel") return { ...p, status: "cancelled" };
          if (action === "skip") return { ...p, nextBox: new Date(new Date(p.nextBox).getTime() + p.intervalDays * 86_400_000).toISOString() };
          return { ...p, status: "active" };
        }),
      );
      void post<{ plan: Plan }>(`/api/account/plans/${encodeURIComponent(id)}`, { action }).then(({ ok, data }) => {
        if (ok) setPlans((list) => list.map((p) => (p.id === id ? data.plan : p)));
        else {
          setPlans(before);
          toast(data.error ?? SAVE_FAILED, "error");
        }
      });
    },
    [plans, toast],
  );

  const addReview = useCallback(
    async (reference: string, review: Omit<Review, "createdAt">) => {
      const { ok, data } = await post<{ review: Review }>(`/api/account/reviews/${encodeURIComponent(reference)}`, review);
      if (!ok) {
        toast(data.error ?? SAVE_FAILED, "error");
        return false;
      }
      setReviews((r) => ({ ...r, [reference]: data.review }));
      return true;
    },
    [toast],
  );

  const markNotificationsRead = useCallback(
    (ids?: string[]) => {
      const before = notifications;
      setNotifications((list) => list.map((n) => (!ids || ids.includes(n.id) ? { ...n, read: true } : n)));
      void post<{ notifications: AccountNotification[] }>("/api/account/notifications/read", ids ? { ids } : {}).then(({ ok, data }) => {
        if (ok) setNotifications(data.notifications);
        else setNotifications(before);
      });
    },
    [notifications],
  );

  const setOrderUpdates = useCallback(
    (on: boolean) => {
      setOrderUpdatesState(on);
      void post<{ orderUpdates: boolean }>("/api/account/order-updates", { orderUpdates: on }).then(({ ok, data }) => {
        if (ok) setOrderUpdatesState(data.orderUpdates);
        else {
          setOrderUpdatesState(!on);
          toast(data.error ?? SAVE_FAILED, "error");
        }
      });
    },
    [toast],
  );

  const value = useMemo<Ctx>(
    () => ({
      plans,
      reviews,
      notifications,
      orderUpdates,
      unread: notifications.filter((n) => !n.read).length,
      pause: (id) => planAction(id, "pause"),
      skip: (id) => planAction(id, "skip"),
      resume: (id) => planAction(id, "resume"),
      cancel: (id) => planAction(id, "cancel"),
      addReview,
      markNotificationsRead,
      setOrderUpdates,
    }),
    [plans, reviews, notifications, orderUpdates, planAction, addReview, markNotificationsRead, setOrderUpdates],
  );

  return <AccountFeaturesContext.Provider value={value}>{children}</AccountFeaturesContext.Provider>;
}

export function useAccountFeatures(): Ctx {
  const ctx = useContext(AccountFeaturesContext);
  if (!ctx) throw new Error("useAccountFeatures must be used inside the account layout");
  return ctx;
}
