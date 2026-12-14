import { apiRequest } from "./api";
import { HIDDEN, parseFeed, type ReviewFeed } from "./reviews";

/**
 * Approved reviews for the homepage (server only). The backend returns nothing while the admin's "homepage reviews"
 * switch is OFF, and this fails safe: if the backend can't be reached or answers oddly, the section stays hidden.
 */
export async function getReviewFeed(): Promise<ReviewFeed> {
  const res = await apiRequest<Partial<ReviewFeed>>("/api/reviews", { session: false });
  return res.ok ? parseFeed(res.data) : HIDDEN;
}
