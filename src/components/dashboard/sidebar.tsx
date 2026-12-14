"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { DashboardOrder } from "@/lib/dashboard";
import { useAccountFeatures } from "@/lib/account-features";
import { cx, Icon } from "../ui";

type NavItem = { label: string; href: string; icon: string; count?: number; badge?: number };

/** Shared dashboard navigation: a card on desktop, a horizontally scrolling tab row on smaller screens. */
export function DashboardSidebar({ orders }: { orders: DashboardOrder[] }) {
  const pathname = usePathname();
  const { unread } = useAccountFeatures();
  const orderCount = orders.length;
  const listRef = useRef<HTMLUListElement>(null);

  // On phones and tablets the menu is a horizontal row: keep the current page's tab in view.
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>("[aria-current=page]");
    if (!list || !active || list.scrollWidth <= list.clientWidth) return;
    list.scrollLeft = active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2;
  }, [pathname]);
  const items: NavItem[] = [
    { label: "Overview", href: "/account", icon: "home" },
    { label: "My orders", href: "/account/orders", icon: "receipt", count: orderCount },
    { label: "Plans", href: "/account/plans", icon: "refresh" },
    { label: "Addresses", href: "/account/addresses", icon: "pin" },
    { label: "Group orders", href: "/account/group-orders", icon: "users" },
    { label: "Loyalty", href: "/account/rewards", icon: "award" },
    { label: "Refer a friend", href: "/account/refer", icon: "gift" },
    { label: "Notifications", href: "/account/notifications", icon: "bell", badge: unread },
    { label: "Profile", href: "/account/details", icon: "user" },
  ];

  return (
    <nav aria-label="Account" className="lg:sticky lg:top-24 lg:self-start">
      <ul ref={listRef} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:-mx-10 md:px-10 lg:mx-0 lg:block lg:space-y-1 lg:overflow-visible lg:rounded-2xl lg:bg-white lg:p-4 lg:shadow-[0_1px_2px_rgba(15,36,24,0.04),0_10px_30px_-18px_rgba(15,36,24,0.2)]">
        {items.map((item) => {
          const active = item.href === "/account" ? pathname === "/account" : pathname.startsWith(item.href);
          const base =
            "flex h-10 items-center justify-between gap-3 whitespace-nowrap rounded-xl px-4 text-[0.9rem] transition-all duration-200 lg:h-11 lg:text-[0.95rem]";
          return (
            <li key={item.label} className="flex-none">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  base,
                  active
                    ? "bg-gradient-to-r from-forest to-[#1b3d29] font-semibold text-white shadow-[0_10px_20px_-12px_rgba(15,36,24,0.8)]"
                    : "border border-forest/10 bg-white text-charcoal hover:bg-[#f6f0e0] lg:border-0",
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon name={item.icon} className={cx("h-[1.15rem] w-[1.15rem] flex-none", active ? "text-gold" : "text-[#a68346]")} />
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span aria-label={`${item.badge} unread`} className="grid h-5 min-w-5 place-items-center rounded-full bg-[#c0392b] px-1 text-[0.65rem] font-bold tabular-nums text-white">
                    {item.badge}
                  </span>
                )}
                {item.count !== undefined && item.count > 0 && (
                  <span className={cx("text-xs tabular-nums", active ? "text-gold" : "text-charcoal/50")}>{item.count}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
