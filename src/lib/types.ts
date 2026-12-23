/* Shared, client-safe types and helpers. No server imports in this file. */

export type Range = "chilled" | "frozen";
export type ProductRange = Range | "both";

export function matchesRange(productRange: ProductRange, target: Range): boolean {
  return productRange === target || productRange === "both";
}

/** Site-wide settings controlled from the admin dashboard. frozenRangeEnabled false = Chilled-only website. */
export type SiteSettings = { frozenRangeEnabled: boolean };

/** How an order reaches the customer: delivered to their door, or collected from the kitchen ("Click & Collect"). */
export type Fulfilment = "delivery" | "collection";

export const CATEGORIES = [
  { id: "chicken", label: "Chicken" },
  { id: "lamb", label: "Lamb" },
  { id: "vegetarian", label: "Vegetarian" },
  { id: "sides", label: "Sides" },
  { id: "accompaniments", label: "Accompaniments" },
] as const;

/** Desserts are a Shop category of their own. Kept out of CATEGORIES so the header menus stay unchanged, and never part of a meal bundle. */
export const DESSERT_CATEGORY = "desserts";
/** Drinks work the same way as desserts: their own Shop category, never in a meal bundle, no spice level and no Veg / Non-Veg. */
export const DRINK_CATEGORY = "drinks";
export const SHOP_CATEGORIES = [...CATEGORIES, { id: DESSERT_CATEGORY, label: "Desserts" }, { id: DRINK_CATEGORY, label: "Drinks" }] as const;

/** Starters and Rice & Naan both live in the "sides" category, so they are told apart by dish name. */
export const STARTER_PATTERN = /bhajee|bhaji|samosa|pakora|tikki|kabab|kebab/i;
export const RICE_NAAN_PATTERN = /rice|naan/i;

type MenuDish = { category: string; name: string };

/**
 * Menu page category chips: the exact 8 customer-facing categories in required order.
 * Centralised single source of truth shared across Shop/Menu, Homepage, and Print PDF.
 */
export const MENU_FILTERS: { id: string; label: string; match: (p: MenuDish) => boolean }[] = [
  { id: "chicken", label: "Chicken", match: (p) => p.category === "chicken" },
  { id: "lamb", label: "Lamb", match: (p) => p.category === "lamb" },
  { id: "vegetarian", label: "Vegetarian", match: (p) => p.category === "vegetarian" },
  { id: "starters", label: "Starters", match: (p) => p.category === "sides" && STARTER_PATTERN.test(p.name) },
  { id: "rice-naan", label: "Rice & Naan", match: (p) => p.category === "sides" && RICE_NAAN_PATTERN.test(p.name) },
  {
    id: "sides",
    label: "Sides",
    match: (p) => p.category === "accompaniments" || (p.category === "sides" && !STARTER_PATTERN.test(p.name) && !RICE_NAAN_PATTERN.test(p.name)),
  },
  { id: DESSERT_CATEGORY, label: "Desserts", match: (p) => p.category === DESSERT_CATEGORY },
  { id: DRINK_CATEGORY, label: "Drinks", match: (p) => p.category === DRINK_CATEGORY },
];

/** Group products into the 8 ordered customer-facing menu sections without duplicating or dropping any item. */
export function groupByMenuCategory<T extends MenuDish & { id: number }>(products: T[]): { id: string; label: string; items: T[] }[] {
  const used = new Set<number>();
  const sections: { id: string; label: string; items: T[] }[] = [];
  for (const cat of MENU_FILTERS) {
    const items = products.filter((p) => !used.has(p.id) && cat.match(p));
    if (items.length > 0) {
      for (const it of items) used.add(it.id);
      sections.push({ id: cat.id, label: cat.label, items });
    }
  }
  const rest = products.filter((p) => !used.has(p.id));
  if (rest.length > 0) sections.push({ id: "other", label: "More Dishes", items: rest });
  return sections;
}

/** The two Menu page dietary filters. */
export const DIET_FILTERS = [
  { id: "veg", label: "Vegetarian (Veg)" },
  { id: "non-veg", label: "Non-Vegetarian (Non-Veg)" },
] as const;

/**
 * Veg or Non-Veg, checked against every dish's ingredients. Vegetarian-tagged dishes contain no meat or fish;
 * every other dish contains meat (chicken and lamb curries, and sides such as Chicken Pakora, Seekh Kabab and Qeema Naan).
 * Desserts and drinks are never classified: they return null and appear under neither filter.
 */
export function vegClass(p: { category: string; dietary: string[] }): "veg" | "non-veg" | null {
  if (p.category === DESSERT_CATEGORY || p.category === DRINK_CATEGORY) return null;
  if (p.dietary.includes("not-applicable")) return null;
  if (p.dietary.includes("vegetarian")) return "veg";
  return "non-veg";
}

export const MAIN_CATEGORIES = ["chicken", "lamb", "vegetarian"];
export const SIDE_CATEGORIES = ["sides", "accompaniments"];

export const ALLERGENS: Record<string, string> = {
  celery: "Celery",
  gluten: "Cereals containing gluten",
  crustaceans: "Crustaceans",
  eggs: "Eggs",
  fish: "Fish",
  lupin: "Lupin",
  milk: "Milk",
  molluscs: "Molluscs",
  mustard: "Mustard",
  nuts: "Tree nuts",
  peanuts: "Peanuts",
  sesame: "Sesame",
  soya: "Soya",
  sulphites: "Sulphites",
};

export const DIETARY: Record<string, { label: string; short: string }> = {
  vegetarian: { label: "Vegetarian", short: "V" },
  vegan: { label: "Vegan", short: "VE" },
  "gluten-free": { label: "No gluten-containing ingredients", short: "NGCI" },
};

/** Spice scale. A product stores the index (0-3); the storefront shows it as 1-4 chillies. */
export const SPICE_LABELS = ["Mild", "Medium", "Hot", "Extra Hot"];
export const SPICE_DESCRIPTIONS = [
  "Gentle flavour, very little heat, suitable for everyone",
  "Balanced flavour with a subtle warm kick",
  "Noticeable, satisfying spice heat",
  "Intense heat, for spice lovers only",
];

export type Variant = { id: string; label: string; pricePence: number };

export type Nutrition = {
  energyKcal: number;
  fat: number;
  saturates: number;
  carbs: number;
  sugars: number;
  protein: number;
  salt: number;
};

/** Checked ingredients and allergens. Only present for a dish that staff have switched on in the dashboard. */
export type FoodInformation = {
  ingredients: string;
  contains: string[];
  mayContain: string[];
  notes: string;
};

export type ProductDTO = {
  id: number;
  slug: string;
  name: string;
  range: ProductRange;
  category: string;
  shortDescription: string;
  description: string;
  image: string;
  gallery: string[];
  pricePence: number;
  variants: Variant[];
  dietary: string[];
  spiceLevel: number;
  packSize?: string;
  storage: string;
  preparation: string[];
  servings: string;
  available: boolean;
  maxPerOrder: number;
  popularity: number;
  featured: boolean;
  createdAt: string;
  /* Set in the admin Products module. */
  sku: string | null;
  imageAlt: string;
  bestseller: boolean;
  /** Product ids picked in the admin for "You Might Also Like". */
  related: number[];
  /** Product ids picked in the admin as optional add-ons ("Frequently Bought Together"). */
  addons: number[];
  foodInformation?: FoodInformation;
};

export type BundleFixedItem = { productId: number; slug: string; name: string; qty: number; image: string; pricePence?: number; available: boolean };
export type BundleStepOption = {
  productId: number;
  slug: string;
  name: string;
  image: string;
  pricePence?: number;
  spiceLevel: number;
  dietary: string[];
  available: boolean;
  surchargePence: number;
};
export type BundleStep = { id: string; title: string; subtitle: string; requiredQty: number; options: BundleStepOption[] };
export type BundleAddonOption = { productId: number; slug: string; name: string; image: string; available: boolean };
export type BundleAddon = { id: string; title: string; pricePence: number; originalPricePence: number; requiredQty: number; options: BundleAddonOption[] };
export type BundleConfig = { fixedItems: BundleFixedItem[]; steps: BundleStep[]; addons: BundleAddon[] };

export type BundleDTO = {
  id: number;
  slug: string;
  name: string;
  tagline?: string;
  description: string;
  image: string;
  range: Range;
  serves: string;
  mainsCount: number;
  sidesCount: number;
  pricePence: number;
  originalPricePence?: number;
  /** Largest possible saving versus buying the same items individually at current prices. */
  saveUpToPence: number;
  config?: BundleConfig | null;
};

export type BundleSelection = { productId: number; qty: number; stepId?: string };
export type BundleAddonSelection = { addonId: string; items: { productId: number; qty: number }[] };

export type CartLine =
  | { key: string; type: "product"; productId: number; variantId: string; qty: number; range?: Range }
  | { key: string; type: "bundle"; bundleId: number; selections: BundleSelection[]; addons?: BundleAddonSelection[]; qty: number };

export type PostcodeResult = {
  postcode: string;
  outward: string;
  chilled: boolean;
  frozen: boolean;
  frozenSurchargePence: number;
  frozenNote: string | null;
};

export type QuoteLine = {
  key: string;
  type: "product" | "bundle";
  refId: number;
  slug: string | null;
  name: string;
  image: string;
  range: Range;
  variantId: string | null;
  variantLabel: string | null;
  qty: number;
  maxQty: number;
  unitPricePence: number;
  lineTotalPence: number;
  basePricePence?: number;
  upgradePence?: number;
  addonPence?: number;
  /** Product/bundle exists, is active, in stock and correctly configured. */
  purchasable: boolean;
  /** Delivery eligibility for this line's range has been confirmed. */
  eligible: boolean;
  issue: string | null;
  contents: { productId: number; name: string; qty: number; included?: boolean; surchargePence?: number; addon?: string }[] | null;
};

export type GroupSummary = {
  range: Range;
  itemCount: number;
  subtotalPence: number;
  deliveryPence: number;
  surchargePence: number;
  minOrderPence: number;
  remainingToMinPence: number;
  freeOverPence: number | null;
  remainingToFreePence: number | null;
  status: "ok" | "unchecked" | "ineligible";
  message: string;
};

export type Quote = {
  fulfilment: Fulfilment;
  lines: QuoteLine[];
  chilled: GroupSummary | null;
  frozen: GroupSummary | null;
  postcode: PostcodeResult | null;
  promo: { code: string; valid: boolean; message: string; discountPence: number } | null;
  rewards: {
    signedIn: boolean;
    balance: number;
    maxRedeemable: number;
    applied: number;
    discountPence: number;
    pointValuePence: number;
    minRedeemPoints: number;
  };
  subtotalPence: number;
  discountPence: number;
  rewardDiscountPence: number;
  deliveryPence: number;
  totalPence: number;
  pointsToEarn: number;
  blockers: string[];
  canCheckout: boolean;
};

export type UserDTO = {
  id: number;
  name: string;
  email: string;
  phone: string;
  referralCode: string;
  marketingEmail: boolean;
  marketingSms: boolean;
};

export type AddressDTO = {
  id: number;
  label: string;
  line1: string;
  line2: string;
  city: string;
  postcode: string;
  isDefault: boolean;
  /** Whether chilled delivery reaches this postcode (frozen goes UK-wide). */
  chilled?: boolean;
};

/** The delivery (or collection) day and time slot a customer has picked. `label` is display text kept for the basket. */
export type SlotChoice = { date: string | null; slotId: string | null; label?: string };
export const EMPTY_SLOT: SlotChoice = { date: null, slotId: null };

export type SlotDTO = { id: string; label: string; remaining: number; available: boolean };
export type ScheduleDateDTO = {
  date: string; // YYYY-MM-DD
  weekday: string;
  dayLabel: string;
  longLabel: string;
  cutoffLabel: string;
  open: boolean;
  slots: SlotDTO[];
};
export type FrozenEstimateDTO = {
  dispatchDate: string;
  dispatchLabel: string;
  estimateLabel: string;
  cutoffLabel: string;
};
export type ScheduleDTO = { chilled: ScheduleDateDTO[]; frozen: FrozenEstimateDTO; collection: ScheduleDateDTO[] };

/** Click & Collect: pick-up from the kitchen, with its own bookable days, time slots and lead time. */
export type CollectionConfig = {
  enabled: boolean;
  minOrderPence: number;
  /** Minimum notice, in hours, between ordering and the start of a collection slot. */
  leadHours: number;
  collectionWeekdays: number[]; // 0 = Sunday
  slots: { id: string; label: string; startHour: number }[];
  capacityPerSlot: number;
  horizonDays: number;
  location: { name: string; instructions: string };
};

export type StoreConfig = {
  delivery: {
    chilled: { minOrderPence: number; chargePence: number; freeOverPence: number | null };
    frozen: { minOrderPence: number; chargePence: number; freeOverPence: number | null };
  };
  chilledSchedule: {
    deliveryWeekdays: number[]; // 0 = Sunday
    slots: { id: string; label: string }[];
    capacityPerSlot: number;
    cutoffHour: number;
    cutoffDaysBefore: number;
    horizonDays: number;
  };
  collection: CollectionConfig;
  frozenSchedule: { dispatchWeekdays: number[]; cutoffHour: number; transitDaysMin: number; transitDaysMax: number };
  rewards: {
    pointsPerPound: number;
    pointValuePence: number;
    minRedeemPoints: number;
    expiryMonths: number;
    doublePoints: { active: boolean; label: string };
  };
  referral: { referrerPoints: number; friendPoints: number; minQualifyingOrderPence: number };
  guestCheckout: boolean;
  contact: { email: string; phone: string; address: string; hours: string; social?: Partial<Record<"facebook" | "instagram" | "tiktok" | "x" | "youtube", string>> };
};

export function formatPrice(pence: number): string {
  const sign = pence < 0 ? "-" : "";
  return `${sign}£${(Math.abs(pence) / 100).toFixed(2)}`;
}

export function formatPriceShort(pence: number): string {
  return pence % 100 === 0 ? `£${pence / 100}` : formatPrice(pence);
}

/**
 * The range a product is shown under. A product saved as "both" is a Chilled & Frozen product, but while the Frozen range is
 * switched off in the admin dashboard the website is Chilled only, so it is shown as Chilled. The saved value is untouched.
 */
export function visibleRange(range: ProductRange, frozenOn: boolean): ProductRange {
  return !frozenOn && range === "both" ? "chilled" : range;
}

export function rangeLabel(range: ProductRange): string {
  return range === "both" ? "Chilled & Frozen" : range === "chilled" ? "Chilled" : "Frozen";
}

export function categoryLabel(id: string): string {
  return (MENU_FILTERS.find((c) => c.id === id) ?? SHOP_CATEGORIES.find((c) => c.id === id))?.label ?? id;
}

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function listWeekdays(days: number[]): string {
  const names = [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => WEEKDAYS[d]);
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function hourLabel(hour: number): string {
  if (hour === 12) return "12 noon";
  if (hour === 0) return "midnight";
  return hour > 12 ? `${hour - 12}pm` : `${hour}am`;
}
