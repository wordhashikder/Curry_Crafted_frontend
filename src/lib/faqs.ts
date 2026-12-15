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
