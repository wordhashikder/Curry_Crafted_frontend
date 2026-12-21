import type { Metadata } from "next";
import { BundleBuilder } from "@/components/bundle-builder";
import { PageHero } from "@/components/ui";
import { getBundles, getProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Meal bundles: build your box", description: "Choose a bundle, pick your curries and desserts, with rice and naan included, and save against buying separately." };

export default async function BundlesPage({ searchParams }: { searchParams: Promise<{ bundle?: string; range?: string }> }) {
  const sp = await searchParams;
  const [bundles, products] = await Promise.all([getBundles(), getProducts()]);
  return (
    <>
      <PageHero
        image={{ src: "/images/hero-bundles.jpg", position: "50% 60%", side: "right" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: "Meal Bundles" }]}
        eyebrow="Build your box"
        title={
          <>
            Make Every Meal a Little <em className="text-gold-metal">More Special.</em>
          </>
        }
        intro="Pick a bundle, choose the curries and desserts you love, and watch your saving add up. Rice and naan are included. One fixed price."
      />
      <section className="container-x py-10 md:py-14" aria-label="Bundle builder">
        <BundleBuilder key={`${sp.bundle ?? ""}-${sp.range ?? ""}`} bundles={bundles} products={products} initialSlug={sp.bundle} initialRange={sp.range === "frozen" ? "frozen" : sp.range === "chilled" ? "chilled" : undefined} />
      </section>
    </>
  );
}
