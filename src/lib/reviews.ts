/** One approved customer review, as the website may show it (first name and last initial only). */
export type PublicReview = { rating: number; headline: string; reflections: string; name: string; createdAt: string | null };

export type ReviewFeed = { enabled: boolean; reviews: PublicReview[]; summary: { count: number; average: number } };

export const HIDDEN: ReviewFeed = { enabled: false, reviews: [], summary: { count: 0, average: 0 } };

export function parseFeed(raw: Partial<ReviewFeed> | null | undefined): ReviewFeed {
  if (raw?.enabled !== true || !Array.isArray(raw.reviews)) return HIDDEN;
  const reviews = raw.reviews
    .filter((r): r is PublicReview => !!r && typeof r.name === "string" && typeof r.rating === "number")
    .map((r) => ({ ...r, rating: Math.max(1, Math.min(5, Math.round(r.rating))), headline: r.headline ?? "", reflections: r.reflections ?? "" }));
  const count = Number.isFinite(raw.summary?.count) ? Number(raw.summary?.count) : reviews.length;
  const average = Number.isFinite(raw.summary?.average) ? Number(raw.summary?.average) : 0;
  return { enabled: true, reviews, summary: { count, average } };
}

/** "Sarah K." -> "SK", "Prince" -> "P". */
export function reviewInitials(name: string): string {
  const parts = name.replace(/\./g, "").split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "")).toUpperCase();
}

const WHEN = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "Europe/London" });
export function reviewWhen(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : WHEN.format(d);
}
