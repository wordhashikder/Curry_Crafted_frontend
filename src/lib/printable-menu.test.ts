import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { groupMenuForPrint } from "@/components/printable-menu";
import { groupByMenuCategory, MAIN_CATEGORIES, MENU_FILTERS, type ProductDTO } from "@/lib/types";

describe("PrintableMenu grouping & category coverage", () => {
  it("includes every active menu item across all categories with zero duplicates or omissions", () => {
    const seedPath = resolve(process.cwd(), "../backend/app/seed/data/seed.json");
    const seed = JSON.parse(readFileSync(seedPath, "utf-8")) as {
      products: Array<{
        slug: string;
        name: string;
        range: "chilled" | "frozen" | "both";
        category: string;
        shortDescription: string;
        description: string;
        image: string;
        gallery: string[];
        variants: { id: string; label: string; pricePence: number }[];
        dietary: string[];
        spiceLevel: number;
        storage: string;
        preparation: string[];
        servings: string;
        active: boolean;
        inStock: boolean;
        maxPerOrder: number;
        popularity: number;
        featured: boolean;
      }>;
    };

    const activeProducts: ProductDTO[] = seed.products
      .filter((p) => p.active)
      .map((p, idx) => ({
        id: idx + 1,
        slug: p.slug,
        name: p.name,
        range: p.range,
        category: p.category,
        shortDescription: p.shortDescription,
        description: p.description,
        image: p.image,
        gallery: p.gallery,
        pricePence: p.variants[0]?.pricePence ?? 0,
        packSize: p.variants[0]?.label ?? "",
        variants: p.variants,
        dietary: p.dietary,
        spiceLevel: p.spiceLevel,
        storage: p.storage,
        preparation: p.preparation,
        servings: p.servings,
        available: p.inStock,
        maxPerOrder: p.maxPerOrder,
        popularity: p.popularity,
        featured: p.featured,
        createdAt: "2026-12-08T00:00:00Z",
        sku: `CC-${idx + 1}`,
        imageAlt: p.name,
        bestseller: false,
        related: [],
        addons: [],
      }));

    const sections = groupMenuForPrint(activeProducts);
    const flattened = sections.flatMap((s) => s.items);

    expect(activeProducts.length).toBe(67);
    expect(flattened.length).toBe(activeProducts.length);
    expect(new Set(flattened.map((p) => p.id)).size).toBe(activeProducts.length);
    expect(sections.map((s) => s.title)).toEqual([
      "Starters",
      "Chicken Curries",
      "Lamb Curries",
      "Vegetarian Curries",
      "Rice & Naan",
      "Sides & Accompaniments",
      "Desserts",
      "Drinks",
    ]);
    // Verify Saag Bhajee Fritters is grouped under Starters
    expect(sections.find((s) => s.id === "starters")?.items.some((p) => p.name === "Saag Bhajee Fritters")).toBe(true);
    // Every individual curry has Pack · 500g; Poppadoms is Pack of 4; Drinks follow reference parity (no volume/servings label)
    expect(activeProducts.filter((p) => MAIN_CATEGORIES.includes(p.category)).every((p) => p.packSize === "Pack · 500g")).toBe(true);
    expect(activeProducts.find((p) => p.slug === "popadoms")?.packSize).toBe("Pack of 4");
    const drinks = activeProducts.filter((p) => p.category === "drinks");
    expect(drinks.length).toBe(8);
    expect(drinks.every((p) => p.packSize === "" && p.servings === "")).toBe(true);
    expect(drinks.find((p) => p.slug === "apple-and-passion-fruit")?.name).toBe("Apple and Passion Fruit");
    expect(drinks.find((p) => p.slug === "mango-lassi")?.name).toBe("Mango Lassi");
    // Every active product appears in exactly one storefront category filter tab (0 orphaned, 0 duplicated)
    expect(MENU_FILTERS.map((f) => f.label)).toEqual([
      "Chicken",
      "Lamb",
      "Vegetarian",
      "Starters",
      "Rice & Naan",
      "Sides",
      "Desserts",
      "Drinks",
    ]);

    const grouped = groupByMenuCategory(activeProducts);
    expect(grouped.map((g) => [g.id, g.items.length])).toEqual([
      ["chicken", 20],
      ["lamb", 7],
      ["vegetarian", 9],
      ["starters", 4],
      ["rice-naan", 9],
      ["sides", 3],
      ["desserts", 7],
      ["drinks", 8],
    ]);
    expect(grouped.flatMap((g) => g.items).length).toBe(67);
    expect(new Set(grouped.flatMap((g) => g.items.map((p) => p.id))).size).toBe(67);

    // Sides must contain the exact 3 authorised items
    const sidesNames = grouped
      .find((g) => g.id === "sides")
      ?.items.map((p) => p.name)
      .sort();
    expect(sidesNames).toEqual(["Mint Sauce", "Poppadoms", "Sweet Chilli Sauce"]);

    for (const p of activeProducts) {
      const matched = MENU_FILTERS.filter((f) => f.match?.(p));
      expect(matched.length).toBe(1);
    }
  });
});
