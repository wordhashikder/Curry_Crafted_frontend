"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DIET_FILTERS,
  MENU_FILTERS,
  SPICE_LABELS,
  formatPrice,
  groupByMenuCategory,
  matchesRange,
  vegClass,
  type ProductDTO,
  type Range,
} from "@/lib/types";
import { PrintableMenu } from "./printable-menu";
import { ProductCard } from "./product-card";
import { useFrozenRange } from "./site-settings";
import { useStore } from "./store";
import { Icon, Notice, btn, cx, inputClass } from "./ui";

type Sort = "popular" | "newest" | "price-asc" | "price-desc";

type SavedMenuState = {
  activeCategory: string;
  query: string;
  range: Range | "all";
  dietary: string[];
  spice: number[];
  priceCap: number;
  sort: Sort;
  scrollY: number;
};

function matchesQuery(p: ProductDTO, query: string): boolean {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const hay = `${p.name} ${p.category} ${p.range} ${p.shortDescription} ${p.description} ${p.dietary.join(" ")}`.toLowerCase();
  return terms.every((t) => hay.includes(t));
}

export function Catalogue({
  products,
  lockedRange,
  initialCategory = "all",
  initialQuery = "",
  initialRange = "all",
  searchMode = false,
  collect = false,
}: {
  products: ProductDTO[];
  lockedRange?: Range;
  initialCategory?: string;
  initialQuery?: string;
  initialRange?: Range | "all";
  searchMode?: boolean;
  /** Click & Collect catalogue: same menu, but no delivery postcode rules. */
  collect?: boolean;
}) {
  const pathname = usePathname();
  const storageKey = `cc_menu_state_v2:${pathname}`;
  const { postcode } = useStore();
  // Chilled-only website while the admin has the Frozen range switched off: no Range filter, no frozen links.
  const frozenOn = useFrozenRange();
  const base = useMemo(() => (lockedRange ? products.filter((p) => matchesRange(p.range, lockedRange)) : products), [products, lockedRange]);
  const prices = base.map((p) => p.pricePence);
  const maxPrice = Math.ceil(Math.max(100, ...prices) / 100) * 100;
  const minPrice = Math.floor(Math.min(maxPrice, ...prices) / 100) * 100;

  const validInitialCat = MENU_FILTERS.some((c) => c.id === initialCategory) ? initialCategory : "all";
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(validInitialCat);
  const [range, setRange] = useState<Range | "all">(lockedRange ?? (!frozenOn && initialRange === "frozen" ? "all" : initialRange));
  const [dietary, setDietary] = useState<string[]>([]);
  const [spice, setSpice] = useState<number[]>([]);
  const [priceCap, setPriceCap] = useState(maxPrice);
  const [sort, setSort] = useState<Sort>("popular");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const topRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const scrollingToRef = useRef<number>(0);
  const restoredRef = useRef(false);

  const dietaryOptions = DIET_FILTERS.filter((d) => base.some((p) => vegClass(p) === d.id));

  // Filter products by search, range, dietary, spice, and price, then sort within each category section.
  const filtered = useMemo(() => {
    const list = base.filter(
      (p) =>
        matchesQuery(p, query) &&
        (range === "all" || matchesRange(p.range, range)) &&
        (dietary.length === 0 || vegClass(p) === null || dietary.includes(vegClass(p) ?? "")) &&
        (spice.length === 0 || spice.includes(p.spiceLevel)) &&
        p.pricePence <= priceCap,
    );
    const sorters: Record<Sort, (a: ProductDTO, b: ProductDTO) => number> = {
      popular: (a, b) => b.popularity - a.popularity,
      newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
      "price-asc": (a, b) => a.pricePence - b.pricePence,
      "price-desc": (a, b) => b.pricePence - a.pricePence,
    };
    return [...list].sort(sorters[sort]);
  }, [base, query, range, dietary, spice, priceCap, sort]);

  // Grouped into the 8 ordered customer-facing sections (empty sections hidden when filters narrow results).
  const sections = useMemo(() => groupByMenuCategory(filtered), [filtered]);
  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const sec of sections) map[sec.id] = sec.items.length;
    return map;
  }, [sections]);

  // Restore saved browsing state & exact scroll position when returning via Browser Back.
  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      if (raw && !initialQuery) {
        const saved = JSON.parse(raw) as Partial<SavedMenuState>;
        // If user explicitly navigated to a different ?category= link (e.g. from homepage), honour the link.
        if (validInitialCat === "all" || saved.activeCategory === validInitialCat) {
          if (typeof saved.query === "string") setQuery(saved.query);
          if (typeof saved.activeCategory === "string" && (saved.activeCategory === "all" || MENU_FILTERS.some((c) => c.id === saved.activeCategory))) {
            setActiveCategory(saved.activeCategory);
          }
          if (!lockedRange && (saved.range === "all" || saved.range === "chilled" || (saved.range === "frozen" && frozenOn))) {
            setRange(saved.range);
          }
          if (Array.isArray(saved.dietary)) setDietary(saved.dietary);
          if (Array.isArray(saved.spice)) setSpice(saved.spice);
          if (typeof saved.priceCap === "number" && saved.priceCap >= minPrice && saved.priceCap <= maxPrice) {
            setPriceCap(saved.priceCap);
          }
          if (saved.sort && ["popular", "newest", "price-asc", "price-desc"].includes(saved.sort)) {
            setSort(saved.sort);
          }
          if (typeof saved.scrollY === "number" && saved.scrollY > 0) {
            const targetY = saved.scrollY;
            scrollingToRef.current = Date.now() + 750;
            const applyScroll = () => window.scrollTo({ top: targetY, behavior: "instant" as ScrollBehavior });
            window.requestAnimationFrame(applyScroll);
            window.setTimeout(applyScroll, 80);
            window.setTimeout(applyScroll, 220);
            return;
          }
        }
      }
    } catch {
      /* ignore sessionStorage errors */
    }
    // If arrived directly via /shop?category=<id>, jump smoothly to that section.
    if (validInitialCat !== "all") {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(`cat-${validInitialCat}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [frozenOn, initialQuery, lockedRange, maxPrice, minPrice, storageKey, validInitialCat]);

  // Persist filter state + scroll position to sessionStorage and sync ?category / ?q to URL without remounting.
  useEffect(() => {
    const persist = () => {
      if (Date.now() < scrollingToRef.current) return;
      try {
        const payload: SavedMenuState = {
          activeCategory,
          query,
          range,
          dietary,
          spice,
          priceCap,
          sort,
          scrollY: window.scrollY,
        };
        window.sessionStorage.setItem(storageKey, JSON.stringify(payload));
      } catch {
        /* ignore storage errors */
      }
    };
    persist();

    // Shallow URL sync (never triggers Next.js page remount or scroll reset).
    try {
      const url = new URL(window.location.href);
      if (activeCategory !== "all") url.searchParams.set("category", activeCategory);
      else url.searchParams.delete("category");
      if (query.trim()) url.searchParams.set("q", query.trim());
      else url.searchParams.delete("q");
      const next = `${url.pathname}${url.search}${url.hash}`;
      if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
        window.history.replaceState(window.history.state, "", next);
      }
    } catch {
      /* ignore URL errors */
    }

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        persist();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [activeCategory, dietary, priceCap, query, range, sort, spice, storageKey]);

  // Scrollspy: update active category chip as user scrolls through sections.
  useEffect(() => {
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < scrollingToRef.current) return;
        const visibleEntries = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visibleEntries.length > 0) {
          const id = visibleEntries[0].target.getAttribute("data-category-section");
          if (id) setActiveCategory(id);
        }
      },
      { rootMargin: "-180px 0px -65% 0px", threshold: 0 },
    );
    for (const sec of sections) {
      const el = document.getElementById(`cat-${sec.id}`);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [sections]);

  // Horizontally center the active category pill inside the sticky category strip (without shifting page Y).
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const activeBtn = nav.querySelector<HTMLElement>(`[data-cat-pill="${activeCategory}"]`);
    if (!activeBtn) return;
    const targetLeft = activeBtn.offsetLeft - (nav.clientWidth - activeBtn.clientWidth) / 2;
    nav.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [activeCategory]);

  // Close mobile filter drawer on Escape.
  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFiltersOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtersOpen]);

  const selectCategory = (id: string) => {
    setActiveCategory(id);
    scrollingToRef.current = Date.now() + 750;
    if (id === "all") {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const el = document.getElementById(`cat-${id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const activeFilterCount = (lockedRange || range === "all" ? 0 : 1) + dietary.length + spice.length + (priceCap < maxPrice ? 1 : 0);
  const anyActive = activeFilterCount > 0 || query.trim() !== "";

  const reset = () => {
    setQuery("");
    setActiveCategory("all");
    setRange(lockedRange ?? "all");
    setDietary([]);
    setSpice([]);
    setPriceCap(maxPrice);
  };

  const toggle = <T,>(list: T[], item: T): T[] => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  const chilledBlocked = !collect && postcode && !postcode.chilled && (lockedRange === "chilled" || range === "chilled");

  const check = "h-5 w-5 flex-none rounded border-forest/30 accent-[#0F2418]";
  const filterPanel = (
    <div className="space-y-6">
      {!lockedRange && frozenOn && (
        <fieldset>
          <legend className="eyebrow text-forest/70">Range</legend>
          <div className="mt-3 grid grid-cols-3 gap-1 rounded-btn bg-forest/5 p-1">
            {(["all", "chilled", "frozen"] as const).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={range === r}
                onClick={() => setRange(r)}
                className={cx("h-10 rounded-md text-sm font-semibold capitalize transition-colors", range === r ? "bg-forest text-cream" : "text-forest hover:bg-forest/10")}
              >
                {r}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {dietaryOptions.length > 0 && (
        <fieldset>
          <legend className="eyebrow text-forest/70">Dietary</legend>
          <div className="mt-2.5 space-y-1">
            {dietaryOptions.map((d) => (
              <label key={d.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 text-sm font-medium text-charcoal hover:bg-forest/5">
                <input type="checkbox" className={check} checked={dietary.includes(d.id)} onChange={() => setDietary((l) => toggle(l, d.id))} />
                {d.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="eyebrow text-forest/70">Spice level</legend>
        <div className="mt-2.5 space-y-1">
          {SPICE_LABELS.map((label, level) => (
            <label key={label} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 text-sm font-medium text-charcoal hover:bg-forest/5">
              <input type="checkbox" className={check} checked={spice.includes(level)} onChange={() => setSpice((l) => toggle(l, level))} />
              <span className="flex-1">{label}</span>
              <span className="flex" aria-hidden="true">
                {[1, 2, 3].map((i) => (
                  <Icon key={i} name="flame" className={cx("h-3.5 w-3.5", i <= level ? "text-forest" : "text-forest/20")} />
                ))}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow text-forest/70">Price</legend>
        <label htmlFor="price-cap" className="mt-3 flex items-center justify-between text-sm font-medium text-charcoal">
          <span>Up to</span>
          <span className="font-bold tabular-nums text-forest">{formatPrice(priceCap)}</span>
        </label>
        <input
          id="price-cap"
          type="range"
          min={minPrice}
          max={maxPrice}
          step={50}
          value={priceCap}
          onChange={(e) => setPriceCap(Number(e.target.value))}
          className="mt-2 h-6 w-full accent-[#0F2418]"
        />
        <div className="flex justify-between text-xs tabular-nums text-charcoal/60">
          <span>{formatPrice(minPrice)}</span>
          <span>{formatPrice(maxPrice)}</span>
        </div>
      </fieldset>
      {anyActive && (
        <button type="button" onClick={reset} className={btn("outline", "sm", "w-full")}>
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div ref={topRef} className="scroll-mt-20">
      <div className="print:hidden">
        {/* Compact Sticky Search + 8-Category Navigation Bar (sits cleanly below fixed/sticky Header at top-16) */}
        <div className="sticky top-16 z-30 -mx-5 border-b border-forest/15 bg-cream/95 px-5 py-3 backdrop-blur-md sm:mx-0 sm:rounded-b-2xl sm:px-0">
          {/* Row 1: Search, Mobile Filter Drawer trigger, Sort, Print PDF */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="relative min-w-0 flex-1">
              <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/60" />
              <label htmlFor="catalogue-search" className="sr-only">
                Search products
              </label>
              <input
                id="catalogue-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchMode ? "Search by dish or category…" : "Search dishes…"}
                autoComplete="off"
                className={cx(inputClass, "h-10 rounded-btn pl-10 pr-9 text-sm")}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-forest/70 hover:bg-forest/10"
                >
                  <Icon name="close" className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              aria-expanded={filtersOpen}
              aria-controls="mobile-filter-drawer"
              className="flex h-10 flex-none items-center gap-1.5 rounded-btn border border-forest/25 bg-white px-3 text-xs font-bold text-forest transition-colors hover:border-forest lg:hidden"
            >
              <Icon name="filter" className="h-3.5 w-3.5" />
              <span>Filters</span>
              {activeFilterCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-chip bg-forest px-1 text-[0.65rem] text-gold">{activeFilterCount}</span>}
            </button>

            <div className="relative hidden flex-none sm:block">
              <label htmlFor="catalogue-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="catalogue-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className={cx(inputClass, "h-10 appearance-none rounded-btn pl-3.5 pr-9 text-xs font-semibold text-forest sm:w-44")}
              >
                <option value="popular">Sort: Popular</option>
                <option value="newest">Sort: Newest</option>
                <option value="price-asc">Price: Low to high</option>
                <option value="price-desc">Price: High to low</option>
              </select>
              <Icon name="chevron-down" className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-forest" />
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              aria-label="Print or save full menu as PDF"
              className="hidden h-10 flex-none items-center gap-1.5 rounded-btn border border-forest/25 bg-white px-3.5 text-xs font-bold uppercase tracking-[0.12em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream md:inline-flex"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              Print PDF
            </button>
          </div>

          {/* Row 2: Compact Horizontally Scrollable 8-Category Navigation Bar */}
          <nav ref={navRef} aria-label="Product categories" className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              data-cat-pill="all"
              aria-pressed={activeCategory === "all"}
              onClick={() => selectCategory("all")}
              className={cx(
                "flex h-9 flex-none items-center gap-1.5 rounded-chip border px-3.5 text-xs font-semibold transition-colors",
                activeCategory === "all" ? "border-forest bg-forest text-cream" : "border-forest/15 bg-white text-forest hover:border-forest/50",
              )}
            >
              All
              <span className={cx("tabular-nums", activeCategory === "all" ? "text-gold" : "text-charcoal/55")}>{filtered.length}</span>
            </button>
            {MENU_FILTERS.map((cat) => {
              const count = countsByCategory[cat.id] ?? 0;
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  data-cat-pill={cat.id}
                  aria-pressed={active}
                  disabled={count === 0}
                  onClick={() => selectCategory(cat.id)}
                  className={cx(
                    "flex h-9 flex-none items-center gap-1.5 rounded-chip border px-3.5 text-xs font-semibold transition-colors",
                    active ? "border-forest bg-forest text-cream" : "border-forest/15 bg-white text-forest hover:border-forest/50",
                    count === 0 && "cursor-not-allowed opacity-45 hover:border-forest/15",
                  )}
                >
                  {cat.label}
                  <span className={cx("tabular-nums", active ? "text-gold" : "text-charcoal/55")}>{count}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Content: Sticky Desktop Filter Sidebar + Category-Grouped Product Sections */}
        <div className="mt-7 grid gap-8 lg:grid-cols-[15.5rem_1fr] lg:gap-10">
          <aside id="filter-panel" aria-label="Filters" className="hidden lg:block">
            <div className="rounded-3xl border border-forest/10 bg-white p-5 lg:sticky lg:top-44">{filterPanel}</div>
          </aside>

          <div className="min-w-0">
            {chilledBlocked && (
              <Notice tone="error" title={`Chilled delivery isn't available for ${postcode.postcode}`} className="mb-6">
                You can still browse our chilled dishes, but they can&apos;t be added to your basket for this postcode.
                {frozenOn && (
                  <>
                    {" "}
                    <Link href="/frozen" className="font-semibold text-forest underline underline-offset-4">
                      Shop the frozen range, delivered UK-wide
                    </Link>
                    .
                  </>
                )}
              </Notice>
            )}

            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-charcoal/70" aria-live="polite">
              <p>
                {filtered.length === 0 ? "No dishes found" : `Showing ${filtered.length} dish${filtered.length === 1 ? "" : "es"} across ${sections.length} categor${sections.length === 1 ? "y" : "ies"}`}
                {query.trim() && <> for “{query.trim()}”</>}
              </p>
              {anyActive && (
                <button type="button" onClick={reset} className="text-xs font-semibold text-forest underline underline-offset-4">
                  Clear filters
                </button>
              )}
            </div>

            {sections.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-forest/20 bg-white px-6 py-16 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-tile bg-sage text-forest">
                  <Icon name="search" className="h-7 w-7" />
                </span>
                <p className="display mt-5 text-3xl text-forest">No dishes match your selection</p>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-charcoal/70">Try a different search term, or remove a filter or two to see more of the menu.</p>
                <button type="button" onClick={reset} className={btn("primary", "md", "mt-6")}>
                  Clear search and filters
                </button>
              </div>
            ) : (
              <div className="space-y-12">
                {sections.map((sec, secIdx) => (
                  <section
                    key={sec.id}
                    id={`cat-${sec.id}`}
                    data-category-section={sec.id}
                    aria-labelledby={`heading-${sec.id}`}
                    className="scroll-mt-52"
                  >
                    <div className="mb-5 flex items-baseline justify-between gap-3 border-b border-forest/15 pb-3">
                      <h2 id={`heading-${sec.id}`} className="display text-2xl text-forest sm:text-3xl">
                        {sec.label}
                      </h2>
                      <span className="rounded-chip bg-sage px-3 py-1 text-xs font-bold tabular-nums text-forest">
                        {sec.items.length} {sec.items.length === 1 ? "dish" : "dishes"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                      {sec.items.map((p, i) => (
                        <ProductCard key={p.id} product={p} index={i} priority={secIdx === 0 && i < 3} collect={collect} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Filter Slide-Over Drawer (never pushes product grid down) */}
        {filtersOpen && (
          <div id="mobile-filter-drawer" className="fixed inset-0 z-[65] lg:hidden" role="dialog" aria-modal="true" aria-label="Filter menu">
            <div className="absolute inset-0 bg-forest/65 backdrop-blur-xs" onClick={() => setFiltersOpen(false)} aria-hidden="true" />
            <div className="absolute inset-y-0 right-0 flex w-full max-w-xs flex-col bg-cream shadow-[var(--shadow-lift)]">
              <div className="flex items-center justify-between border-b border-forest/15 px-5 py-4">
                <h2 className="display text-2xl text-forest">Filters &amp; Sort</h2>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  aria-label="Close filters"
                  className="grid h-9 w-9 place-items-center rounded-full text-forest hover:bg-forest/10"
                >
                  <Icon name="close" className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
                <fieldset>
                  <legend className="eyebrow text-forest/70">Sort by</legend>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as Sort)}
                    aria-label="Sort products"
                    className={cx(inputClass, "mt-2.5 h-11 rounded-btn px-3 text-sm font-semibold text-forest")}
                  >
                    <option value="popular">Popular</option>
                    <option value="newest">Newest</option>
                    <option value="price-asc">Price: Low to high</option>
                    <option value="price-desc">Price: High to low</option>
                  </select>
                </fieldset>
                {filterPanel}
                <button
                  type="button"
                  onClick={() => {
                    setFiltersOpen(false);
                    window.print();
                  }}
                  className={btn("outline", "sm", "w-full")}
                >
                  Print PDF Menu
                </button>
              </div>
              <div className="border-t border-forest/15 bg-white p-4">
                <button type="button" onClick={() => setFiltersOpen(false)} className={btn("primary", "md", "w-full")}>
                  Show {filtered.length} dish{filtered.length === 1 ? "" : "es"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <PrintableMenu products={base} />
    </div>
  );
}
