"use client";

import { createContext, useContext, type ReactNode } from "react";

/*
 * Site-wide settings set from the admin dashboard, read on the server for every
 * page (root layout) and handed to client components here. The server API
 * enforces the same settings, so this only decides what is shown.
 */

const FrozenRangeContext = createContext(false);

export function SiteSettingsProvider({ frozenRangeEnabled, children }: { frozenRangeEnabled: boolean; children: ReactNode }) {
  return <FrozenRangeContext.Provider value={frozenRangeEnabled}>{children}</FrozenRangeContext.Provider>;
}

/** True when the admin has the Frozen range switched on. When false the website is Chilled only. */
export const useFrozenRange = () => useContext(FrozenRangeContext);
