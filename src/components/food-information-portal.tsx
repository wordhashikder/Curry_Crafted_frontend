"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Icon, cx } from "@/components/ui";
import { DESSERT_CATEGORY, DRINK_CATEGORY, formatPrice, vegClass, type ProductDTO } from "@/lib/types";

const NAV_SECTIONS = [
  { id: "allergen-disclaimer", label: "Allergen Information" },
  { id: "dietary-information", label: "Dietary Information" },
  { id: "storage-preparation", label: "Storage & Preparation" },
] as const;

const FOURTEEN_ALLERGENS = [
  "Cereals containing gluten",
  "Crustaceans",
  "Eggs",
  "Fish",
  "Peanuts",
  "Soybeans (soya)",
  "Milk",
  "Tree nuts",
  "Celery",
  "Mustard",
  "Sesame seeds",
  "Sulphur dioxide & sulphites",
  "Lupin",
  "Molluscs",
];

export function FoodInformationPortal({
  products,
  contactEmail,
  frozenOn,
}: {
  products: ProductDTO[];
  contactEmail: string;
  frozenOn: boolean;
}) {
  const vegProducts = useMemo(() => products.filter((p) => vegClass(p) === "veg").sort((a, b) => a.name.localeCompare(b.name)), [products]);
  const nonVegProducts = useMemo(() => products.filter((p) => vegClass(p) === "non-veg").sort((a, b) => a.name.localeCompare(b.name)), [products]);
  const dessertDrinkProducts = useMemo(
    () => products.filter((p) => p.category === DESSERT_CATEGORY || p.category === DRINK_CATEGORY).sort((a, b) => a.name.localeCompare(b.name)),
    [products],
  );

  return (
    <div>
      {/* Sticky section navigation bar */}
      <nav aria-label="Food information sections" className="sticky top-16 z-30 border-b border-forest/15 bg-cream/95 backdrop-blur-md">
        <div className="container-x flex items-center justify-between gap-4 py-3">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            {NAV_SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="flex h-9 flex-none items-center rounded-chip border border-forest/15 bg-white px-3.5 text-xs font-semibold text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream"
              >
                {sec.label}
              </a>
            ))}
          </div>
          <Link
            href="/allergens"
            className="hidden h-9 flex-none items-center gap-1.5 rounded-chip bg-forest px-4 text-xs font-semibold text-gold transition-colors hover:bg-forest-800 lg:inline-flex"
          >
            Allergen &amp; Food Safety Guide <Icon name="arrow-right" className="h-3.5 w-3.5" />
          </Link>
        </div>
      </nav>

      <div className="container-x space-y-16 py-12 md:py-16">
        {/* 1. GENERAL ALLERGEN DISCLAIMER (No per-product allergen matrix or unverified recipe claims) */}
        <section id="allergen-disclaimer" aria-labelledby="allergy-heading" className="scroll-mt-36 rounded-3xl border border-gold-muted/50 bg-white p-6 shadow-[var(--shadow-card)] md:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 flex-none place-items-center rounded-tile bg-forest text-gold">
                <Icon name="alert" className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest/70">Important: Please Read Before Ordering</p>
                <h2 id="allergy-heading" className="display mt-1 text-3xl text-forest">
                  Allergen Information
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-charcoal/85">
                  Allergens are listed in <strong>BOLD</strong> on every physical pack label. While we take every precaution, our kitchen handles all <strong>14 major UK allergens</strong> and cross-contamination may occur, so we cannot guarantee any dish is completely free from them. If you have a food allergy or intolerance, please{" "}
                  <Link href="/contact" className="font-semibold text-forest underline underline-offset-4">
                    contact us
                  </Link>{" "}
                  ({contactEmail}) before ordering.
                </p>
              </div>
            </div>
            <Link
              href="/allergens"
              className="inline-flex h-10 flex-none items-center justify-center gap-2 self-start rounded-btn border border-forest bg-forest px-4 text-xs font-bold uppercase tracking-[0.12em] text-cream transition-colors hover:bg-forest-800"
            >
              Full Safety Guide <Icon name="arrow-right" className="h-3.5 w-3.5 text-gold" />
            </Link>
          </div>

          <div className="mt-6 border-t border-forest/10 pt-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-forest/70">The 14 Major UK Allergens Handled in Our Kitchen</h3>
            <ol className="mt-3 grid grid-cols-2 gap-2 text-xs text-charcoal/85 sm:grid-cols-3 lg:grid-cols-4">
              {FOURTEEN_ALLERGENS.map((item, idx) => (
                <li key={item} className="rounded-xl bg-sage/60 px-3 py-2">
                  <span className="font-bold text-forest">{idx + 1}.</span> {item}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 2. DIETARY INFORMATION */}
        <section id="dietary-information" aria-labelledby="dietary-heading" className="scroll-mt-36">
          <p className="eyebrow text-forest/65">Menu Overview</p>
          <h2 id="dietary-heading" className="display mt-2 text-3xl text-forest md:text-4xl">
            Dietary Information
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-charcoal/75">
            Browse our dishes by Vegetarian and Non-Vegetarian menu classification. Desserts and drinks are listed separately. Always check physical pack labels on arrival.
          </p>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="flex flex-col rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between gap-3 border-b border-forest/10 pb-4">
                <div>
                  <h3 className="display text-2xl text-forest">Vegetarian (Veg)</h3>
                  <p className="mt-0.5 text-xs text-charcoal/65">Meat-free curries, starters, rice &amp; sides</p>
                </div>
                <span className="grid h-9 min-w-9 place-items-center rounded-chip bg-sage px-2.5 text-sm font-bold tabular-nums text-forest">{vegProducts.length}</span>
              </div>
              <ul className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1 text-sm">
                {vegProducts.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2">
                    <Link href={`/products/${p.slug}`} className="font-medium text-forest underline-offset-4 hover:underline">
                      {p.name}
                    </Link>
                    <span className="flex-none text-xs tabular-nums text-charcoal/60">{formatPrice(p.pricePence)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between gap-3 border-b border-forest/10 pb-4">
                <div>
                  <h3 className="display text-2xl text-forest">Non-Vegetarian</h3>
                  <p className="mt-0.5 text-xs text-charcoal/65">Chicken &amp; lamb curries, kebabs, pakora &amp; keema naan</p>
                </div>
                <span className="grid h-9 min-w-9 place-items-center rounded-chip bg-forest px-2.5 text-sm font-bold tabular-nums text-gold">{nonVegProducts.length}</span>
              </div>
              <ul className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1 text-sm">
                {nonVegProducts.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2">
                    <Link href={`/products/${p.slug}`} className="font-medium text-forest underline-offset-4 hover:underline">
                      {p.name}
                    </Link>
                    <span className="flex-none text-xs tabular-nums text-charcoal/60">{formatPrice(p.pricePence)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between gap-3 border-b border-forest/10 pb-4">
                <div>
                  <h3 className="display text-2xl text-forest">Desserts &amp; Drinks</h3>
                  <p className="mt-0.5 text-xs text-charcoal/65">Always available across Veg &amp; Non-Veg filters</p>
                </div>
                <span className="grid h-9 min-w-9 place-items-center rounded-chip bg-gold/25 px-2.5 text-sm font-bold tabular-nums text-forest">{dessertDrinkProducts.length}</span>
              </div>
              <ul className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1 text-sm">
                {dessertDrinkProducts.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2">
                    <Link href={`/products/${p.slug}`} className="font-medium text-forest underline-offset-4 hover:underline">
                      {p.name}
                    </Link>
                    <span className="flex-none text-xs capitalize text-charcoal/55">{p.category}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 3. STORAGE & PREPARATION */}
        <section id="storage-preparation" aria-labelledby="storage-heading" className="scroll-mt-36">
          <p className="eyebrow text-forest/65">Keep Fresh &amp; Heat Safely</p>
          <h2 id="storage-heading" className="display mt-2 text-3xl text-forest md:text-4xl">
            Storage &amp; Preparation
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-charcoal/75">
            Our individual curries are freshly cooked in small batches and supplied in 500g packs. Follow these storage and reheating guidelines for the best flavour and food safety.
          </p>

          <div className={cx("mt-6 grid gap-6", frozenOn ? "md:grid-cols-3" : "md:grid-cols-2")}>
            <div className="rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)] md:p-7">
              <span className="grid h-12 w-12 place-items-center rounded-tile bg-forest text-gold">
                <Icon name="drop" className="h-5 w-5" />
              </span>
              <h3 className="display mt-5 text-2xl text-forest">Chilled Storage</h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-charcoal/80">
                <li className="flex gap-2.5"><span className="text-forest">•</span> Keep refrigerated between 0°C and 5°C as soon as your order arrives.</li>
                <li className="flex gap-2.5"><span className="text-forest">•</span> Keep packs sealed until ready to eat and store away from raw meat.</li>
                <li className="flex gap-2.5"><span className="text-forest">•</span> Enjoy by the use-by date on the pack; once opened, consume within 24 hours.</li>
                <li className="flex gap-2.5"><span className="text-forest">•</span> Suitable for home freezing on the day of delivery — use within 1 month and defrost fully in the fridge before reheating.</li>
              </ul>
            </div>

            <div className="rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)] md:p-7">
              <span className="grid h-12 w-12 place-items-center rounded-tile bg-forest text-gold">
                <Icon name="flame" className="h-5 w-5" />
              </span>
              <h3 className="display mt-5 text-2xl text-forest">Heating &amp; Reheating</h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-charcoal/80">
                <li className="flex gap-2.5"><span className="text-forest">•</span> <strong>Microwave (800W):</strong> pierce the film, heat for 3 minutes, stir halfway, then heat for a further 1–2 minutes.</li>
                <li className="flex gap-2.5"><span className="text-forest">•</span> <strong>Hob:</strong> empty into a saucepan and warm gently over medium heat for 6–8 minutes, stirring occasionally.</li>
                <li className="flex gap-2.5"><span className="text-forest">•</span> Always check the dish is piping hot throughout (75°C+) and let stand for 1 minute before serving.</li>
                <li className="flex gap-2.5"><span className="text-forest">•</span> Follow pack-specific instructions and never reheat more than once.</li>
              </ul>
            </div>

            {frozenOn && (
              <div className="rounded-3xl border border-forest/10 bg-white p-6 shadow-[var(--shadow-card)] md:p-7">
                <span className="grid h-12 w-12 place-items-center rounded-tile bg-forest text-gold">
                  <Icon name="snowflake" className="h-5 w-5" />
                </span>
                <h3 className="display mt-5 text-2xl text-forest">Frozen Storage &amp; Cooking</h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-charcoal/80">
                  <li className="flex gap-2.5"><span className="text-forest">•</span> Place straight into the freezer at -18°C or below on arrival.</li>
                  <li className="flex gap-2.5"><span className="text-forest">•</span> Cook curries from frozen in the microwave (8–9 mins, stirring halfway) or oven (180°C fan, 35–40 mins).</li>
                  <li className="flex gap-2.5"><span className="text-forest">•</span> If defrosted, keep refrigerated, consume within 24 hours, and do not refreeze.</li>
                </ul>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-gold-muted/50 bg-forest p-5 text-cream sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-relaxed">
              <strong className="text-gold">Safety Warning:</strong> Always ensure food is piping hot throughout (core temperature 75°C+) before serving.
            </p>
            <Link href="/allergens" className="inline-flex flex-none items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-gold underline underline-offset-4">
              Full Food Safety Standards <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
