"use client";

import {
  ALLERGENS,
  DESSERT_CATEGORY,
  DIETARY,
  DRINK_CATEGORY,
  RICE_NAAN_PATTERN,
  SPICE_LABELS,
  STARTER_PATTERN,
  formatPrice,
  type ProductDTO,
} from "@/lib/types";

type MenuSection = { id: string; title: string; items: ProductDTO[] };

/** Group all available menu items into clear, ordered print sections without dropping any product. */
export function groupMenuForPrint(products: ProductDTO[]): MenuSection[] {
  const byName = (a: ProductDTO, b: ProductDTO) => a.name.localeCompare(b.name);
  const defs: { id: string; title: string; test: (p: ProductDTO) => boolean }[] = [
    { id: "starters", title: "Starters", test: (p) => p.category === "sides" && STARTER_PATTERN.test(p.name) },
    { id: "chicken", title: "Chicken Curries", test: (p) => p.category === "chicken" },
    { id: "lamb", title: "Lamb Curries", test: (p) => p.category === "lamb" },
    { id: "vegetarian", title: "Vegetarian Curries", test: (p) => p.category === "vegetarian" },
    { id: "rice-naan", title: "Rice & Naan", test: (p) => p.category === "sides" && RICE_NAAN_PATTERN.test(p.name) },
    { id: "sides-other", title: "Sides & Accompaniments", test: (p) => p.category === "accompaniments" || (p.category === "sides" && !STARTER_PATTERN.test(p.name) && !RICE_NAAN_PATTERN.test(p.name)) },
    { id: "desserts", title: "Desserts", test: (p) => p.category === DESSERT_CATEGORY },
    { id: "drinks", title: "Drinks", test: (p) => p.category === DRINK_CATEGORY },
  ];

  const used = new Set<number>();
  const sections: MenuSection[] = [];
  for (const d of defs) {
    const items = products
      .filter((p) => !used.has(p.id) && d.test(p))
      .sort(byName);
    if (items.length > 0) {
      for (const it of items) used.add(it.id);
      sections.push({ id: d.id, title: d.title, items });
    }
  }
  const rest = products.filter((p) => !used.has(p.id)).sort(byName);
  if (rest.length > 0) {
    sections.push({ id: "other", title: "More Dishes", items: rest });
  }
  return sections;
}

export function PrintableMenu({ products }: { products: ProductDTO[] }) {
  const sections = groupMenuForPrint(products);

  return (
    <div className="print-menu-sheet hidden print:block" aria-hidden="true">
      {/* Brand header */}
      <header className="flex items-center justify-between border-b-2 border-[#0f2418] pb-4">
        <div className="flex items-center gap-4">
          {/* biome-ignore lint/performance/noImgElement: standard img ensures crisp, immediate logo rendering in print/PDF */}
          <img src="/images/logo.png" alt="Curry Crafted" className="h-14 w-auto object-contain" />
          <div>
            <h1 className="display text-2xl font-bold tracking-tight text-[#0f2418]">Curry Crafted — Full Menu</h1>
            <p className="mt-0.5 text-xs text-[#3b4740]">
              Small-batch chef-cooked Indian dishes · Standard 500g packs · {products.length} items
            </p>
          </div>
        </div>
        <div className="text-right text-[11px] text-[#3b4740]">
          <p className="font-semibold text-[#0f2418]">currycrafted.co.uk</p>
          <p>Prices shown in GBP (£)</p>
        </div>
      </header>

      {/* General allergen disclaimer (Chilled Curry Company structure) */}
      <section className="mt-4 rounded-lg border border-[#0f2418]/25 bg-[#f4f7f4] px-4 py-3 text-[11px] leading-relaxed text-[#1f2923]">
        <p className="font-bold uppercase tracking-wider text-[#0f2418]">Allergen Information — Please Read Before Ordering</p>
        <p className="mt-1">
          Allergens are listed in <strong>BOLD</strong> on every pack. Our kitchen handles all 14 major UK allergens (Celery, Cereals containing gluten, Crustaceans, Eggs, Fish, Lupin, Milk, Molluscs, Mustard, Tree nuts, Peanuts, Sesame, Soya, Sulphites), so we cannot guarantee any dish is completely free from traces. If you have a food allergy or intolerance, please contact us before ordering.
        </p>
      </section>

      {/* Menu sections */}
      <div className="mt-5 space-y-6">
        {sections.map((sec) => (
          <section key={sec.id}>
            <h2 className="display break-after-avoid border-b border-[#0f2418]/20 pb-1 text-lg font-bold text-[#0f2418]">
              {sec.title} <span className="text-xs font-normal text-[#56635b]">({sec.items.length})</span>
            </h2>
            <div className="mt-2.5 grid grid-cols-2 gap-x-6 gap-y-3">
              {sec.items.map((p) => {
                const showSpice = p.category !== DESSERT_CATEGORY && p.category !== DRINK_CATEGORY;
                const spiceLabel = SPICE_LABELS[p.spiceLevel] ?? "Mild";
                const dietLabels = p.dietary.map((d) => DIETARY[d]?.label).filter((v): v is string => Boolean(v));
                const contains = p.allergens.map((a) => ALLERGENS[a] ?? a);
                const mayContain = p.mayContain.map((a) => ALLERGENS[a] ?? a);
                const packSize = p.packSize || p.variants[0]?.label || "Pack · 500g";

                return (
                  <article key={p.id} className="break-inside-avoid border-b border-[#0f2418]/10 pb-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[13px] font-bold leading-snug text-[#0f2418]">{p.name}</h3>
                      <span className="flex-none text-[13px] font-bold tabular-nums text-[#0f2418]">{formatPrice(p.pricePence)}</span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-semibold text-[#4b5951]">
                      <span>{packSize}</span>
                      {showSpice && <span>· Spice: {spiceLabel}</span>}
                      {dietLabels.length > 0 && <span>· {dietLabels.join(", ")}</span>}
                      {!p.available && <span className="text-[#991b1b]">· Currently unavailable</span>}
                    </div>
                    {p.shortDescription && <p className="mt-1 text-[11px] leading-snug text-[#2d3832]">{p.shortDescription}</p>}
                    <p className="mt-1 text-[10px] leading-snug text-[#4b5951]">
                      {contains.length > 0 ? (
                        <>
                          <strong className="text-[#0f2418]">Contains:</strong> {contains.join(", ")}.
                        </>
                      ) : (
                        <span>No listed major allergens.</span>
                      )}
                      {mayContain.length > 0 && <> May contain: {mayContain.join(", ")}.</>}
                      {p.allergenNotes ? ` ${p.allergenNotes}` : ""}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Print footer */}
      <footer className="mt-6 break-inside-avoid border-t border-[#0f2418]/20 pt-3 text-[10px] text-[#4b5951]">
        <p>
          <strong>Food Safety &amp; Reheating:</strong> Keep refrigerated at 0–5°C (or frozen at -18°C for frozen packs). Always reheat until piping hot (75°C+) throughout, stir halfway, and do not reheat more than once. Always check the physical pack label for the latest allergen and ingredient information.
        </p>
      </footer>
    </div>
  );
}
