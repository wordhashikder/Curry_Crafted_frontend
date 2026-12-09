import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { groupMenuForPrint } from "@/components/printable-menu";
import type { ProductDTO } from "@/lib/types";

describe("PrintableMenu grouping", () => {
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
        ingredients: string;
        allergens: string[];
        mayContain: string[];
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
        packSize: p.variants[0]?.label ?? "Pack · 500g",
        variants: p.variants,
        dietary: p.dietary,
        spiceLevel: p.spiceLevel,
        ingredients: p.ingredients,
        allergens: p.allergens,
        mayContain: p.mayContain,
        allergenNotes: "",
        nutrition: null,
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
    // Verify Saag Bhajee Fritters is grouped under Starters and every item has a valid price & 500g pack size
    expect(sections.find((s) => s.id === "starters")?.items.some((p) => p.name === "Saag Bhajee Fritters")).toBe(true);
    expect(flattened.every((p) => p.pricePence > 0 && p.packSize === "Pack · 500g")).toBe(true);
  });
});
