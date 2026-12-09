import type { Metadata } from "next";
import { FoodInformationPortal } from "@/components/food-information-portal";
import { PageHero } from "@/components/ui";
import { getProducts } from "@/lib/catalog";
import { frozenRangeEnabled, getConfig } from "@/lib/config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Food Information — Allergens, Ingredients & Nutrition",
  description: "Allergen matrix, dietary information, full ingredients, nutritional values, and storage & preparation guidance for every Curry Crafted dish.",
};

export default async function FoodInformationPage() {
  const [products, config, frozenOn] = await Promise.all([getProducts(), getConfig(), frozenRangeEnabled()]);

  return (
    <>
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Food Information" }]}
        eyebrow="Food information"
        title={
          <>
            Know Exactly <em className="text-gold-metal">What You&apos;re Eating</em>
          </>
        }
        intro="Explore our complete Allergen Matrix, dietary classifications, full dish ingredients, nutritional values per 100g, and storage & reheating guidance — synced directly from our kitchen records."
      />

      <FoodInformationPortal products={products} contactEmail={config.contact.email} frozenOn={frozenOn} />
    </>
  );
}
