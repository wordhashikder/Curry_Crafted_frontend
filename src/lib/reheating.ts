/**
 * Standard reheating instructions for Curry Crafted meals (client wording, Dec 2026).
 * Product pages read the same text from each product's `preparation` steps; `parseReheating` turns those steps back
 * into the "Important" note and the three methods. Steps in any other shape (breads, desserts, frozen cooking) return
 * null so the product page keeps showing them as a plain numbered list.
 */
export type ReheatMethod = { label: string; text: string };
export type Reheating = { important: string; methods: ReheatMethod[] };

/** Storage line shown for chilled dishes (same level of detail as the reference site). */
export const STORAGE_NOTE = "Keep refrigerated at 0–5°C and follow the use-by date.";

/** Food-safety note shown with every heating instruction. */
export const FOOD_SAFETY_NOTE =
  "Heat until piping hot throughout (at least 75°C), stirring halfway where applicable. Allow to stand before serving, and do not reheat more than once.";

export const STANDARD_REHEATING: Reheating = {
  important: FOOD_SAFETY_NOTE,
  methods: [
    { label: "Microwave", text: "Heat for 3–4 minutes, stirring halfway, until piping hot throughout. Times vary by microwave." },
    { label: "Pan", text: "Heat gently in a pan for 5–7 minutes, stirring, until piping hot throughout." },
  ],
};

/** Heating for the other chilled items (the pack carries the detailed instructions). */
export const SIDE_HEATING: ReheatMethod[] = [
  { label: "Rice, pakora & other sides", text: "Follow the heating instructions on the pack." },
  { label: "Naan", text: "Reheat briefly in a dry pan or in the microwave." },
];

const METHOD_LABELS = ["Microwave", "Oven", "Hob", "Pan"];

export function parseReheating(steps: readonly string[]): Reheating | null {
  const [first, ...rest] = steps;
  const important = first?.match(/^Important:\s*([\s\S]+)$/)?.[1]?.trim();
  if (!important || rest.length === 0) return null;
  const methods: ReheatMethod[] = [];
  for (const step of rest) {
    const m = step.match(/^(\w+):\s*([\s\S]+)$/);
    if (!m || !METHOD_LABELS.includes(m[1])) return null;
    methods.push({ label: m[1], text: m[2].trim() });
  }
  return { important, methods };
}
