import type { Metadata } from "next";
import Link from "next/link";
import { Catalogue } from "@/components/catalogue";
import { SlotBanner } from "@/components/slot-banner";
import { Icon, PageHero, btn } from "@/components/ui";
import { getProducts } from "@/lib/catalog";
import { frozenRangeEnabled } from "@/lib/config";
import { categoryLabel } from "@/lib/types";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await frozenRangeEnabled()) ? "Shop all chilled & frozen meals" : "Shop all chilled meals" };
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string; range?: string }> }) {
  const sp = await searchParams;
  // frozenOn = the admin dashboard's Frozen range switch. Off: only chilled dishes are listed.
  const [products, frozenOn] = await Promise.all([getProducts(), frozenRangeEnabled()]);
  const category = sp.category ?? "all";
  const range = sp.range === "chilled" || (sp.range === "frozen" && frozenOn) ? sp.range : "all";
  return (
    <>
      <PageHero
        image={{ src: "/images/hero-shop.jpg", position: "10% 50%", mobilePosition: "100% 50%", scene: true }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
        eyebrow="The full menu"
        title={
          <>
            Shop <em className="text-gold-metal">Every Dish.</em>
          </>
        }
        intro={frozenOn ? "Curries, sides and accompaniments from our kitchen. Every dish is clearly marked Chilled or Frozen, because the two ranges are delivered differently." : "Curries, sides and accompaniments from our kitchen, cooked in small batches and delivered chilled."}
      >
        <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
          <Link href="/collect" className={btn("outline-light", "lg")}>
            <Icon name="bag" className="h-4 w-4" />
            Click &amp; Collect
          </Link>
          <p className="max-w-sm text-sm leading-snug text-cream/80">Prefer to pick up? Order online, skip the postcode and delivery charge, and collect from our kitchen.</p>
        </div>
      </PageHero>
      <section className="container-x py-10 md:py-14">
        <h2 className="sr-only">{category !== "all" ? `${categoryLabel(category)} dishes` : "All products"}</h2>
        <SlotBanner />
        <Catalogue products={products} initialCategory={category} initialQuery={sp.q ?? ""} initialRange={range} />
      </section>
    </>
  );
}
