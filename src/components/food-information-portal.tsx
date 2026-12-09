"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { groupMenuForPrint } from "@/components/printable-menu";
import { Icon, cx, inputClass } from "@/components/ui";
import { ALLERGENS, DESSERT_CATEGORY, DIETARY, DRINK_CATEGORY, formatPrice, vegClass, type ProductDTO } from "@/lib/types";

const NAV_SECTIONS = [
  { id: "allergen-matrix", label: "Allergen Matrix" },
  { id: "dietary-information", label: "Dietary Information" },
  { id: "ingredients", label: "Ingredients" },
  { id: "nutritional-information", label: "Nutritional Information" },
  { id: "storage-preparation", label: "Storage & Preparation" },
] as const;

const ALLERGEN_SHORT: Record<string, string> = {
  celery: "Celery",
  gluten: "Gluten",
  crustaceans: "Crustaceans",
  eggs: "Eggs",
  fish: "Fish",
  lupin: "Lupin",
  milk: "Milk",
  molluscs: "Molluscs",
  mustard: "Mustard",
  nuts: "Tree Nuts",
  peanuts: "Peanuts",
  sesame: "Sesame",
  soya: "Soya",
  sulphites: "Sulphites",
};

function CategoryPills({
  sections,
  active,
  onChange,
  totalCount,
}: {
  sections: { id: string; title: string; items: ProductDTO[] }[];
  active: string;
  onChange: (id: string) => void;
  totalCount: number;
}) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
      <button
        type="button"
        onClick={() => onChange("all")}
        aria-pressed={active === "all"}
        className={cx(
          "flex h-9 flex-none items-center gap-1.5 rounded-chip border px-3.5 text-xs font-semibold transition-colors",
          active === "all" ? "border-forest bg-forest text-cream" : "border-forest/15 bg-white text-forest hover:border-forest/45",
        )}
      >
        All <span className={cx("tabular-nums", active === "all" ? "text-gold" : "text-charcoal/55")}>{totalCount}</span>
      </button>
      {sections.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => onChange(s.id)}
          aria-pressed={active === s.id}
          className={cx(
            "flex h-9 flex-none items-center gap-1.5 rounded-chip border px-3.5 text-xs font-semibold transition-colors",
            active === s.id ? "border-forest bg-forest text-cream" : "border-forest/15 bg-white text-forest hover:border-forest/45",
          )}
        >
          {s.title} <span className={cx("tabular-nums", active === s.id ? "text-gold" : "text-charcoal/55")}>{s.items.length}</span>
        </button>
      ))}
    </div>
  );
}

function SearchInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative w-full sm:max-w-xs">
      <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/55" />
      <label htmlFor={id} className="sr-only">
        {placeholder}
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className={cx(inputClass, "h-10 rounded-btn pl-10 pr-9 text-sm")}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-forest/65 hover:bg-forest/10"
        >
          <Icon name="close" className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

function FormattedIngredients({ text }: { text: string }) {
  if (!text.trim()) {
    return <span className="text-charcoal/60">Ingredients information is not currently listed for this product. Please check the pack label.</span>;
  }
  return (
    <>
      {text.split("**").map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="rounded bg-gold/25 px-1 py-0.5 font-bold text-forest">
            {part}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export function FoodInformationPortal({
  products,
  contactEmail,
  frozenOn,
}: {
  products: ProductDTO[];
  contactEmail: string;
  frozenOn: boolean;
}) {
  const allergenKeys = Object.keys(ALLERGENS);
  const allSections = useMemo(() => groupMenuForPrint(products), [products]);

  // Independent filter state per major data section
  const [matrixQuery, setMatrixQuery] = useState("");
  const [matrixCategory, setMatrixCategory] = useState("all");

  const [ingQuery, setIngQuery] = useState("");
  const [ingCategory, setIngCategory] = useState("all");
  const [expandedAllIng, setExpandedAllIng] = useState(false);

  const [nutQuery, setNutQuery] = useState("");
  const [nutCategory, setNutCategory] = useState("all");

  const filterSections = (query: string, category: string, searchIngredients = false, onlyWithNutrition = false) => {
    const q = query.trim().toLowerCase();
    return allSections
      .filter((s) => category === "all" || s.id === category)
      .map((s) => ({
        ...s,
        items: s.items.filter((p) => {
          if (onlyWithNutrition && !p.nutrition) return false;
          if (!q) return true;
          const hay = searchIngredients ? `${p.name} ${p.ingredients} ${p.allergens.join(" ")}`.toLowerCase() : p.name.toLowerCase();
          return hay.includes(q);
        }),
      }))
      .filter((s) => s.items.length > 0);
  };

  const matrixSections = useMemo(() => filterSections(matrixQuery, matrixCategory), [allSections, matrixQuery, matrixCategory]);
  const matrixCount = matrixSections.reduce((sum, s) => sum + s.items.length, 0);

  const ingSections = useMemo(() => filterSections(ingQuery, ingCategory, true), [allSections, ingQuery, ingCategory]);
  const ingCount = ingSections.reduce((sum, s) => sum + s.items.length, 0);

  const nutritionBaseSections = useMemo(() => filterSections("", "all", false, true), [allSections]);
  const nutritionTotal = nutritionBaseSections.reduce((sum, s) => sum + s.items.length, 0);
  const nutSections = useMemo(() => filterSections(nutQuery, nutCategory, false, true), [allSections, nutQuery, nutCategory]);
  const nutCount = nutSections.reduce((sum, s) => sum + s.items.length, 0);
  const missingNutrition = useMemo(() => products.filter((p) => !p.nutrition).sort((a, b) => a.name.localeCompare(b.name)), [products]);

  // Dietary groupings (derived strictly from live product data — never invented)
  const vegProducts = useMemo(() => products.filter((p) => vegClass(p) === "veg").sort((a, b) => a.name.localeCompare(b.name)), [products]);
  const nonVegProducts = useMemo(() => products.filter((p) => vegClass(p) === "non-veg").sort((a, b) => a.name.localeCompare(b.name)), [products]);
  const dessertDrinkProducts = useMemo(
    () => products.filter((p) => p.category === DESSERT_CATEGORY || p.category === DRINK_CATEGORY).sort((a, b) => a.name.localeCompare(b.name)),
    [products],
  );
  const verifiedExtraDietary = useMemo(
    () =>
      Object.entries(DIETARY)
        .filter(([k]) => k !== "vegetarian")
        .map(([k, meta]) => ({ key: k, label: meta.label, items: products.filter((p) => p.dietary.includes(k)).sort((a, b) => a.name.localeCompare(b.name)) })),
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

      <div className="container-x space-y-20 py-12 md:py-16">
        {/* Compact allergy notice pointing to /allergens */}
        <div className="rounded-3xl border border-gold-muted/50 bg-white p-6 shadow-[var(--shadow-card)] md:p-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3.5">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-tile bg-forest text-gold">
                <Icon name="alert" className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest/70">Important Allergy Notice</p>
                <p className="mt-1 max-w-3xl text-sm leading-relaxed text-charcoal/85">
                  Our kitchen handles all <strong>14 major UK allergens</strong> and cross-contamination may occur. Always check the physical pack label when your order arrives. If you have a food allergy or intolerance, please{" "}
                  <Link href="/contact" className="font-semibold text-forest underline underline-offset-4">
                    contact us
                  </Link>{" "}
                  ({contactEmail}) before ordering.
                </p>
              </div>
            </div>
            <Link
              href="/allergens"
              className="inline-flex h-10 flex-none items-center justify-center gap-2 self-start rounded-btn border border-forest bg-forest px-4 text-xs font-bold uppercase tracking-[0.12em] text-cream transition-colors hover:bg-forest-800 md:self-center"
            >
              Read Full Safety Guide <Icon name="arrow-right" className="h-3.5 w-3.5 text-gold" />
            </Link>
          </div>
        </div>

        {/* 1. ALLERGEN MATRIX */}
        <section id="allergen-matrix" aria-labelledby="matrix-heading" className="scroll-mt-36">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow text-forest/65">14 Major UK Allergens</p>
              <h2 id="matrix-heading" className="display mt-2 text-3xl text-forest md:text-4xl">
                Allergen Matrix
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-charcoal/75">
                Every dish grouped by menu category. Search by name or filter by category to check Contains and May Contain declarations.
              </p>
            </div>
            <SearchInput id="matrix-search" value={matrixQuery} onChange={setMatrixQuery} placeholder="Search dishes in matrix…" />
          </div>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CategoryPills sections={allSections} active={matrixCategory} onChange={setMatrixCategory} totalCount={products.length} />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sage/75 px-4 py-3 text-xs text-charcoal/85">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="flex items-center gap-2 font-semibold text-forest">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-forest text-[0.65rem] font-bold text-gold">C</span>
                Contains allergen
              </span>
              <span className="flex items-center gap-2 font-semibold text-forest">
                <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-gold-muted bg-gold/20 text-[0.65rem] font-bold text-forest">M</span>
                May contain traces
              </span>
              <span className="flex items-center gap-2 text-charcoal/70">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-[0.7rem] text-charcoal/40 ring-1 ring-forest/10">—</span>
                None listed
              </span>
            </div>
            <span className="font-semibold tabular-nums text-forest">
              Showing {matrixCount} of {products.length} dishes
            </span>
          </div>

          {matrixSections.length === 0 ? (
            <div className="mt-5 rounded-3xl bg-white p-10 text-center text-sm text-charcoal/70 shadow-[var(--shadow-card)]">
              No dishes matched &ldquo;{matrixQuery}&rdquo;.{" "}
              <button type="button" onClick={() => { setMatrixQuery(""); setMatrixCategory("all"); }} className="font-semibold text-forest underline underline-offset-4">
                Reset filters
              </button>
            </div>
          ) : (
            <div className="relative mt-4 max-h-[42rem] overflow-auto rounded-3xl border border-forest/10 bg-white shadow-[var(--shadow-card)]" aria-label="Allergen matrix table">
              <table className="w-full min-w-[66rem] border-collapse text-sm">
                <thead className="sticky top-0 z-20 bg-forest text-cream shadow-sm">
                  <tr>
                    <th scope="col" className="sticky left-0 z-30 min-w-[14rem] bg-forest px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gold">
                      Dish
                    </th>
                    {allergenKeys.map((k) => (
                      <th key={k} scope="col" className="px-2 py-3.5 text-center text-[0.68rem] font-bold uppercase tracking-wide text-cream/95">
                        {ALLERGEN_SHORT[k] ?? ALLERGENS[k]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matrixSections.map((sec) => (
                    <Fragment key={sec.id}>
                      <tr className="bg-sage">
                        <th scope="colgroup" colSpan={allergenKeys.length + 1} className="sticky left-0 px-5 py-2.5 text-left text-xs font-bold uppercase tracking-[0.14em] text-forest">
                          {sec.title} ({sec.items.length})
                        </th>
                      </tr>
                      {sec.items.map((p) => (
                        <tr key={p.id} className="border-b border-forest/8 last:border-0 hover:bg-cream/60">
                          <th scope="row" className="sticky left-0 z-10 bg-white px-5 py-3 text-left font-medium shadow-[1px_0_0_rgba(15,36,24,0.06)]">
                            <Link href={`/products/${p.slug}`} className="font-semibold text-forest underline-offset-4 hover:underline">
                              {p.name}
                            </Link>
                            <span className="mt-0.5 block text-[0.7rem] text-charcoal/55">{p.packSize || p.variants[0]?.label}</span>
                          </th>
                          {allergenKeys.map((k) => {
                            const contains = p.allergens.includes(k);
                            const may = !contains && p.mayContain.includes(k);
                            return (
                              <td key={k} className="px-2 py-3 text-center">
                                {contains && (
                                  <span
                                    className="mx-auto grid h-6 w-6 place-items-center rounded-full bg-forest text-[0.65rem] font-bold text-gold"
                                    title={`${p.name} contains ${ALLERGENS[k]}`}
                                  >
                                    C<span className="sr-only">ontains {ALLERGENS[k]}</span>
                                  </span>
                                )}
                                {may && (
                                  <span
                                    className="mx-auto grid h-6 w-6 place-items-center rounded-full border-2 border-gold-muted bg-gold/20 text-[0.65rem] font-bold text-forest"
                                    title={`${p.name} may contain ${ALLERGENS[k]}`}
                                  >
                                    M<span className="sr-only">ay contain {ALLERGENS[k]}</span>
                                  </span>
                                )}
                                {!contains && !may && <span className="text-charcoal/25" title="Not listed">—</span>}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 2. DIETARY INFORMATION */}
        <section id="dietary-information" aria-labelledby="dietary-heading" className="scroll-mt-36">
          <p className="eyebrow text-forest/65">Dietary Suitability</p>
          <h2 id="dietary-heading" className="display mt-2 text-3xl text-forest md:text-4xl">
            Dietary Information
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-charcoal/75">
            Products grouped by their verified dietary classification from our kitchen records. Desserts and drinks are listed separately.
          </p>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {/* Vegetarian card */}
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

            {/* Non-Vegetarian card */}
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

            {/* Desserts & Drinks card */}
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

          {/* Verified Vegan / Gluten-Free status strip (never invented) */}
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {verifiedExtraDietary.map((d) => (
              <div key={d.key} className="rounded-2xl border border-forest/10 bg-sage/60 px-5 py-4 text-sm">
                <p className="font-semibold text-forest">{d.label}</p>
                {d.items.length > 0 ? (
                  <p className="mt-1 text-charcoal/80">
                    {d.items.map((p, idx) => (
                      <Fragment key={p.id}>
                        {idx > 0 && ", "}
                        <Link href={`/products/${p.slug}`} className="underline underline-offset-4 hover:text-forest">
                          {p.name}
                        </Link>
                      </Fragment>
                    ))}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-charcoal/70">No dishes are currently certified for this category. Please check individual pack labels or contact our kitchen.</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 3. INGREDIENTS */}
        <section id="ingredients" aria-labelledby="ingredients-heading" className="scroll-mt-36">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow text-forest/65">Full Recipe Transparency</p>
              <h2 id="ingredients-heading" className="display mt-2 text-3xl text-forest md:text-4xl">
                Ingredients
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-charcoal/75">
                Grouped by category. Allergens are highlighted in bold. Search by dish name or ingredient to inspect any recipe.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <SearchInput id="ingredients-search" value={ingQuery} onChange={setIngQuery} placeholder="Search dish or ingredient…" />
              <button
                type="button"
                onClick={() => setExpandedAllIng((v) => !v)}
                className="h-10 flex-none rounded-btn border border-forest/20 bg-white px-4 text-xs font-semibold text-forest transition-colors hover:border-forest"
              >
                {expandedAllIng ? "Collapse all" : "Expand all"}
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <CategoryPills sections={allSections} active={ingCategory} onChange={setIngCategory} totalCount={products.length} />
            <span className="text-xs font-semibold tabular-nums text-charcoal/65">
              {ingCount} dish{ingCount === 1 ? "" : "es"}
            </span>
          </div>

          {ingSections.length === 0 ? (
            <div className="mt-5 rounded-3xl bg-white p-10 text-center text-sm text-charcoal/70 shadow-[var(--shadow-card)]">
              No ingredients matched &ldquo;{ingQuery}&rdquo;.{" "}
              <button type="button" onClick={() => { setIngQuery(""); setIngCategory("all"); }} className="font-semibold text-forest underline underline-offset-4">
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {ingSections.map((sec) => (
                <div key={sec.id} className="overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-[var(--shadow-card)]">
                  <div className="flex items-center justify-between border-b border-forest/10 bg-sage/80 px-6 py-3.5">
                    <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-forest">{sec.title}</h3>
                    <span className="text-xs font-semibold tabular-nums text-forest/70">{sec.items.length} items</span>
                  </div>
                  <div className="divide-y divide-forest/10 px-6">
                    {sec.items.map((p) => (
                      <details key={`${p.id}-${expandedAllIng ? "open" : "closed"}`} open={expandedAllIng || Boolean(ingQuery.trim())} className="group">
                        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3.5">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="font-semibold text-forest">{p.name}</span>
                            <span className="text-xs text-charcoal/55">{p.packSize || p.variants[0]?.label}</span>
                            {p.allergens.length > 0 && (
                              <span className="rounded-chip bg-forest/8 px-2.5 py-0.5 text-[0.68rem] font-semibold text-forest">
                                Contains: {p.allergens.map((a) => ALLERGEN_SHORT[a] ?? ALLERGENS[a] ?? a).join(", ")}
                              </span>
                            )}
                          </div>
                          <Icon name="chevron-down" className="h-4 w-4 flex-none text-forest/70 transition-transform duration-200 group-open:rotate-180" />
                        </summary>
                        <div className="pb-5 text-sm leading-relaxed text-charcoal/85">
                          <p>
                            <FormattedIngredients text={p.ingredients} />
                          </p>
                          {p.mayContain.length > 0 && (
                            <p className="mt-2 text-xs text-charcoal/70">
                              <strong className="text-forest">May contain:</strong> {p.mayContain.map((a) => ALLERGENS[a] ?? a).join(", ")}.
                            </p>
                          )}
                          <Link href={`/products/${p.slug}`} className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-forest underline underline-offset-4">
                            View full product page <Icon name="arrow-right" className="h-3 w-3" />
                          </Link>
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. NUTRITIONAL INFORMATION */}
        <section id="nutritional-information" aria-labelledby="nutrition-heading" className="scroll-mt-36">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow text-forest/65">Typical Values per 100g</p>
              <h2 id="nutrition-heading" className="display mt-2 text-3xl text-forest md:text-4xl">
                Nutritional Information
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-charcoal/75">
                Typical nutritional values per 100g shown where supplied. Filter by category or search for a specific dish.
              </p>
            </div>
            <SearchInput id="nutrition-search" value={nutQuery} onChange={setNutQuery} placeholder="Search nutrition table…" />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <CategoryPills sections={nutritionBaseSections} active={nutCategory} onChange={setNutCategory} totalCount={nutritionTotal} />
            <span className="text-xs font-semibold tabular-nums text-charcoal/65">
              Showing {nutCount} of {nutritionTotal} dishes with supplied values
            </span>
          </div>

          {nutSections.length === 0 ? (
            <div className="mt-5 rounded-3xl bg-white p-10 text-center text-sm text-charcoal/70 shadow-[var(--shadow-card)]">
              No nutritional records matched &ldquo;{nutQuery}&rdquo;.{" "}
              <button type="button" onClick={() => { setNutQuery(""); setNutCategory("all"); }} className="font-semibold text-forest underline underline-offset-4">
                Reset filters
              </button>
            </div>
          ) : (
            <div className="relative mt-4 max-h-[38rem] overflow-auto rounded-3xl border border-forest/10 bg-white shadow-[var(--shadow-card)]" aria-label="Nutritional information table">
              <table className="w-full min-w-[50rem] border-collapse text-sm">
                <thead className="sticky top-0 z-20 bg-forest text-cream shadow-sm">
                  <tr className="text-xs font-bold uppercase tracking-wider">
                    <th scope="col" className="sticky left-0 z-30 min-w-[14rem] bg-forest px-5 py-3.5 text-left text-gold">
                      Dish
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-right">Energy (kcal)</th>
                    <th scope="col" className="px-3 py-3.5 text-right">Fat (g)</th>
                    <th scope="col" className="px-3 py-3.5 text-right">Saturates (g)</th>
                    <th scope="col" className="px-3 py-3.5 text-right">Carbs (g)</th>
                    <th scope="col" className="px-3 py-3.5 text-right">Sugars (g)</th>
                    <th scope="col" className="px-3 py-3.5 text-right">Protein (g)</th>
                    <th scope="col" className="px-4 py-3.5 text-right">Salt (g)</th>
                  </tr>
                </thead>
                <tbody>
                  {nutSections.map((sec) => (
                    <Fragment key={sec.id}>
                      <tr className="bg-sage">
                        <th scope="colgroup" colSpan={8} className="sticky left-0 px-5 py-2.5 text-left text-xs font-bold uppercase tracking-[0.14em] text-forest">
                          {sec.title} ({sec.items.length})
                        </th>
                      </tr>
                      {sec.items.map((p) => (
                        <tr key={p.id} className="border-b border-forest/8 last:border-0 hover:bg-cream/60">
                          <th scope="row" className="sticky left-0 z-10 bg-white px-5 py-3 text-left font-semibold text-forest shadow-[1px_0_0_rgba(15,36,24,0.06)]">
                            <Link href={`/products/${p.slug}`} className="underline-offset-4 hover:underline">
                              {p.name}
                            </Link>
                          </th>
                          <td className="px-3 py-3 text-right tabular-nums text-charcoal/85">{p.nutrition!.energyKcal}</td>
                          <td className="px-3 py-3 text-right tabular-nums text-charcoal/85">{p.nutrition!.fat}</td>
                          <td className="px-3 py-3 text-right tabular-nums text-charcoal/85">{p.nutrition!.saturates}</td>
                          <td className="px-3 py-3 text-right tabular-nums text-charcoal/85">{p.nutrition!.carbs}</td>
                          <td className="px-3 py-3 text-right tabular-nums text-charcoal/85">{p.nutrition!.sugars}</td>
                          <td className="px-3 py-3 text-right tabular-nums text-charcoal/85">{p.nutrition!.protein}</td>
                          <td className="px-4 py-3 text-right tabular-nums text-charcoal/85">{p.nutrition!.salt}</td>
                        </tr>
                      ))}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {missingNutrition.length > 0 && (
            <p className="mt-3 text-xs leading-relaxed text-charcoal/70">
              Nutritional values have not yet been supplied for: {missingNutrition.map((p) => p.name).join(", ")}. Please check physical packaging labels.
            </p>
          )}
        </section>

        {/* 5. STORAGE & PREPARATION */}
        <section id="storage-preparation" aria-labelledby="storage-heading" className="scroll-mt-36">
          <p className="eyebrow text-forest/65">Keep Fresh &amp; Heat Safely</p>
          <h2 id="storage-heading" className="display mt-2 text-3xl text-forest md:text-4xl">
            Storage &amp; Preparation
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-charcoal/75">
            Every dish is freshly cooked in small batches and supplied in 500g packs. Follow these storage and reheating guidelines for the best flavour and food safety.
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
