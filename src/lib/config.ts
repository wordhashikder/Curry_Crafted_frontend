import { cache } from "react";
import { getJson } from "./api";
import type { SiteSettings, StoreConfig } from "./types";

const getStore = cache(() => getJson<{ config: StoreConfig; stripeEnabled: boolean; settings: SiteSettings }>("/api/config", { session: false }));

/** Business rules (delivery, slots, rewards, referrals) are stored in the database and served by the API. */
export async function getConfig(): Promise<StoreConfig> {
  return (await getStore()).config;
}

export async function stripeConfigured(): Promise<boolean> {
  return (await getStore()).stripeEnabled;
}

/** Site-wide settings from the admin dashboard (shared database), e.g. whether the Frozen range is live. */
export async function getSiteSettings(): Promise<SiteSettings> {
  return (await getStore()).settings;
}

/** True when the admin has the Frozen range switched on. When false the website is Chilled only. */
export async function frozenRangeEnabled(): Promise<boolean> {
  return (await getSiteSettings()).frozenRangeEnabled;
}
