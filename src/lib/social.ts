/** Social profile links the admin can set in Business Settings. Only the platforms listed here are ever shown. */
export const SOCIAL_PLATFORMS = [
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "tiktok", label: "TikTok" },
  { key: "x", label: "X" },
  { key: "youtube", label: "YouTube" },
] as const;

export type SocialKey = (typeof SOCIAL_PLATFORMS)[number]["key"];
export type SocialLinks = Partial<Record<SocialKey, string>>;

/** The links to show in the footer: configured ones only, in a fixed order, and only if they are real https addresses (anything else is dropped). */
export function visibleSocialLinks(social: SocialLinks | null | undefined): { key: SocialKey; label: string; href: string }[] {
  if (!social || typeof social !== "object") return [];
  const out: { key: SocialKey; label: string; href: string }[] = [];
  for (const { key, label } of SOCIAL_PLATFORMS) {
    const raw = social[key];
    if (typeof raw !== "string" || !raw.trim()) continue;
    try {
      const u = new URL(raw.trim());
      if (u.protocol === "https:" && u.hostname && !u.username && !u.password) out.push({ key, label, href: u.toString() });
    } catch {
      /* not a valid address: leave it out */
    }
  }
  return out;
}
