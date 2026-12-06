import type { Metadata } from "next";
import { BasketView } from "@/components/basket-view";
import { Breadcrumbs } from "@/components/ui";
import { frozenRangeEnabled } from "@/lib/config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your basket" };

export default async function BasketPage() {
  const frozenOn = await frozenRangeEnabled();
  return (
    <section className="container-x py-8 md:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Basket" }]} />
      <h1 className="display mt-6 text-[clamp(2.4rem,5vw,4rem)] text-forest">Your Basket</h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-charcoal/75">
        {frozenOn ? "Chilled and frozen meals are grouped separately because each range has its own delivery arrangements, minimum order and charges." : "Review your chilled meals, delivery and charges before you check out."}
      </p>
      <div className="mt-8 md:mt-10">
        <BasketView />
      </div>
    </section>
  );
}
