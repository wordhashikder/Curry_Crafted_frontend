import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AllergenNotice } from "@/components/allergen-notice";
import { SectionHeading } from "@/components/blocks";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { RichText } from "@/components/rich-text";
import { BoughtTogether, Gallery, PurchasePanel } from "@/components/product-detail";
import { HeatingNote, ReheatingInstructions } from "@/components/reheating";
import { Breadcrumbs, DietaryTags, Icon, RangeBadge, SpiceGuide, SpiceLevel } from "@/components/ui";
import { parseReheating } from "@/lib/reheating";
import { richTextToPlain } from "@/lib/rich-text";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import { frozenRangeEnabled } from "@/lib/config";
import { SITE_URL } from "@/lib/site";
import { DESSERT_CATEGORY, DRINK_CATEGORY, MAIN_CATEGORIES, categoryLabel, rangeLabel, visibleRange } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams?: Promise<{ collect?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [product, frozenOn] = await Promise.all([getProductBySlug(slug), frozenRangeEnabled()]);
  return product ? { title: `${product.name} (${rangeLabel(visibleRange(product.range, frozenOn))})`, description: richTextToPlain(product.shortDescription) } : { title: "Dish not found" };
}

function Panel({ title, icon, open = false, children }: { title: string; icon: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group border-b border-forest/15">
      <summary className="flex min-h-14 items-center justify-between gap-4 py-4 text-left font-semibold text-forest">
        <span className="flex items-center gap-3">
          <Icon name={icon} className="h-5 w-5 text-forest/70" /> {title}
        </span>
        <Icon name="chevron-down" className="h-4 w-4 transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  );
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const collect = (await searchParams)?.collect === "1"; // arrived from Click & Collect: same dish, collection basket
  const [product, all, frozenOn] = await Promise.all([getProductBySlug(slug), getProducts(), frozenRangeEnabled()]);
  if (!product) notFound();
  const food = product.foodInformation;
  const shownRange = visibleRange(product.range, frozenOn); // Chilled only while the Frozen range is switched off

  // Desserts only suggest other desserts, drinks only suggest other drinks, and neither shows up as suggestions on the other dishes.
  const sameRange = all.filter(
    (p) =>
      (p.range === product.range || p.range === "both" || product.range === "both") &&
      p.id !== product.id &&
      (p.category === DESSERT_CATEGORY) === (product.category === DESSERT_CATEGORY) &&
      (p.category === DRINK_CATEGORY) === (product.category === DRINK_CATEGORY),
  );
  const isMain = MAIN_CATEGORIES.includes(product.category);
  // Related products and add-ons picked in the admin come first; the automatic suggestions fill any remaining places.
  const picked = (ids: number[]) =>
    ids.map((id) => all.find((p) => p.id === id && (p.range === product.range || p.range === "both" || product.range === "both"))).filter((p): p is (typeof all)[number] => Boolean(p));
  const addons = picked(product.addons ?? []).filter((p) => p.available);
  const autoCompanions = sameRange.filter((p) => p.available && (isMain ? !MAIN_CATEGORIES.includes(p.category) : MAIN_CATEGORIES.includes(p.category)));
  const companions = addons.length ? addons.slice(0, 2) : autoCompanions.slice(0, 2);
  const autoRelated = [...sameRange.filter((p) => p.category === product.category), ...sameRange.filter((p) => p.category !== product.category && MAIN_CATEGORIES.includes(p.category) === isMain)];
  const pickedRelated = picked(product.related ?? []);
  const related = [...pickedRelated, ...autoRelated.filter((p) => !pickedRelated.some((r) => r.id === p.id))].slice(0, 4);
  const chilled = product.range !== "frozen";
  // Desserts keep their own (frozen) storage and serving text, so their panels are not headed "Chilled".
  const dessert = product.category === "desserts";
  const showSpice = product.category !== DESSERT_CATEGORY && product.category !== DRINK_CATEGORY;
  const reheating = parseReheating(product.preparation);
  // The food-safety note goes with the heating steps of chilled hot food; desserts and cold accompaniments keep their own text.
  const showHeatingNote = chilled && product.category === "sides";
  const packSize = product.packSize || product.variants[0]?.label || "";

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: `${SITE_URL}${product.image}`,
    sku: String(product.id),
    offers: {
      "@type": "Offer",
      priceCurrency: "GBP",
      price: (product.pricePence / 100).toFixed(2),
      availability: product.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/products/${product.slug}`,
    },
  };

  return (
    <div className="pb-24 lg:pb-0">
      <JsonLd data={productLd} />
      <div className="container-x pt-6 md:pt-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            { label: rangeLabel(shownRange), href: product.range === "frozen" ? "/frozen" : "/chilled" },
            { label: product.name },
          ]}
        />
      </div>

      <section className="container-x grid gap-8 py-8 md:py-10 lg:grid-cols-2 lg:gap-16">
        <Gallery images={product.gallery} name={product.name} coverAlt={product.imageAlt} available={product.available} />

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <RangeBadge range={shownRange} />
            {product.bestseller && (
              <span className="inline-flex items-center gap-1.5 rounded-chip bg-gold px-3 py-1.5 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-forest ring-1 ring-gold-muted">
                <Icon name="star" className="h-3 w-3" /> Bestseller
              </span>
            )}
            <Link href={`/shop?category=${product.category}`} className="eyebrow text-forest/65 underline-offset-4 hover:underline">
              {categoryLabel(product.category)}
            </Link>
          </div>
          <h1 className="display mt-4 text-[clamp(2.4rem,5vw,4rem)] text-forest">{product.name}</h1>
          <p className="mt-4 text-lg leading-relaxed text-charcoal/80">{product.shortDescription}</p>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            {showSpice && <SpiceLevel level={product.spiceLevel} />}
            <DietaryTags dietary={product.dietary} />
            {packSize && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-forest">
                <Icon name="box" className="h-4 w-4" /> {packSize}
              </span>
            )}
            {product.servings && (
              <span className="flex items-center gap-1.5 text-xs font-medium text-charcoal/75">
                <Icon name="users" className="h-4 w-4" /> {product.servings}
              </span>
            )}
          </div>

          {/* General allergen disclaimer (Chilled Curry Company structure — no per-product allergen claims) */}
          <div className="mt-6 rounded-2xl border border-forest/20 bg-white p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-forest">
              <Icon name="alert" className="h-4 w-4" /> Allergen information
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-charcoal/85">
              <AllergenNotice />
            </p>
            <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold text-forest">
              <Link href="/allergens" className="underline underline-offset-4">
                View full allergen &amp; food safety guide
              </Link>
              <Link href="/food-information" className="underline underline-offset-4">
                Storage &amp; dietary guide
              </Link>
            </div>
          </div>

          <div className="mt-7 border-t border-forest/15 pt-7">
            <PurchasePanel product={product} collect={collect} />
          </div>

          <div id="food-information" className="mt-10 scroll-mt-28 border-t border-forest/15">
            {product.description && (
              <Panel title="About this dish" icon="sparkle" open>
                <RichText text={product.description} />
              </Panel>
            )}
            {/* Shown only for a dish whose ingredients and allergens staff have checked against the pack and switched on. */}
            {food && (
              <Panel title="Ingredients & allergens" icon="alert" open>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-forest/70">Ingredients</p>
                    <RichText text={food.ingredients} className="mt-1.5 text-sm leading-relaxed text-charcoal/85" />
                  </div>
                  {food.contains.length > 0 && (
                    <p className="text-sm leading-relaxed text-charcoal/85">
                      <strong className="font-semibold text-forest">Contains:</strong> {food.contains.join(", ")}
                    </p>
                  )}
                  {food.mayContain.length > 0 && (
                    <p className="text-sm leading-relaxed text-charcoal/85">
                      <strong className="font-semibold text-forest">May contain:</strong> {food.mayContain.join(", ")}
                    </p>
                  )}
                  {food.notes && <RichText text={food.notes} />}
                </div>
              </Panel>
            )}
            {showSpice && (
              <Panel title="Spice level guide" icon="chilli" open>
                <SpiceGuide current={product.spiceLevel} />
              </Panel>
            )}
            {product.storage && (
              <Panel title={dessert ? "Storage" : chilled ? "Chilled storage" : "Frozen storage"} icon={chilled && !dessert ? "drop" : "snowflake"}>
                <p className="text-sm leading-relaxed text-charcoal/85">{product.storage}</p>
              </Panel>
            )}
            {/* Drinks have no heating steps, so the panel is left out when there are none. */}
            {product.preparation.length > 0 && (
              <Panel title={dessert ? "Serving instructions" : chilled ? "Heating instructions" : "Preparation & cooking instructions"} icon="flame" open={Boolean(reheating)}>
                {reheating ? (
                  <ReheatingInstructions reheating={reheating} />
                ) : showHeatingNote ? (
                  <>
                    <HeatingNote className="mb-3" />
                    <p className="text-sm leading-relaxed text-charcoal/85">{product.preparation.join(" ")}</p>
                  </>
                ) : (
                  <ol className="space-y-2 text-sm leading-relaxed text-charcoal/85">
                    {product.preparation.map((step, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-forest text-xs font-bold text-gold">{i + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                )}
              </Panel>
            )}
          </div>
        </div>
      </section>

      {companions.length > 0 && (
        <section className="container-x py-12 md:py-16" aria-labelledby="fbt-heading">
          <SectionHeading eyebrow="Complete the meal" title={<span id="fbt-heading">Frequently Bought Together</span>} />
          <div className="mt-8">
            <BoughtTogether product={product} companions={companions} collect={collect} />
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="bg-cream-dark/60 py-16 md:py-20" aria-labelledby="related-heading">
          <div className="container-x">
            <SectionHeading eyebrow={`More from the ${product.range === "frozen" ? "frozen" : "chilled"} range`} title={<span id="related-heading">You Might Also Like</span>} />
            <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} collect={collect} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
