import { apiRequest } from "./api";

export type ExtraFaq = { id: number; question: string; answer: string; category: string };

/** Keeps only well-formed items, in the order the backend sent them. Anything odd is dropped rather than rendered. */
export function parseFaqs(data: unknown): ExtraFaq[] {
  const list = (data as { faqs?: unknown } | null)?.faqs;
  if (!Array.isArray(list)) return [];
  return list.flatMap((f): ExtraFaq[] => {
    const x = f as Partial<ExtraFaq> | null;
    if (!x || typeof x.id !== "number" || typeof x.question !== "string" || typeof x.answer !== "string" || !x.question.trim() || !x.answer.trim()) return [];
    return [{ id: x.id, question: x.question, answer: x.answer, category: typeof x.category === "string" ? x.category : "" }];
  });
}

/** Extra FAQs written in the admin dashboard (published ones only). If the backend can't be reached the page simply shows its built-in questions. */
export async function getExtraFaqs(): Promise<ExtraFaq[]> {
  const res = await apiRequest<unknown>("/api/faqs", { session: false });
  return res.ok ? parseFaqs(res.data) : [];
}

export type ExtraFaqGroup = { id: string; title: string; faqs: ExtraFaq[] };

/**
 * Questions with no category stay together under "More questions". Questions given a category in the dashboard get a group of
 * their own with that name (so "Catering" questions sit under a Catering heading), in the order the categories first appear.
 */
export function groupExtraFaqs(faqs: ExtraFaq[]): ExtraFaqGroup[] {
  const groups: ExtraFaqGroup[] = [];
  const taken = new Set<string>(["more"]);
  for (const f of faqs) {
    const title = f.category.trim() || "More questions";
    let g = groups.find((x) => x.title.toLowerCase() === title.toLowerCase());
    if (!g) {
      const base = title === "More questions" ? "more" : `faq-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "group"}`;
      let id = base;
      for (let n = 2; taken.has(id) && id !== "more"; n++) id = `${base}-${n}`;
      taken.add(id);
      g = { id, title, faqs: [] };
      groups.push(g);
    }
    g.faqs.push(f);
  }
  // Uncategorised questions always come first, as before.
  return groups.sort((a, b) => Number(b.id === "more") - Number(a.id === "more"));
}
