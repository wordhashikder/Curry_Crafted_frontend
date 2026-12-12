import type { Metadata } from "next";
import { FoodInformationPortal } from "@/components/food-information-portal";
import { PageHero } from "@/components/ui";
import { getProducts } from "@/lib/catalog";
import { frozenRangeEnabled, getConfig } from "@/lib/config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Food Information — Allergens, Dietary & Storage",
  description: "General allergen guidance, dietary overview, and storage & reheating instructions for Curry Crafted dishes.",
};

export default async function FoodInformationPage() {
  const [products, config, frozenOn] = await Promise.all([getProducts(), getConfig(), frozenRangeEnabled()]);

  return (
    <>
      <PageHero
        image={{ src: "/images/hero-food-information.jpg", position: "80% 60%", mobilePosition: "100% 50%", scene: true }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Food Information" }]}
        eyebrow="Food information"
        title={
          <>
            Know Exactly <em className="text-gold-metal">What You&apos;re Eating</em>
          </>
        }
        intro="Review our general 14-allergen food safety guidance, dietary menu overview, and chilled storage & reheating instructions. Full ingredients and allergens are printed in bold on every physical pack."
      />

      <FoodInformationPortal products={products} contactEmail={config.contact.email} frozenOn={frozenOn} />
    </>
  );
}
