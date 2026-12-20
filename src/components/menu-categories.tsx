import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/client-ui";
import { Eyebrow, cx } from "@/components/ui";
import { MENU_FILTERS, type ProductDTO as Product } from "@/lib/types";

type MenuCategory = {
  label: string;
  image: string;
  /** Where the circle links to. Left out while there are no dishes to show. */
  href?: string;
  count?: (products: Product[]) => number;
  /** Nudges the photo inside the circle. */
  position?: string;
};

const CATEGORY_IMAGES: Record<string, string> = {
  chicken: "/images/products/chicken-jalfrezi.jpg",
  lamb: "/images/products/lamb-bhuna.jpg",
  vegetarian: "/images/products/garden-vegetable-curry.jpg",
  starters: "/images/products/onion-bhajis.jpg",
  "rice-naan": "/images/products/jeera-basmati-rice.jpg",
  sides: "/images/products/popadoms.jpg",
  desserts: "/images/products/sticky-toffee-pudding.jpg",
  drinks: "/images/products/appletiser.jpg",
};

const MENU_CATEGORIES: MenuCategory[] = [
  { label: "All", image: "/images/bundle-thali.jpg", href: "/shop", count: (ps) => ps.length },
  ...MENU_FILTERS.map((cat) => ({
    label: cat.label,
    image: CATEGORY_IMAGES[cat.id] ?? "/images/bundle-thali.jpg",
    href: `/shop?category=${cat.id}`,
    count: (ps: Product[]) => ps.filter(cat.match).length,
  })),
];

/** Home page "Menu" strip: nine circular category shortcuts in a single horizontal row on dark green. */
export function MenuCategories({ products, frozenRange = true }: { products: Product[]; frozenRange?: boolean }) {
  return (
    <section className="on-dark relative overflow-hidden border-b border-gold-muted/60 bg-forest py-14 text-cream md:py-20" aria-labelledby="menu-categories-heading">
      <div className="container-x relative">
        <Reveal>
          <Eyebrow tone="light">Menu</Eyebrow>
          <h2 id="menu-categories-heading" className="display mt-4 text-[clamp(2.1rem,4.6vw,3.75rem)] text-cream">
            Enjoy your favourite dishes.
          </h2>
          <p className="mt-3 max-w-4xl text-sm leading-relaxed text-gold-soft/85 md:text-[0.95rem]">
            {frozenRange
              ? "The same recipes and the same care, prepared two ways: chilled for this week, or frozen for whenever you need them."
              : "Handcrafted chilled meals, cooked in small batches with care for the week ahead."}
          </p>
        </Reveal>
        <ul className="mt-9 flex flex-nowrap items-start gap-x-4 overflow-x-auto overscroll-x-contain px-1 pb-2 pt-1.5 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-x-5 md:mt-10 lg:grid lg:grid-cols-9 lg:gap-x-4 lg:overflow-visible lg:px-0 lg:pb-0 lg:pt-1 xl:gap-x-6">
          {MENU_CATEGORIES.map((c, i) => {
            const count = c.count?.(products);
            const featured = i === 0;
            const inner = (
              <>
                <span
                  className={cx(
                    "relative mx-auto block aspect-square w-full overflow-hidden rounded-full bg-forest-800 ring-1 transition-[box-shadow,transform] duration-500 ease-[var(--ease-expo)] lg:max-w-[6.5rem] xl:max-w-[6.75rem]",
                    featured ? "ring-2 ring-gold-muted ring-offset-2 ring-offset-forest" : "ring-cream/10",
                    c.href && "group-hover:-translate-y-1 group-hover:ring-2 group-hover:ring-gold-muted group-focus-visible:ring-2 group-focus-visible:ring-gold",
                  )}
                >
                  <Image src={c.image} alt="" fill sizes="(min-width: 1280px) 108px, (min-width: 1024px) 104px, 88px" className="object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-110" style={c.position ? { objectPosition: c.position } : undefined} />
                  <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-forest/90 via-forest/45 to-transparent" aria-hidden="true" />
                  <span className="absolute inset-x-0 bottom-[12%] text-center text-xs font-semibold tabular-nums text-cream sm:text-sm">
                    {count !== undefined ? (
                      <>
                        {count}
                        <span className="sr-only"> {count === 1 ? "dish" : "dishes"}</span>
                      </>
                    ) : (
                      <span className="text-[0.6rem] uppercase tracking-[0.14em] text-gold-soft sm:text-[0.65rem]">Soon</span>
                    )}
                  </span>
                </span>
                <span className="mt-2.5 block whitespace-nowrap text-center text-xs font-medium leading-tight text-gold transition-colors group-hover:text-gold-soft sm:text-sm xl:text-[0.95rem]">{c.label}</span>
              </>
            );
            return (
              <li key={c.label} className="w-[4.75rem] flex-none sm:w-[5.5rem] lg:w-auto lg:min-w-0">
                {c.href ? (
                  <Link href={c.href} className="group block rounded-2xl outline-none">
                    {inner}
                  </Link>
                ) : (
                  <div className="block" aria-label={`${c.label}, coming soon`} role="group">
                    {inner}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
