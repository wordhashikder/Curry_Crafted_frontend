import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ReorderButton, SignOutButton } from "@/components/account-ui";
import { dashBtn } from "@/components/dashboard/buttons";
import { Icon } from "@/components/ui";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { AccountFeaturesProvider } from "@/lib/account-features";
import { getAccountFeatures } from "@/lib/account-server";
import { getCurrentUser } from "@/lib/auth";
import { initials, toDashboardOrder } from "@/lib/dashboard";
import { getOrdersForUser, getRewardSummary } from "@/lib/orders";

export const dynamic = "force-dynamic";

/** Shared customer dashboard layout: greeting header and sidebar navigation for every /account page. */
export default async function AccountLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  const [orders, rewards, features] = await Promise.all([getOrdersForUser(), getRewardSummary(), getAccountFeatures()]);
  const latest = orders[0]?.order.reference;

  return (
    <AccountFeaturesProvider initial={features}>
      <div className="pb-14 lg:pb-16">
        <header className="container-x pt-5 md:pt-8">
          <div className="on-dark relative overflow-hidden rounded-3xl bg-forest p-6 text-cream shadow-[0_1px_2px_rgba(15,36,24,0.08),0_28px_60px_-30px_rgba(15,36,24,0.7)] md:p-9">
            <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(232,196,106,0.34)_0%,transparent_68%)]" />
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-28 left-1/4 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(68,108,80,0.55)_0%,transparent_70%)]" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(232,196,106,0.22)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(100deg,transparent_45%,#000)]" />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4 md:gap-5">
                <span aria-hidden="true" className="display grid h-14 w-14 flex-none place-items-center rounded-full bg-gradient-to-br from-[#1e3a27] to-forest text-xl text-gold ring-2 ring-gold/60 md:h-[4.25rem] md:w-[4.25rem] md:text-2xl">
                  {initials(user.name)}
                </span>
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-gold">Your account</p>
                  <p className="display mt-1 text-[1.75rem] leading-tight text-white md:text-[2.5rem]">
                    Good to see you, <em className="text-gold-metal">{user.name.split(" ")[0]}.</em>
                  </p>
                  <p className="mt-1 truncate text-[0.82rem] text-cream/65">{user.email}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/account/rewards" className="inline-flex h-10 items-center gap-2 rounded-full border border-gold/40 bg-white/10 px-4 text-[0.74rem] font-bold uppercase tracking-[0.08em] text-gold transition-colors hover:bg-white/15">
                  <Icon name="award" className="h-4 w-4" />
                  {rewards.balance.toLocaleString("en-GB")} points
                </Link>
                {latest ? (
                  <ReorderButton reference={latest} label="Order again" showIcon={false} className={dashBtn("gold", "md", "px-6 font-semibold")} />
                ) : (
                  <Link href="/shop" className={dashBtn("gold", "md", "px-6 font-semibold")}>Order again</Link>
                )}
                <SignOutButton className={dashBtn("dark", "md", "px-5")} />
              </div>
            </div>
          </div>
        </header>
        <div className="container-x grid gap-6 pt-6 md:pt-8 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8">
          <DashboardSidebar orders={orders.map(({ order, items }) => toDashboardOrder(order, items))} />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </AccountFeaturesProvider>
  );
}
