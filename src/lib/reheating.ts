/**
 * Standard reheating instructions for Curry Crafted meals (client wording, Dec 2026).
 * Product pages read the same text from each product's `preparation` steps; `parseReheating` turns those steps back
 * into the "Important" note and the three methods. Steps in any other shape (breads, desserts, frozen cooking) return
 * null so the product page keeps showing them as a plain numbered list.
 */
export type ReheatMethod = { label: string; text: string };
export type Reheating = { important: string; methods: ReheatMethod[] };

export const STANDARD_REHEATING: Reheating = {
  important: "Always ensure your meal is piping hot throughout before serving, do not reheat more than once.",
  methods: [
    { label: "Microwave", text: "Remove outer lid, pierce film. Heat for 3–5 minutes, stirring halfway, until fully hot." },
    { label: "Oven", text: "Transfer contents to an oven-safe dish, cover. Pre-heated oven 180°C, heat for 12–18 minutes, stir halfway through." },
    { label: "Hob", text: "Pour into a saucepan, heat on medium, stir regularly until piping hot." },
  ],
};

const METHOD_LABELS = ["Microwave", "Oven", "Hob"];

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
